#!/usr/bin/env node
/**
 * Projects the agents section (S1): server sheets (research/mcp/<server>.json) and skill sheets
 * (research/skills/<skill>.json) into the public JSON catalogue (R3 principle):
 *   src/data/agents/mcp_index.json     cards of /mcp (filters included)
 *   src/data/agents/skills_index.json  cards of /skills
 *   src/data/agents/catalog.json       the sheets, read by /mcp/:slug and /skills/:slug
 *   src/data/agents/needs.json         the hub's needs (research/agents/needs.json), each resolved to its sheet
 *   src/data/agents/checked_none.json  catalogue tools checked with no official server (the hub's « not yet »)
 *   src/data/agents/advice.json        ToolTrim's words per server (one example request, for whom), for the tool pages
 *   src/data/agents/recipes.json       recipes between two plugged tools (research/agents/recipes.json), checked against the sheets
 *
 *   node scripts/project-agents.mjs           # writes (refuses anything outside the vocabularies)
 *   node scripts/project-agents.mjs --check   # guard: exits 1 when invalid or out of step
 */
import fs from "node:fs";
import path from "node:path";
import { validateMcpSheet, validateNeeds, validateRecipes, validateAiStacks, validateCardLines, validateSkillGuides, validateSkillKits, validateSkillSheet, safetyLevel } from "./lib/agent-access.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CHECK = process.argv.includes("--check");
const read = (dir) => fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(".json")).sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, dir, f), "utf8")));
const servers = read("research/mcp");
const skills = read("research/skills");
const tools = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/tools_v4.json"), "utf8"));
const catalogSlugs = new Set(tools.map((t) => t.slug || t.id));
const serverSlugs = new Set(servers.map((s) => s.slug));
const skillSlugs = new Set(skills.map((s) => s.slug));
const needsTable = JSON.parse(fs.readFileSync(path.join(ROOT, "research/agents/needs.json"), "utf8"));
const guidesTable = JSON.parse(fs.readFileSync(path.join(ROOT, "research/agents/skill-guides.json"), "utf8"));
const kitsTable = JSON.parse(fs.readFileSync(path.join(ROOT, "research/agents/skill-kits.json"), "utf8"));
const aiStacksTable = JSON.parse(fs.readFileSync(path.join(ROOT, "research/agents/ai-stacks.json"), "utf8"));
const cardLinesTable = JSON.parse(fs.readFileSync(path.join(ROOT, "research/agents/card-lines.json"), "utf8"));
const recipesTable = JSON.parse(fs.readFileSync(path.join(ROOT, "research/agents/recipes.json"), "utf8"));
// How many of the catalogue's stacks hold each tool (step 8, 18/11): the hub's « À la une » order.
const catalogStacks = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/stacks-catalog-index.json"), "utf8")).stacks;
const inStacks = (slug) => catalogStacks.filter((stack) => (stack.tools ?? []).some((tool) => tool.slug === slug)).length;

const errors = [
  ...servers.flatMap((s) => validateMcpSheet(s, { catalogSlugs, skillSlugs })),
  ...skills.flatMap((s) => validateSkillSheet(s, { catalogSlugs, serverSlugs })),
  ...validateNeeds(needsTable, servers),
  ...validateRecipes(recipesTable, servers),
  ...validateSkillGuides(guidesTable, skills, serverSlugs),
  ...validateSkillKits(kitsTable, skills, serverSlugs, { servers, stacks: catalogStacks }),
  ...validateAiStacks(aiStacksTable, servers, skills),
  ...validateCardLines(cardLinesTable, servers, skills),
];
for (const skill of skills) if (skill.skill_md && !fs.existsSync(path.join(ROOT, "public", skill.skill_md.path))) errors.push(`${skill.slug} : skill_md absent de public/`);
for (const server of servers) for (const skill of skills.filter((k) => k.server === server.slug)) {
  if (!(server.skills ?? []).includes(skill.slug)) errors.push(`${server.slug} : ne liste pas son skill ${skill.slug}`);
}

