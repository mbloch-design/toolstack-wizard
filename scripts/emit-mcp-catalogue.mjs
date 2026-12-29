#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { mcpCatalogue } from "./lib/mcp-catalogue.mjs";

// After the prerender: the sitemap says which sheets are published. Hidden and renamed ones never reach an assistant.
const read = async (path) => JSON.parse(await readFile(path, "utf8"));
const raw = await read("src/data/tools_v4.json");
const catalogue = mcpCatalogue({
  tools: Array.isArray(raw) ? raw : raw.tools ?? Object.values(raw),
  agents: await read("src/data/agents/catalog.json"),
  sitemap: await readFile("dist/sitemap.xml", "utf8"),
});
const body = JSON.stringify(catalogue);
await writeFile("dist/mcp-catalogue.json", body);
console.log(`MCP ToolTrim : ${catalogue.tools.length} outils, ${catalogue.servers.length} serveurs, ${catalogue.skills.length} skills (${(body.length / 1048576).toFixed(1)} Mo)`);
