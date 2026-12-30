import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { SITUATION_SCENES, agentAccessIndex, agentBlockFromSheets, projectAgentAccess, validateAgentBlock, validateMcpSheet, validateNeeds, validateRecipes, validateSkillKits, validateSkillSheet, safetyLevel } from "./agent-access.mjs";

const official = {
  mcp: "official",
  verified_on: "2026-11-16",
  sources: [{ label: "Vendor docs", url: "https://example.com/mcp" }],
  servers: [
    { name: "Remote", transport: "remote", auth: ["oauth", "key"], access: "read_write", plan: "all", plan_note: "Tous.", plan_note_en: "All.", docs_url: "https://example.com/remote" },
    { name: "Desktop", transport: "local", access: "read", plan: "specific", plan_note: "Siège Dev.", plan_note_en: "Dev seat.", clients: ["claude"], docs_url: "https://example.com/local" },
  ],
  status: "beta",
  capabilities: [{ kind: "read", fr: "Lire", en: "Read" }, { kind: "pay", fr: "Payer, avec confirmation", en: "Pay, with confirmation" }],
  setup: [{ assistant: "claude", how: "connector" }, { assistant: "other", how: "url" }],
  safeguards: ["human_confirmation"],
};
const catalogSlugs = new Set(["claude", "cursor"]);

describe("agent block guard", () => {
  it("accepts a block written in the closed vocabularies", () => {
    expect(validateAgentBlock(official, { catalogSlugs })).toEqual([]);
    expect(validateAgentBlock({ mcp: "none", verified_on: "2026-11-16", sources: official.sources, servers: [] })).toEqual([]);
  });

  it("refuses a value outside the vocabularies, as form_factor does", () => {
    const loose = structuredClone(official);
    loose.mcp = "community";
    loose.servers[0].access = "account_scoped";
    loose.servers[0].auth = ["api_key"];
    loose.servers[1].transport = "stdio";
    const errors = validateAgentBlock(loose, { catalogSlugs }).join("\n");
    for (const word of ["community", "account_scoped", "api_key", "stdio"]) expect(errors).toContain(word);
  });

  it("refuses tool-level values outside the vocabularies", () => {
    const loose = structuredClone(official);
    loose.status = "preview";
    loose.capabilities[0].kind = "export";
    loose.setup.push({ assistant: "claude", how: "connector" }, { assistant: "perplexity", how: "app" });
    loose.safeguards = ["read_only"];
    const errors = validateAgentBlock(loose, { catalogSlugs }).join("\n");
    for (const word of ["preview", "export", "doublon claude/connector", "perplexity", "app", "read_only"]) expect(errors).toContain(word);
    expect(validateAgentBlock({ mcp: "none", verified_on: "2026-11-16", sources: official.sources, servers: [], safeguards: [] }).join()).toContain("sans objet");
    expect(validateAgentBlock({ ...official, capabilities: [] }).join()).toContain("1 à 5");
  });

  it("refuses what the schema rules out", () => {
    const wrong = structuredClone(official);
    delete wrong.verified_on;
    wrong.servers[1].clients = ["claude-code"];
    wrong.servers[1].plan_note = "";
    wrong.servers[0].install = "npx something";
    const errors = validateAgentBlock(wrong, { catalogSlugs }).join("\n");
    expect(errors).toContain("verified_on");
    expect(errors).toContain("claude-code");
    expect(errors).toContain("specific exige plan_note");
    expect(errors).toContain("install");
    expect(validateAgentBlock({ ...official, mcp: "none" })).toContain("mcp none : servers doit être vide");
  });

  it("projects camelCase and a reduced index", () => {
    const access = projectAgentAccess(official);
    expect(access.servers[0]).toEqual({ name: "Remote", transport: "remote", auth: ["oauth", "key"], access: "read_write", plan: "all", planNote: "Tous.", planNoteEn: "All.", docsUrl: "https://example.com/remote" });
    expect(access).toMatchObject({ status: "beta", setup: official.setup, safeguards: ["human_confirmation"] });
    expect(access.capabilities).toHaveLength(2);
    expect(agentAccessIndex(access)).toEqual({ mcp: "official", transport: ["remote", "local"], access: "read_write", verifiedOn: "2026-11-16" });
    expect(agentAccessIndex(null)).toBeNull();
  });
});