// Step 9 (19/11): the host tool's name and its social image travel with the sheet, so that the prerender and the page
// write the same title, the same description and the same og:image (src/lib/agentsSeo.ts), without waiting for the catalogue.
const hostName = (slug) => tools.find((t) => (t.slug || t.id) === slug)?.name;
const OG_MAX_BYTES = 300 * 1024;
const ogImage = (slug) => {
  for (const [dir, exts] of [["og-images", ["jpg", "png", "webp"]], ["og-screenshots", ["jpg", "png"]]]) for (const ext of exts) {
    const file = path.join(ROOT, "public", dir, `${slug}.${ext}`);
    if (fs.existsSync(file) && fs.statSync(file).size <= OG_MAX_BYTES) return `/${dir}/${slug}.${ext}`;
  }
  return undefined;
};
const withHost = (sheet) => ({ ...sheet, ...(hostName(sheet.host_tool) ? { host_name: hostName(sheet.host_tool) } : {}),
  ...(ogImage(sheet.host_tool) ? { og_image: ogImage(sheet.host_tool) } : {}) });

const KINDS = ["read", "write", "delete", "send", "pay"];
const ONE_CLICK = ["connector", "plugin"];
const kindsOf = (s) => KINDS.filter((k) => (s.capabilities ?? []).some((c) => c.kind === k) || (s.tools ?? []).some((t) => t.kind === k));
const mcpIndex = servers.map((s) => ({
  slug: s.slug, name: s.name, publisher: s.publisher, host_tool: s.host_tool, ...(hostName(s.host_tool) ? { host_name: hostName(s.host_tool) } : {}), category: s.category, summary: s.summary, ...(s.card ? { card: s.card } : {}),
  ...(s.status ? { status: s.status } : {}), ...(s.transport ? { transport: s.transport } : {}), ...(s.auth ? { auth: s.auth } : {}),
  ...(s.access ? { access: s.access } : {}),
  // The access is shown only when the sheet's tools agree with it (R4): a server with no tool list, or whose tools say otherwise, is not asserted.
  access_checked: (s.tools ?? []).length > 0 && ((s.access === "read_write") === (s.tools ?? []).some((t) => ["write", "delete", "send", "pay"].includes(t.kind))), plan: s.plan, kinds: kindsOf(s),
  // The risk said in words follows the capability lines shown on the sheet; the tools only when there are none.
  capability_kinds: s.capabilities?.length ? KINDS.filter((k) => s.capabilities.some((c) => c.kind === k)) : kindsOf(s),
  one_click: [...new Set((s.setup ?? []).filter((w) => ONE_CLICK.includes(w.how) && w.assistant !== "other").map((w) => w.assistant))],
  ...(s.clients ? { clients: s.clients } : {}), ...(s.setup ? { setup: s.setup } : {}), ...(s.safeguards ? { safeguards: s.safeguards } : {}),
  ...(s.for ? { for: s.for, not_for: s.not_for } : {}), tools: s.tools?.length ?? 0, skills: s.skills?.length ?? 0, in_stacks: inStacks(s.host_tool), verified_on: s.verified_on,
}));
const skillsIndex = skills.map((k) => ({
  slug: k.slug, name: k.name, publisher: k.publisher, host_tool: k.host_tool, server: k.server, category: k.category,
  summary: k.summary, agents: k.agents, verified_on: k.verified_on, ...(k.display_name ? { display_name: k.display_name } : {}),
  // Usable without a coding tool: nothing to install, it ships with the connected server (step 5, 17/11; forEveryone in src/lib/agents.ts).
  ...(k.provenance ? { provenance: k.provenance } : {}), ...(k.works_with ? { works_with: k.works_with } : {}), ...(k.setup_minutes ? { setup_minutes: k.setup_minutes } : {}), ...(k.risk ? { risk: k.risk } : {}),
  everyone: k.audience === "everyone" || !(k.install ?? []).length,
  // Shown by default on /skills and /skills/all (26/11/2026): nothing to install AND read by the script. An unanalysed skill waits behind the
  // « Pour développeurs » filter until it is (notion-skills and the two Zapier skills ship with their server: no SKILL.md to read).
  listed: (k.audience === "everyone" || !(k.install ?? []).length) && Boolean(k.analysis),
  // Nothing to install at all (it ships with the server) versus steps a non-developer follows.
  installless: !(k.install ?? []).length,
  ...(safetyLevel(k.analysis, k.metrics?.audits) ? { safety: safetyLevel(k.analysis, k.metrics?.audits) } : {}), ...(k.advice ? { for: k.advice.for, tagline: k.advice.tagline, recommended: true } : {}), checked_on: k.checked_on ?? k.verified_on,
}));

