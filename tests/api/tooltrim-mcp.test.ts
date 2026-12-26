import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error -- plain JavaScript, shared with the build script
import { mcpCatalogue } from "../../scripts/lib/mcp-catalogue.mjs";
import { httpFixture } from "./http";

// The real data, as the build projects it, with a sitemap that publishes a few sheets only.
const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const TOOLS = ["notion", "stripe", "qonto", "pennylane", "airtable", "calendly", "clockify", "figma", "invoicely"];
const SERVERS = ["notion-mcp", "stripe-mcp", "qonto-mcp", "pennylane-mcp", "airtable-mcp", "calendly-mcp"];
const sitemap = [...TOOLS.map((s) => `/tool/${s}`), ...SERVERS.map((s) => `/mcp/${s}`), "/skills/docx", "/skills/seo-audit"]
  .flatMap((path) => ["fr", "en"].map((lang) => `<loc>https://tooltrim.com/${lang}${path}</loc>`)).join("");
const catalogue = mcpCatalogue({ tools: read("src/data/tools_v4.json"), agents: read("src/data/agents/catalog.json"), sitemap });
const fetched = vi.fn();

beforeEach(() => {
  vi.resetModules();
  fetched.mockReset().mockImplementation(async () => new Response(JSON.stringify(catalogue), { status: 200 }));
  vi.stubGlobal("fetch", fetched);
});
afterEach(() => { vi.unstubAllGlobals(); });

const MODERN = "2026-07-28";
const post = async (body: unknown, headers: Record<string, string> = {}, method = "POST") => {
  // Through the function that serves it in production.
  const { default: handler } = await import("../../api/tool-md");
  const h = httpFixture(body, method);
  h.req.query = { resource: "mcp" };
  Object.assign(h.req.headers, { host: "tooltrim.com", ...headers });
  await handler(h.req, h.res);
  return { status: h.res.statusCode, body: h.body as any, header: (name: string) => h.res.getHeader(name) };
};
const legacy = (method: string, params?: unknown) => post({ jsonrpc: "2.0", id: 1, method, params }, { "mcp-protocol-version": "2025-11-25" });
const modern = (method: string, params: Record<string, unknown> = {}, headers: Record<string, string> = {}) => post(
  { jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: { "io.modelcontextprotocol/protocolVersion": MODERN, "io.modelcontextprotocol/clientCapabilities": {} } } },
  { "mcp-protocol-version": MODERN, "mcp-method": method, ...(params.name ? { "mcp-name": String(params.name) } : {}), ...headers });
const call = async (name: string, args: Record<string, unknown>) => (await legacy("tools/call", { name, arguments: args })).body.result as { content: { text: string }[]; isError?: boolean };
const say = async (name: string, args: Record<string, unknown>) => (await call(name, args)).content[0].text;

describe("ToolTrim MCP: protocol", () => {
  it("opens with initialize for the clients of 2025, without a session", async () => {
    const r = await post({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } });
    expect(r.status).toBe(200);
    expect(r.body.result).toMatchObject({ protocolVersion: "2025-06-18", serverInfo: { name: "tooltrim" }, capabilities: { tools: {} } });
    expect(r.header("Mcp-Session-Id")).toBeUndefined();
    expect((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status).toBe(202);
    expect((await post({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion: "1999-01-01" } })).body.result.protocolVersion).toBe("2025-11-25");
  });

  it("answers the 2026-07-28 revision statelessly", async () => {
    const found = await modern("server/discover");
    expect(found.body.result).toMatchObject({ resultType: "complete", cacheScope: "public", capabilities: { tools: {} } });
    expect(found.body.result.supportedVersions).toContain(MODERN);
    expect(found.body.result._meta["io.modelcontextprotocol/serverInfo"].name).toBe("tooltrim");
    expect((await modern("tools/list")).body.result).toMatchObject({ resultType: "complete", ttlMs: expect.any(Number) });
    expect((await modern("tools/call", { name: "get_tool", arguments: { tool: "notion" } })).body.result.resultType).toBe("complete");
  });

  it("refuses headers that contradict the body, unknown versions and unknown methods", async () => {
    expect((await modern("tools/list", {}, { "mcp-method": "tools/call" })).body.error.code).toBe(-32020);
    expect((await modern("tools/call", { name: "get_tool" }, { "mcp-name": "search_tools" })).body.error.code).toBe(-32020);
    const old = await post({ jsonrpc: "2.0", id: 1, method: "tools/list", params: { _meta: { "io.modelcontextprotocol/protocolVersion": "1900-01-01" } } }, { "mcp-protocol-version": "1900-01-01" });
    expect(old.status).toBe(400);
    expect(old.body.error).toMatchObject({ code: -32022, data: { requested: "1900-01-01" } });
    expect(await modern("resources/list")).toMatchObject({ status: 404, body: { error: { code: -32601 } } });
  });

  it("refuses what is not one JSON-RPC message, and every method but POST", async () => {
    for (const body of [undefined, null, [], "{", { id: 1 }, { jsonrpc: "2.0", id: {}, method: "ping" }]) expect((await post(body)).status).toBe(400);
    expect((await post(undefined, { accept: "text/event-stream" }, "GET")).status).toBe(405);
    expect(await post(undefined, { accept: "text/html" }, "GET")).toMatchObject({ status: 302 });
    expect((await post(undefined, {}, "OPTIONS")).status).toBe(204);
  });

  it("only declares read-only tools", async () => {
    const { tools } = (await legacy("tools/list")).body.result;
    expect(tools.map((t: any) => t.name)).toEqual(["search_tools", "get_tool", "search_mcp_servers", "get_mcp_server", "search_skills"]);
    for (const tool of tools) {
      expect(tool.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
      expect(tool.inputSchema.additionalProperties).toBe(false);
    }
  });
});