// S1 bis (17/11/2026): the hub starts from needs, the sheets tell a story with ToolTrim's words.
const readJson = (file) => JSON.parse(fs.readFileSync(new URL(`../../${file}`, import.meta.url), "utf8"));
const servers = fs.readdirSync(new URL("../../research/mcp/", import.meta.url)).filter((f) => f.endsWith(".json")).map((f) => readJson(`research/mcp/${f}`));

describe("a tool page without its own block (26/12/2026)", () => {
  const read = (slug) => JSON.parse(fs.readFileSync(`research/mcp/${slug}.json`, "utf8"));

  it("takes a valid block from its MCP sheet, or nothing", () => {
    expect(agentBlockFromSheets([])).toBeUndefined();
    const block = agentBlockFromSheets([read("pipedrive-mcp")]);
    expect(validateAgentBlock(block)).toEqual([]);
    expect(block.servers[0].name).toBe(read("pipedrive-mcp").name);
  });

  it("says only what concerns the tool when the sheet is a suite's", () => {
    const sheet = read("google-workspace-mcp");
    const block = agentBlockFromSheets([sheet], sheet.covers.find((cover) => cover.tool === "gmail"));
    expect(validateAgentBlock(block)).toEqual([]);
    expect(JSON.stringify(block.capabilities)).not.toMatch(/Drive|agenda|calendar/i);
  });

  it("leaves no tool with an MCP sheet without its link", () => {
    const tools = new Map(JSON.parse(fs.readFileSync("src/data/tools_v4.json", "utf8")).map((tool) => [tool.slug || tool.id, tool]));
    for (const file of fs.readdirSync("research/mcp").filter((name) => name.endsWith(".json"))) {
      const sheet = read(file.slice(0, -5));
      expect(tools.get(sheet.host_tool)?.agentAccess?.servers.map((server) => server.mcpSlug), sheet.slug).toContain(sheet.slug);
    }
  });
});