const bySlug = new Map(servers.map((s) => [s.slug, s]));
const needs = (needsTable.needs ?? []).filter((need) => bySlug.get(need.server)?.examples?.[need.example]).map((need) => ({
  id: need.id, fr: need.fr, en: need.en, server: need.server, example: bySlug.get(need.server).examples[need.example], also: need.also ?? [],
}));
// The tool page's gateway says one request and our view: only those travel to its bundle.
// For the tool pages (R3, 20/11/2026): the freelancer's verdict and the first situation travel with the server, so the
// « Avec votre assistant » card says what the sheet says, without loading the whole catalogue.
const advice = Object.fromEntries(servers.filter((s) => s.examples || s.for || s.advice).map((s) => [s.slug, {
  ...(s.examples ? { examples: s.examples.slice(0, 1) } : {}), ...(s.for ? { for: s.for } : {}),
  ...(s.advice ? { verdict: { fr: s.advice.verdict.fr, en: s.advice.verdict.en }, situation: s.advice.situations[0] } : {}),
}]));

// A recipe travels with each side's host tool and the gravest consequence of the tools it uses there (not the server's).
const GRAVITY = ["pay", "delete", "send", "write", "read"];
const recipes = (recipesTable.recipes ?? []).map((recipe) => ({
  id: recipe.id, request: recipe.request,
  sides: recipe.servers.map((slug) => {
    const server = bySlug.get(slug);
    const kinds = (recipe.uses[slug] ?? []).map((name) => server.tools.find((tool) => tool.name === name)?.kind);
    return { server: slug, host_tool: server.host_tool, tools: recipe.uses[slug], gravest: GRAVITY.find((kind) => kinds.includes(kind)) };
  }),
}));

// The kits by trade live in the Stacks (26/12/2026): each stack page gets only its own rows, without loading the skills' and servers' indexes.
const kitSkill = (slug) => {
  const skill = skillsIndex.find((k) => k.slug === slug);
  return { slug, name: skill.display_name ?? { fr: skill.name, en: skill.name }, host_tool: skill.host_tool, line: skill.tagline ?? skill.summary, ...(skill.setup_minutes ? { minutes: skill.setup_minutes } : {}), ...(skill.safety ? { safety: skill.safety } : {}) };
};
const kitServer = (slug) => {
  const server = mcpIndex.find((s) => s.slug === slug);
  return { slug, name: server.host_name ?? server.name, host_tool: server.host_tool, line: server.card ?? server.summary };
};
const stackKits = errors.length ? {} : Object.fromEntries((kitsTable.kits ?? []).filter((kit) => kit.status === "ready").flatMap((kit) => (kit.stacks ?? []).map((place) => [place.slug, {
  intro: kit.intro, claude_only: [kit.first, ...kit.next].every((slug) => skillsIndex.find((k) => k.slug === slug).agents.every((agent) => agent.startsWith("claude"))),
  skills: [kit.first, ...kit.next].map(kitSkill), servers: place.mcp.map(kitServer),
}])));

const outputs = {
  "src/data/agents/mcp_index.json": mcpIndex,
  "src/data/agents/skills_index.json": skillsIndex,
  "src/data/agents/catalog.json": { servers: servers.map(withHost), skills: skills.map(withHost) },
  "src/data/agents/needs.json": needs,
  "src/data/agents/advice.json": advice,
  "src/data/agents/recipes.json": recipes,
  // R4 (26/11/2026): the skills' needs and vendor guides; the pages read the skills themselves in catalog.json.
  "src/data/agents/guides.json": guidesTable,
  "src/data/agents/kits.json": kitsTable,
  "src/data/agents/stack_kits.json": stackKits,
  "src/data/agents/ai_stacks.json": aiStacksTable,
  "src/data/agents/card_lines.json": cardLinesTable,
  "src/data/agents/checked_none.json": tools.filter((t) => t.agentAccess?.mcp === "none").map((t) => t.slug || t.id).sort(),
};
for (const error of errors) console.log(`✗ ${error}`);
let stale = 0;
for (const [file, data] of Object.entries(outputs)) {
  const text = `${JSON.stringify(data, null, 2)}\n`;
  const target = path.join(ROOT, file);
  const same = fs.existsSync(target) && fs.readFileSync(target, "utf8") === text;
  if (same) continue;
  stale++;
  if (!CHECK && !errors.length) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, text); console.log(`écrit : ${file}`); }
  else if (CHECK) console.log(`pas à jour : ${file} (node scripts/project-agents.mjs)`);
}
console.log(`${servers.length} serveur(s), ${skills.length} skill(s), ${errors.length} erreur(s).`);
process.exitCode = errors.length || (CHECK && stale) ? 1 : 0;