describe("ToolTrim MCP: answers", () => {
  it.each([["facturation", "fr"], ["invoicing", "en"]])("« %s » that plugs into Claude: billing tools with a server, never the others", async (query, lang) => {
    const text = await say("search_tools", { query, connects_to: "claude", lang });
    for (const name of ["## Qonto", "## Stripe", "## Pennylane", `https://tooltrim.com/${lang}/tool/qonto`, "get_mcp_server: qonto-mcp"]) expect(text).toContain(name);
    expect(text).not.toContain("## Invoicely");
    expect(await say("search_tools", { query, lang })).toContain("## Invoicely");
  });

  it("gives the verdict, situations and sourced pitfalls in the language asked", async () => {
    const fr = await say("get_mcp_server", { server: "stripe", lang: "fr" });
    const en = await say("get_mcp_server", { server: "stripe-mcp" });
    for (const word of ["## Pièges", "Parade :", "[source](https://", "Vérifié le"]) expect(fr).toContain(word);
    for (const word of ["## Pitfalls", "Workaround:", "[source](https://", "Checked on"]) expect(en).toContain(word);
    expect(await say("get_tool", { tool: "Notion" })).toMatch(/Avoid it if: [\s\S]*Price checked on: \d{4}-\d{2}-\d{2}/);
  });

  it("filters the servers that cannot change anything", async () => {
    const text = await say("search_mcp_servers", { read_only: true, limit: 10 });
    expect(text).toContain("## Pennylane MCP");
    expect(text).not.toContain("## Stripe MCP");
  });

  it("names the servers that match but can also write, when none is read-only", async () => {
    const text = await say("search_mcp_servers", { query: "design files", read_only: true });
    expect(text).toContain("None of the matching servers is read-only");
    expect(text).toContain("get_mcp_server: notion-mcp");
  });

  it("says when nothing matches, or when nothing plugs in, instead of guessing", async () => {
    expect(await say("search_tools", { query: "zzzz" })).toContain("No result in ToolTrim");
    expect(await say("search_tools", { query: "time tracking", connects_to: "claude" })).toMatch(/lists no official MCP server|No result/);
    const near = await call("get_tool", { tool: "notio" });
    expect(near.isError).toBe(true);
    expect(near.content[0].text).toContain("notion");
  });

  it("explains a bad argument to the assistant, so it can correct itself", async () => {
    for (const args of [{}, { query: "" }, { query: "x".repeat(201) }, { query: "crm", limit: 50 }, { query: "crm", lang: "de" }, { query: "crm", connects_to: "siri" }, { query: "crm", nope: 1 }, { query: "crm", constructor: 1 }]) {
      expect((await call("search_tools", args)).isError).toBe(true);
    }
    expect((await legacy("tools/call", { name: "delete_tool" })).body.error.code).toBe(-32602);
  });

  it("never names a sheet the site does not publish", async () => {
    expect((await call("get_tool", { tool: "coda" })).isError).toBe(true);
    expect(await say("get_tool", { tool: "notion" })).not.toContain("get_tool: coda");
  });

  it("says so when the catalogue cannot be read, and reads it once an hour otherwise", async () => {
    await legacy("tools/list");
    expect(fetched).not.toHaveBeenCalled();
    fetched.mockImplementationOnce(async () => new Response("", { status: 500 }));
    expect((await call("get_tool", { tool: "notion" })).isError).toBe(true);
    await say("get_tool", { tool: "notion" });
    await say("get_tool", { tool: "stripe" });
    expect(fetched).toHaveBeenCalledTimes(2);
  });
});
