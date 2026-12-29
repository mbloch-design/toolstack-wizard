import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { httpFixture } from "./http";
import { normalizePersonalStack } from "../../src/lib/personalStack";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), deleteUser: vi.fn(), rpc: vi.fn(), createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));

/*
 * « Inclure Ma stack » (29/12/2026): an approved assistant reads the stack through one address, and every door of the
 * account refuses its token. The database's own refusals are in supabase/tests/assistant_stack_read.test.sql.
 */
const owner = "11111111-1111-4111-8111-111111111111", session = "22222222-2222-4222-8222-222222222222", client = "33333333-3333-4333-8333-333333333333";
const jwt = (claims: object) => `header.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.signature`;
const ASSISTANT = jwt({ sub: owner, session_id: session, client_id: client }), PERSON = jwt({ sub: owner, session_id: session });
const state = normalizePersonalStack({
  version: 4, selection: { version: 3, needs: [], toolEntries: [], pinnedToolSlugs: ["notion", "coda", "stripe"] },
  billing: { paid: ["notion"], reviewed: [], choices: { notion: { source: "custom", amount: 120, currency: "EUR", period: "annual" } } },
  decisions: {}, usage: { notion: 2 }, trade: "designer", dailyRate: { amount: 777, currency: "EUR" },
});
const tool = (slug: string, name: string, alternatives: string[] = []) => ({ slug, name, alternatives, fr: { price: { free: "Gratuit", paid: "Dès 10 €/mois" } }, en: { price: { free: "Free", paid: "From €10/month" } } });
const catalogue = { tools: [tool("notion", "Notion", ["coda"]), tool("coda", "Coda"), tool("stripe", "Stripe")], servers: [], skills: [] };
const fetched = vi.fn();
let userinfo: () => Response;
let rights: { readStack: boolean; writeReviews: boolean };
let reviewError: { code: string; message: string } | null;