describe("agents hub and sheet contract", () => {
  it("leads every need to a server sheet and one of its example requests", () => {
    const table = readJson("research/agents/needs.json");
    expect(validateNeeds(table, servers)).toEqual([]);
    for (const need of table.needs) expect(servers.find((s) => s.slug === need.server).examples[need.example].fr).toBeTruthy();
  });

  it("refuses a need without a sheet, a missing example or a repeated alternative", () => {
    const table = { needs: Array.from({ length: 6 }, (_, i) => ({ id: `n${"abcdef"[i]}`, fr: "Besoin", en: "Need", server: "notion-mcp", example: 0, also: [] })) };
    table.needs[0].server = "nowhere-mcp";
    table.needs[1].example = 9;
    table.needs[2].also = ["notion-mcp"];
    const errors = validateNeeds(table, servers).join("\n");
    for (const word of ["nowhere-mcp", "demande type 9", "also"]) expect(errors).toContain(word);
  });

  it("accepts 2 or 3 example requests and a view that goes in pairs", () => {
    const notion = servers.find((s) => s.slug === "notion-mcp");
    expect(validateMcpSheet(notion)).toEqual([]);
    const loose = { ...structuredClone(notion), examples: [notion.examples[0]] };
    delete loose.not_for;
    const errors = validateMcpSheet(loose).join("\n");
    expect(errors).toContain("examples");
    expect(errors).toContain("for et not_for");
  });

  it("takes a situation's pencil scene from the closed list, and lets a situation go without one", () => {
    const notion = servers.find((s) => s.slug === "notion-mcp");
    const bare = structuredClone(notion);
    delete bare.advice.situations[0].scene;
    expect(validateMcpSheet(bare)).toEqual([]);
    const odd = structuredClone(notion);
    odd.advice.situations[0].scene = "notion-elsewhere";
    expect(validateMcpSheet(odd).join("\n")).toContain("scène hors liste (notion-elsewhere)");
  });

  it("dates the advice's last reading (R5), never before the facts were checked", () => {
    const notion = servers.find((s) => s.slug === "notion-mcp");
    const undated = structuredClone(notion);
    delete undated.advice.checked_on;
    expect(validateMcpSheet(undated).join("\n")).toContain("advice.checked_on");
    const stale = structuredClone(notion);
    stale.advice.checked_on = "2026-01-01";
    expect(validateMcpSheet(stale).join("\n")).toContain("avant verified_on");
  });

  it("keeps the guard's scene list and the SituationScene type the same (TypeScript checks the drawings against the type)", () => {
    const source = fs.readFileSync("src/lib/agents.ts", "utf8");
    const union = source.match(/export type SituationScene =([^;]+);/)[1];
    const typed = [...union.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect([...typed].sort()).toEqual([...SITUATION_SCENES].sort());
  });

  it("never draws the same scene twice on one sheet (a situation without a scene keeps its round)", () => {
    for (const server of servers.filter((s) => s.advice)) {
      const scenes = server.advice.situations.map((x) => x.scene).filter(Boolean);
      expect(new Set(scenes).size, server.slug).toBe(scenes.length);
    }
  });
});

describe("recipes between two tools (step 6)", () => {
  const servers = [
    { slug: "calendly-mcp", host_tool: "calendly", tools: [{ name: "meetings-list_events", kind: "read" }] },
    { slug: "notion-mcp", host_tool: "notion", tools: [{ name: "notion-create-pages", kind: "write" }] },
  ];
  const recipe = (uses) => ({ recipes: [{ id: "r", servers: ["calendly-mcp", "notion-mcp"], uses, request: { fr: "Prépare…", en: "Prepare…" } }] });

  it("accepts tools listed on each sheet", () => {
    expect(validateRecipes(recipe({ "calendly-mcp": ["meetings-list_events"], "notion-mcp": ["notion-create-pages"] }), servers)).toEqual([]);
  });

  it("refuses a tool the server sheet does not list, and a side with no tool", () => {
    expect(validateRecipes(recipe({ "calendly-mcp": ["meetings-delete_everything"], "notion-mcp": ["notion-create-pages"] }), servers).join(" ")).toMatch(/absent de la fiche calendly-mcp/);
    expect(validateRecipes(recipe({ "calendly-mcp": ["meetings-list_events"] }), servers).join(" ")).toMatch(/aucun outil cité pour notion-mcp/);
  });
});

describe("validateSkillSheet advice (R4)", () => {
  const src = "https://example.com/skill";
  const pair = (fr, en = fr) => ({ fr, en });
  const skill = (advice) => ({
    slug: "demo", name: "demo", publisher: "Acme", official: true, host_tool: undefined, summary: pair("Résumé"), agents: ["any"], install: [],
    verified_on: "2026-11-25", docs_url: src, sources: [{ label: "Docs", url: src }], ...(advice ? { advice } : {}),
  });
  const tip = (fr) => ({ ...pair(fr), title: pair("Partir d'un modèle"), source: src, icon: "brief" });
  const good = () => ({
    verdict: { ...pair("Un avis net."), source: src }, what: pair("Il apprend une procédure."), intro: pair("Une fiche de consignes."), tagline: pair("Une ligne."), without: pair("vous répétez."), with: pair("vous écrivez une fois."), facts: [pair("a"), pair("b"), pair("c")], verify: pair("Demandez la liste des skills."),
    for: pair("Vous répétez la même tâche."), not_for: pair("Vous faites du sur-mesure."), origin: { label: "Dépôt", url: src },
    contains: [pair("a"), pair("b"), pair("c")], limits: [pair("Ne fait pas X.")],
    situations: [{ title: pair("Un lundi chargé"), ask: pair("Fais le point."), gain: pair("Le lundi en deux minutes"), source: src, icon: "week" },
      { title: pair("Un envoi"), ask: pair("Prépare l'envoi."), gain: pair("Un envoi sans oubli"), source: src, icon: "email" }],
    tips: [tip("Un conseil."), { ...tip("Un autre."), icon: "confirm" }],
    pitfalls: [{ ...tip("Un piège."), icon: "blocked", workaround: pair("La parade.") }],
    sources: [{ label: "Docs", url: src }],
  });
  it("accepts a sheet without advice and a complete one", () => {
    expect(validateSkillSheet(skill())).toEqual([]);
    expect(validateSkillSheet(skill(good()))).toEqual([]);
  });
  it("refuses a long gain, a long tip title, an unknown icon, too many tips and an unlisted source", () => {
    const a = good(); a.situations[0].gain = pair("un gain bien trop long pour tenir en huit mots ici"); expect(validateSkillSheet(skill(a)).join()).toMatch(/situations/);
    const b = good(); b.tips[0].title = pair("un titre de conseil beaucoup trop long ici"); expect(validateSkillSheet(skill(b)).join()).toMatch(/tips/);
    const c = good(); c.tips[0].icon = "nope"; expect(validateSkillSheet(skill(c)).join()).toMatch(/tips/);
    const d = good(); d.tips = [...d.tips, ...d.tips, ...d.tips]; expect(validateSkillSheet(skill(d)).join()).toMatch(/tips/);
    const f = good(); delete f.pitfalls[0].workaround; expect(validateSkillSheet(skill(f)).join()).toMatch(/pitfalls/);
    const e = good(); e.tips[0].source = "https://other.example/x"; expect(validateSkillSheet(skill(e)).join()).toMatch(/source non listée/);
  });
});

describe("safetyLevel", () => {
  const base = { scripts: [], packages: [], network: [], license: { id: "MIT", redistribute: true } };
  it("reads the three levels from the script analysis alone", () => {
    expect(safetyLevel(undefined)).toBeUndefined();
    expect(safetyLevel(base)).toBe("safe");
    // A third-party audit that warns or fails forbids « safe »: at least « review » (never lower than the analysis says).
    expect(safetyLevel(base, [{ result: "pass" }, { result: "pass" }])).toBe("safe");
    expect(safetyLevel(base, [{ result: "pass" }, { result: "warn" }])).toBe("review");
    expect(safetyLevel(base, [{ result: "fail" }])).toBe("review");
    expect(safetyLevel({ ...base, network: ["curl"] }, [{ result: "warn" }])).toBe("careful");
    expect(safetyLevel({ ...base, scripts: ["scripts/a.py"] })).toBe("review");
    expect(safetyLevel({ ...base, packages: ["docx"] })).toBe("review");
    expect(safetyLevel({ ...base, network: ["curl"] })).toBe("careful");
    expect(safetyLevel({ ...base, license: { id: "unknown", redistribute: false } })).toBe("safe");
    expect(safetyLevel({ ...base, scripts: ["scripts/a.py"], license: { id: "unknown", redistribute: false } })).toBe("review");
    expect(safetyLevel({ ...base, network: ["WebFetch"], license: { id: "unknown", redistribute: false } })).toBe("careful");
  });
});

describe("the kits by trade on their stacks (26/12/2026)", () => {
  const pair = (text) => ({ fr: text, en: text });
  const skills = ["one", "two"].map((slug) => ({ slug, advice: {}, works_with: ["claude_web"] }));
  const context = {
    servers: [{ slug: "notion-mcp", host_tool: "notion" }, { slug: "miro-mcp", host_tool: "miro" }],
    stacks: [{ slug: "solo", tools: [{ slug: "notion" }] }],
  };
  const serverSlugs = new Set(["notion-mcp", "miro-mcp"]);
  const kit = (stacks) => ({ kits: [{ id: "graphiste", status: "ready", title: pair("a"), lead: pair("b"), intro: pair("c"), first: "one", next: ["two"], stacks }] });
  const check = (stacks) => validateSkillKits(kit(stacks), skills, serverSlugs, context);

  it("accepts a known stack and servers of tools it holds", () => {
    expect(check([{ slug: "solo", mcp: ["notion-mcp"] }])).toEqual([]);
  });

  it("refuses an unknown stack, a stack used twice, and a server whose tool the stack does not hold", () => {
    expect(check([{ slug: "ghost", mcp: ["notion-mcp"] }]).join()).toContain("stack inconnue");
    expect(check([{ slug: "solo", mcp: ["notion-mcp"] }, { slug: "solo", mcp: ["notion-mcp"] }]).join()).toContain("déjà reliée");
    expect(check([{ slug: "solo", mcp: ["miro-mcp"] }]).join()).toContain("absent de la stack");
    expect(check([{ slug: "solo", mcp: [] }]).join()).toContain("un à trois serveurs");
  });
});

describe("server sheets and tool pages (26/12/2026)", () => {
  it("gives every tool with a server sheet its agent block, so that its page leads to the sheet", () => {
    const tools = new Map(JSON.parse(fs.readFileSync("src/data/tools_v4.json", "utf8")).map((tool) => [tool.slug || tool.id, tool]));
    const orphans = fs.readdirSync("research/mcp").filter((file) => file.endsWith(".json"))
      .map((file) => JSON.parse(fs.readFileSync(`research/mcp/${file}`, "utf8")))
      .filter((sheet) => !tools.get(sheet.host_tool)?.agentAccess?.servers.some((server) => server.mcpSlug === sheet.slug))
      .map((sheet) => sheet.slug);
    expect(orphans).toEqual([]);
  });
});
