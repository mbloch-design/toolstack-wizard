/*
 * The agents section's own navigation (R4, 03/12/2026): the section has three places (the overview, the servers, the
 * skills) and a way in (the first steps). The sidebar opens them under « Outils pour l'IA » while a page of the section
 * is open; a sheet (/mcp/notion-mcp, /skills/docx) lights its parent entry.
 */
export type AgentNavEntry = { id: "overview" | "mcp" | "skills" | "start"; fr: string; en: string; path: string };

export const AGENT_NAV: AgentNavEntry[] = [
  { id: "overview", fr: "Vue d'ensemble", en: "Overview", path: "/agents" },
  { id: "mcp", fr: "Serveurs MCP", en: "MCP servers", path: "/mcp" },
  { id: "skills", fr: "Skills", en: "Skills", path: "/skills" },
  { id: "start", fr: "Premiers pas", en: "First steps", path: "/agents/start" },
];

/** Is the page (path without the language) inside the section? */
export const inAgentSection = (relPath: string) => /^\/(agents|mcp|skills)(\/|$)/.test(relPath);

/** The entry that a page belongs to: a sheet belongs to its list, « First steps » to itself. */
export function currentAgentEntry(relPath: string): AgentNavEntry["id"] | undefined {
  if (!inAgentSection(relPath)) return undefined;
  if (relPath === "/agents/start" || relPath.startsWith("/agents/start/")) return "start";
  if (relPath.startsWith("/mcp")) return "mcp";
  if (relPath.startsWith("/skills")) return "skills";
  return "overview";
}