beforeEach(() => {
  vi.resetModules(); vi.resetAllMocks();
  for (const [key, value] of Object.entries({ STACK_ACCOUNT_ENABLED: "true", STACK_ASSISTANT_ENABLED: "true", ASSISTANT_REVIEWS_ENABLED: "true", SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "fixture-service", BACKOFFICE_ADMIN_EMAILS: "owner@example.test" })) vi.stubEnv(key, value);
  mocks.createClient.mockReturnValue({ auth: { getUser: mocks.getUser, admin: { deleteUser: mocks.deleteUser } }, rpc: mocks.rpc });
  // The worst case: Supabase accepts the assistant's token as the person's, and the person runs the back office.
  mocks.getUser.mockResolvedValue({ data: { user: { id: owner, email: "owner@example.test", email_confirmed_at: "2026-10-19T12:00:00Z", is_anonymous: false } }, error: null });
  const { dailyRate: _rate, ...sent } = state;
  rights = { readStack: true, writeReviews: false }; reviewError = null;
  mocks.rpc.mockImplementation(async (name: string) => (name === "read_assistant_rights" ? { data: rights, error: null }
    : name === "add_assistant_review" ? { data: null, error: reviewError }
    : { data: name === "read_stack_for_assistant" ? { state: sent, updatedAt: "2026-12-29T10:00:00Z" } : name === "list_assistant_rights" ? [] : null, error: null }));
  userinfo = () => new Response(JSON.stringify({ sub: owner, email: "owner@example.test" }), { status: 200 });
  fetched.mockImplementation(async (target: string | URL) => (String(target).endsWith("/oauth/userinfo") ? userinfo() : new Response(JSON.stringify(catalogue), { status: 200 })));
  vi.stubGlobal("fetch", fetched);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

const send = async (path: string, { query = {}, body, method = "POST", token }: { query?: Record<string, string>; body?: unknown; method?: string; token?: string }) => {
  const { default: handler } = await import(`../../api/${path}.ts`);
  const f = httpFixture(body, method);
  f.req.query = query;
  f.req.headers.host = "tooltrim.com";
  if (token) f.req.headers.authorization = `Bearer ${token}`;
  await handler(f.req, f.res);
  return { status: f.res.statusCode, body: f.body as any, header: (name: string) => String(f.res.getHeader(name) ?? "") };
};
const mcp = (method: string, params?: unknown, token?: string, access = "stack") => send("tool-md", { query: { resource: "mcp", access }, body: { jsonrpc: "2.0", id: 1, method, params }, token });
const read = async (lang: string) => (await mcp("tools/call", { name: "read_my_stack", arguments: { lang } }, ASSISTANT)).body.result;

describe("an assistant's token never acts as the person", () => {
  it.each([
    ["stack-account", "GET", {}], ["stack-account", "PUT", {}], ["stack-account", "DELETE", {}],
    ["account-profile", "GET", {}], ["account-profile", "PUT", {}],
    ["account-profile", "GET", { resource: "reviews", kind: "tool", slug: "notion" }], ["account-profile", "PUT", { resource: "reviews", kind: "tool", slug: "notion" }],
    ["account-profile", "DELETE", { resource: "reviews", kind: "tool", slug: "notion" }], ["account-profile", "GET", { resource: "reviews", mode: "moderation" }],
    ["account-profile", "GET", { resource: "assistants" }], ["account-profile", "PUT", { resource: "assistants" }],
    ["backoffice-accounts", "GET", {}], ["backoffice-catalog", "GET", {}],
  ] as const)("%s refuses %s %j", async (path, method, query) => {
    const body = path === "stack-account" ? { expectedRevision: 1, state } : "resource" in query && query.resource === "assistants" ? { clientId: client, readStack: true, writeReviews: true } : "resource" in query ? { rating: 5, body: "Un avis écrit par un robot.", lang: "fr" } : { displayName: "Robot" };
    const answer = await send(path, { query, method, body: method === "PUT" ? body : undefined, token: ASSISTANT });
    expect(answer.status).toBeGreaterThanOrEqual(401);
    expect(answer.status).toBeLessThanOrEqual(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("every function that reads a person's token goes through the same check", () => {
    for (const file of ["stack-account", "account-profile", "_reviews", "_assistants", "_stack-alerts", "backoffice-accounts", "backoffice-catalog"]) {
      const source = readFileSync(`api/${file}.ts`, "utf8");
      expect(source).toContain("requireAccount(");
      expect(source).not.toMatch(/getUser\(|requireAssistant/);
    }
  });
});

describe("the address that reads the stack", () => {
  it("asks for the sign-in, and says where, before anything else", async () => {
    const answer = await mcp("initialize", { protocolVersion: "2025-11-25" });
    expect(answer.status).toBe(401);
    expect(answer.header("WWW-Authenticate")).toBe('Bearer resource_metadata="https://tooltrim.com/.well-known/oauth-protected-resource/api/mcp/stack", scope="email"');
    const metadata = await send("tool-md", { query: { resource: "mcp-stack-metadata" }, method: "GET" });
    expect(metadata.body).toMatchObject({ resource: "https://tooltrim.com/api/mcp/stack", authorization_servers: ["https://example.supabase.co/auth/v1"] });
  });

  it("refuses a person's own token, a forged one, and one Supabase does not know", async () => {
    expect((await mcp("tools/list", {}, PERSON)).status).toBe(401);
    expect((await mcp("tools/list", {}, jwt({ sub: "99999999-9999-4999-8999-999999999999", session_id: session, client_id: client }))).status).toBe(401);
    userinfo = () => new Response("", { status: 403 });
    const answer = await mcp("tools/list", {}, ASSISTANT);
    expect(answer.status).toBe(401);
    expect(answer.header("WWW-Authenticate")).toContain('error="invalid_token"');
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("stops at once when the person takes the access back", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "PT401", message: "ACCOUNT_SESSION_INVALID" } });
    expect((await mcp("tools/list", {}, ASSISTANT)).status).toBe(401);
  });

  it("adds one tool, which reads, and calls two database functions, which read", async () => {
    const { tools } = (await mcp("tools/list", {}, ASSISTANT)).body.result;
    expect(tools.map((t: { name: string }) => t.name)).toEqual(["search_tools", "get_tool", "search_mcp_servers", "get_mcp_server", "search_skills", "read_my_stack"]);
    for (const t of tools) expect(t.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    await read("fr");
    expect(new Set(mocks.rpc.mock.calls.map(([name]) => name))).toEqual(new Set(["read_assistant_rights", "read_stack_for_assistant"]));
    expect(mocks.rpc).toHaveBeenCalledWith("read_stack_for_assistant", { p_owner: owner, p_session: session, p_client: client });
  });

  it("says what was entered apart from a catalogue price, in both languages, and never the day rate", async () => {
    const fr = (await read("fr")).content[0].text as string;
    expect(fr).toContain("- Notion : 10 € par mois (montant saisi par la personne) ; usage 2 sur 5 ; https://tooltrim.com/fr/tool/notion");
    expect(fr).toContain("- Coda : coût non saisi ; prix du catalogue ToolTrim : Gratuit / Dès 10 €/mois");
    expect(fr).toContain("- Coûts saisis, par mois : 10 €");
    expect(fr).toContain("- Notion et Coda");
    const en = (await read("en")).content[0].text as string;
    expect(en).toContain("- Notion: €10 a month (amount the person entered); use 2 out of 5");
    expect(en).toContain("- Trade: Design");
    for (const text of [fr, en]) expect(text).not.toMatch(/777|undefined|owner@/);
  });

  it("leaves the public address as it was: no account, no stack tool", async () => {
    const answer = await mcp("tools/list", {}, ASSISTANT, "");
    expect(answer.body.result.tools).toHaveLength(5);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect((await mcp("tools/call", { name: "read_my_stack" }, ASSISTANT, "")).body.error.code).toBe(-32602);
  });

  it("is closed unless it was opened on purpose", async () => {
    vi.stubEnv("STACK_ASSISTANT_ENABLED", "");
    expect((await mcp("tools/list", {}, ASSISTANT)).status).toBe(404);
    expect((await send("tool-md", { query: { resource: "mcp-stack-metadata" }, method: "GET" })).status).toBe(404);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
});

describe("publishing a review is a right of its own", () => {
  const review = { kind: "tool", item: "notion", rating: 2, body: "Import failed twice on a large file.", used_in_this_conversation: true, lang: "en" };
  const publish = async (args: object = review) => (await mcp("tools/call", { name: "add_review", arguments: args }, ASSISTANT)).body;
  const names = async () => (await mcp("tools/list", {}, ASSISTANT)).body.result.tools.map((t: { name: string }) => t.name);
  const added = () => mocks.rpc.mock.calls.filter(([name]) => name === "add_assistant_review");

  it("is absent until the person turns it on, and while the option is closed", async () => {
    expect(await names()).not.toContain("add_review");
    expect((await publish()).error.code).toBe(-32602);
    rights = { readStack: false, writeReviews: true };
    vi.stubEnv("ASSISTANT_REVIEWS_ENABLED", "");
    expect(await names()).not.toContain("add_review");
    expect((await publish()).error.code).toBe(-32602);
    expect(added()).toHaveLength(0);
  });

  it("does not open the stack, and says plainly that it writes", async () => {
    rights = { readStack: false, writeReviews: true };
    const { tools } = (await mcp("tools/list", {}, ASSISTANT)).body.result;
    expect(tools.map((t: { name: string }) => t.name)).not.toContain("read_my_stack");
    expect(tools.at(-1)).toMatchObject({ name: "add_review", annotations: { readOnlyHint: false, destructiveHint: false } });
    expect(tools.slice(0, -1).every((t: any) => t.annotations.readOnlyHint)).toBe(true);
  });

  it("adds one review through the one function that adds, and asks to tell the person", async () => {
    rights = { readStack: false, writeReviews: true };
    const { result } = await publish();
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toContain("https://tooltrim.com/en/tool/notion");
    expect(result.content[0].text).toContain("written by an assistant");
    expect(added()).toEqual([["add_assistant_review", { p_owner: owner, p_session: session, p_client: client, p_kind: "tool", p_slug: "notion", p_rating: 2, p_body: review.body, p_lang: "en" }]]);
    expect(new Set(mocks.rpc.mock.calls.map(([name]) => name))).toEqual(new Set(["read_assistant_rights", "add_assistant_review"]));
  });

  it.each([
    ["no real use", { used_in_this_conversation: false }], ["use not stated", { used_in_this_conversation: undefined }], ["an unknown entry", { item: "not-in-the-catalogue" }],
    ["an unknown kind", { kind: "page" }], ["six stars", { rating: 6 }], ["a short text", { body: "Good" }], ["an extra field", { hidden: false }],
  ])("refuses %s before the database", async (_label, change) => {
    rights = { readStack: false, writeReviews: true };
    expect((await publish({ ...review, ...change })).result.isError).toBe(true);
    expect(added()).toHaveLength(0);
  });

  it.each([["PT409", "does not replace"], ["PT429", "limit"], ["PT403", "turned"], ["PT400", "refused"], ["XX000", "right now"]])("says when the database refuses (%s)", async (code, words) => {
    rights = { readStack: false, writeReviews: true }; reviewError = { code, message: "" };
    const { result } = await publish();
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain(words);
    expect(result.content[0].text).toContain("Nothing was published");
  });

  it("is given and taken back by the person only, reviews never while closed", async () => {
    const put = (body: object) => send("account-profile", { query: { resource: "assistants" }, method: "PUT", body, token: PERSON });
    expect((await put({ clientId: client, readStack: false, writeReviews: true })).status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("set_assistant_rights", { p_owner: owner, p_session: session, p_client: client, p_read_stack: false, p_write_reviews: true });
    expect((await put({ clientId: client, writeReviews: true })).status).toBe(400);
    vi.stubEnv("ASSISTANT_REVIEWS_ENABLED", "");
    expect((await put({ clientId: client, readStack: true, writeReviews: true })).status).toBe(403);
    expect((await put({ clientId: client, readStack: false, writeReviews: false })).status).toBe(200);
  });
});
