import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SafetyBadge } from "../AgentSheet/AgentSheet";
import { agentsCompare } from "@/lib/agentsFaq";
import { McpListView, type McpListRow, AgentCards, AgentsCompare, AgentsTrust, SkillMark, SkillKitView, SkillsHubView, SkillsListView, type ListCategory, type ListSkill, SkillNeedView, SkillVendorView, AiToolsGuideView, ConnectView, type GuideLink, type GuideKit, type GuideNeed, type GuideVendor, type HowToTable } from "./SkillGuides";
import catalog from "@/data/agents/catalog.json";
import guides from "@/data/agents/guides.json";
import kitsData from "@/data/agents/kits.json";
import skillsIndex from "@/data/agents/skills_index.json";
import cardLines from "@/data/agents/card_lines.json";
import Logo from "../Logo/Logo";
import { Cloud, FileText, Lock, Plug } from "@/lib/icons";
import { say, typo, type McpCard, type SkillSheet } from "@/lib/agents";
import mcpIndex from "@/data/agents/mcp_index.json";
import { refinedMcpCard } from "@/pages/agentCardParts";

// R4 (26/11/2026): the skills section's guides on the sheets' chapters and cards: the entry page, a need, a vendor's guide.
const meta: Meta<typeof AiToolsGuideView> = {
  title: "Agents/Guides des skills",
  component: AiToolsGuideView,
  tags: ["a-valider"],
  decorators: [(Story) => <div style={{ maxWidth: 1080 }}><Story /></div>],
  beforeEach: () => { try { window.localStorage.removeItem("tooltrim.agents.client"); } catch { /* none */ } },
};
export default meta;
type Story = StoryObj<typeof AiToolsGuideView>;

const SKILLS = catalog.skills as unknown as SkillSheet[];
const NEEDS = guides.needs as unknown as GuideNeed[];
const VENDORS = guides.vendors as unknown as GuideVendor[];
const KITS = kitsData.kits as unknown as GuideKit[];
const HOWTO = guides.howto as unknown as HowToTable;
const link: GuideLink = (to, className, content, attrs) => <a href={`/fr${to}`} className={className} {...attrs}>{content}</a>;
const chapters = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => el.dataset.chapter);

/** The titles keep their architecture: no level is skipped, and a sub-part (H3) is never bigger than its section (H2). */
const assertHeadings = async (root: HTMLElement) => {
  const heads = [...root.querySelectorAll<HTMLElement>("h1, h2, h3, h4")].filter((h) => h.getBoundingClientRect().width > 0 || h.className.includes("srOnly"));
  let level = 0, h2Size = Infinity;
  for (const h of heads) {
    const n = Number(h.tagName[1]), size = parseFloat(getComputedStyle(h).fontSize);
    await expect(n - level, `« ${h.textContent} » skips a level`).toBeLessThanOrEqual(1);
    level = n;
    if (n === 2) h2Size = size;
    if (n === 3) await expect(size, `« ${h.textContent} » (H3, ${size}px) is bigger than its H2 (${h2Size}px)`).toBeLessThanOrEqual(h2Size);
  }
};

/** The hub on the directories' home: a centred hero with search and tasks to try, one line on the analysis, new to skills (four cards), by category (tiles), then two columns. */
export const Hub: Story = {
  render: (_args, context) => <SkillsHubView lang={context.globals.lang} link={link} onSearch={() => undefined}
    command="npx skills add anthropics/skills --skill docx -a claude-code" shareHref="/fr/contact"
    categories={(guides.categories as unknown as { id: string; title: { fr: string; en: string }; lead: { fr: string; en: string } }[]).map((cat) => ({ ...cat, count: 3 }))} />,
  play: async ({ canvas, canvasElement, globals }) => {
    await expect(chapters(canvasElement)).toEqual(["head", "security", "how", "categories", "share"]);
    await assertHeadings(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: globals.lang === "en" ? "Skills" : "Les skills" })).toBeVisible();
    await expect(canvas.getByRole("search")).toBeVisible();
    // The directories' home: one true line on the analysis, four ways in, the categories as tiles.
    await expect(canvasElement.querySelector("p[class*=hubTrust]")).not.toBeNull();
    await expect(canvasElement.querySelectorAll("li[class*=hubCard]")).toHaveLength(4);
    await expect(canvasElement.querySelectorAll("a[class*=hubCat]").length).toBeGreaterThan(0);
  },
};

/** The list on the directories' category page: filters on the left, cards with the grade and « Pour : ». */
export const List: Story = {
  render: (_args, context) => <SkillsListView lang={context.globals.lang} skills={skillsIndex as unknown as ListSkill[]} categories={guides.categories as unknown as ListCategory[]}
    params={new URLSearchParams("category=documents")} setParam={() => undefined} clear={() => undefined} link={link} />,
  play: async ({ canvasElement }) => {
    await assertHeadings(canvasElement);
    await expect(canvasElement.querySelectorAll("li[class*=resultCard]").length).toBeGreaterThan(0);
    await expect(canvasElement.querySelectorAll("[data-level]").length).toBeGreaterThan(0);
  },
};

/** No result: one sentence and the way out (the convention for filters). */
export const ListEmpty: Story = {
  render: (_args, context) => <SkillsListView lang={context.globals.lang} skills={[]} categories={guides.categories as unknown as ListCategory[]}
    params={new URLSearchParams("q=zzzz")} setParam={() => undefined} clear={() => undefined} link={link} />,
  play: async ({ canvas, canvasElement, globals }) => {
    await assertHeadings(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(globals.lang === "en" ? "No skill matches." : "Aucun skill ne correspond.");
    await expect(within(canvas.getByRole("status")).getByRole("button", { name: globals.lang === "en" ? "Clear all" : "Tout effacer" })).toBeVisible();
  },
};

/** The refined cards (R4): one MCP server and one skill. The publisher alone with a verified mark, one sentence (the server's short verdict, R3; the skill's concrete request), a one-line foot of small facts. */
export const CardsRefined: Story = {
  render: (_args, context) => {
    const lang = context.globals.lang;
    const line = (kind: "skills", slug: string) => (cardLines as unknown as Record<string, Record<string, { fr: string; en: string }>>)[kind][slug][lang === "en" ? "en" : "fr"];
    const cards = [
      { key: "notion", mark: <Logo tool={{ name: "Notion", slug: "notion" }} size={40} localOnly fallback={<Plug />} />, name: "Notion", short: "Notion", to: "/mcp/notion-mcp", by: "", text: say(lang, (mcpIndex as McpCard[]).find((card) => card.slug === "notion-mcp")!.card!),
        foot: [], refined: { publisher: "Notion", showPublisher: false, facts: [{ icon: <Cloud size={14} strokeWidth={1.5} />, label: lang === "en" ? "Online" : "En ligne" }, { icon: <Lock size={14} strokeWidth={1.5} />, label: lang === "en" ? "With your account" : "Avec ton compte" }, { dot: "write" as const, label: lang === "en" ? "Can change things" : "Peut modifier" }] } },
      { key: "docx", mark: <SkillMark icon={<FileText />} palette="sky" />, name: lang === "en" ? "Word" : "Word (docx)", to: "/skills/docx", by: "", text: line("skills", "docx"), foot: [], safety: "review" as const,
        refined: { publisher: "Anthropic", showPublisher: true, facts: [{ icon: <FileText size={14} strokeWidth={1.5} />, label: "Documents" }], marks: ["claude" as const, "chatgpt" as const] } },
    ];
    return <div style={{ maxWidth: 640 }}><AgentCards lang={lang} cards={cards} link={link} variant="refined" /></div>;
  },
  play: async ({ canvasElement, globals }) => {
    await expect(canvasElement.querySelectorAll("li[data-refined]")).toHaveLength(2);
    // French typography: no plain space before « : » or inside the guillemets in what the cards say.
    if (globals.lang !== "en") for (const line of canvasElement.querySelectorAll("p[class*=agentCardLine]")) await expect(line.textContent).not.toMatch(/ [:;?!»]|« /);
  },
};

/**
 * R3 (validated by Michael, 04/12/2026): the six servers recommended on /mcp and /agents, their card saying the
 * freelancer's short verdict (`card`, 50 signs at most), never an example request, like every other server card.
 */
export const CardsVerdict: Story = {
  name: "Cartes serveur avec l'avis",
  render: (_args, context) => {
    const lang = context.globals.lang;
    const servers = mcpIndex as McpCard[];
    const NAMES: Record<string, string> = { notion: "Notion", stripe: "Stripe", slack: "Slack", canva: "Canva", hubspot: "HubSpot", calendly: "Calendly" };
    const cards = ["notion-mcp", "stripe-mcp", "slack-mcp", "canva-mcp", "hubspot-mcp", "calendly-mcp"].map((slug) => servers.find((card) => card.slug === slug)!)
      .map((card) => refinedMcpCard(card, lang, { mark: <Logo tool={{ name: NAMES[card.host_tool] ?? card.host_tool, slug: card.host_tool }} size={40} localOnly fallback={<Plug />} />, toolName: NAMES[card.host_tool] ?? card.host_tool, sibling: false }));
    return <AgentCards lang={lang} cards={cards} link={link} variant="refined" />;
  },
  play: async ({ canvasElement, globals }) => {
    const lang = globals.lang === "en" ? "en" : "fr";
    const lines = [...canvasElement.querySelectorAll<HTMLElement>("p[class*=agentCardLine]")];
    await expect(lines).toHaveLength(6);
    const verdicts = (mcpIndex as McpCard[]).filter((card) => card.card).map((card) => (lang === "en" ? say(lang, card.card!) : typo(say(lang, card.card!))).replace(/\s/g, " "));
    for (const line of lines) {
      const text = (line.textContent ?? "").replace(/\s/g, " ");
      // The verdict, not the request: no « Demande … », and the sentence is the server's own `card`, whole.
      await expect(text).not.toMatch(/^(Demande|Ask) /);
      await expect(verdicts).toContain(text);
      await expect(text.length).toBeLessThanOrEqual(50);
    }
  },
};

/** The end of « Outils pour l'IA »: the AI stacks (a need, its skills and servers with their kind, set-up, cost, trap), the one-minute FAQ, the trust band. */
export const AgentsEnd: Story = {
  render: (_args, context) => <div style={{ display: "grid", gap: 96 }}>
    <AgentsCompare lang={context.globals.lang} columns={agentsCompare(context.globals.lang)} marks={{ mcp: <Plug />, skill: <SkillMark square size={32} icon={<FileText size={20} />} /> }} />
    <AgentsTrust lang={context.globals.lang} link={link} checkedOn="2026-11-26" />
  </div>,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("section[class*=compareColumn]")).toHaveLength(2);
  },
};

/** « Les outils IA, en clair »: the words around AI assistants in four groups, connector or skill, where to start, the questions. */
export const Entry: Story = {
  render: (_args, context) => <AiToolsGuideView lang={context.globals.lang} link={link} reportHref="/fr/contact" />,
  play: async ({ canvas, canvasElement, globals }) => {
    const fr = globals.lang !== "en";
    await expect(chapters(canvasElement)).toEqual(["head", "base", "add", "act", "dev", "names", "changes", "compare", "start", "faq", "annex"]);
    await assertHeadings(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: fr ? "Les outils IA, en clair" : "AI tools, plainly" })).toBeVisible();
    // Ten words, each with an example and when to use it.
    await expect(canvasElement.querySelectorAll("[data-chapter=base] section, [data-chapter=add] section, [data-chapter=act] section, [data-chapter=dev] section")).toHaveLength(14);
    await expect(canvasElement.querySelectorAll("[data-chapter=start] ol > li")).toHaveLength(4);
  },
};

/** « ToolTrim dans ton assistant »: the one line to paste, the address per assistant, four requests to copy, what comes back, the questions. */
export const Connect: Story = {
  render: (_args, context) => <ConnectView lang={context.globals.lang} reportHref="/fr/contact" />,
  play: async ({ canvas, canvasElement, globals }) => {
    const fr = globals.lang !== "en";
    await expect(chapters(canvasElement)).toEqual(["head", "line", "add", "ask", "gets", "faq", "annex"]);
    await assertHeadings(canvasElement);
    await expect(canvasElement.querySelector("[data-chapter=add] pre")).toHaveTextContent("https://tooltrim.com/api/mcp");
    await userEvent.click(canvas.getByRole("tab", { name: "Claude Code" }));
    await expect(canvasElement.querySelector("[data-chapter=add] pre")).toHaveTextContent("claude mcp add --transport http --scope user tooltrim https://tooltrim.com/api/mcp");
    await expect(canvas.getAllByRole("button", { name: fr ? "Copier la demande" : "Copy the request" })).toHaveLength(5);
  },
};

/** A need: each skill with its header (benefit line, Sans / Avec, three markers), how to get it, a free's view. */
export const Need: Story = {
  render: (_args, context) => {
    const need = NEEDS.find((n) => n.id === "documents")!;
    return <SkillNeedView lang={context.globals.lang} need={need} skills={need.skills.map((slug) => SKILLS.find((skill) => skill.slug === slug)!)} link={link} reportHref="/fr/contact" />;
  },
  play: async ({ canvasElement }) => {
    await expect(chapters(canvasElement)).toEqual(["head", "skill", "skill", "skill", "annex"]);
    await expect(canvasElement.querySelectorAll("[data-skill-brief]")).toHaveLength(3);
  },
};

/** A trade's kit: the first skill to install in full, then two for later. */
export const Kit: Story = {
  render: (_args, context) => {
    const kit = KITS[1];
    const by = (slug: string) => SKILLS.find((skill) => skill.slug === slug)!;
    return <SkillKitView lang={context.globals.lang} kit={kit} first={by(kit.first)} next={kit.next.map(by)} link={link} reportHref="/fr/contact" />;
  },
  play: async ({ canvasElement }) => {
    await expect(chapters(canvasElement)).toEqual(["head", "first", "next", "annex"]);
    await expect(canvasElement.querySelectorAll("[data-skill-cues] > div")).toHaveLength(5);
  },
};

/** A vendor's guide: its skills sorted by use, and what takes code. */
export const Vendor: Story = {
  render: (_args, context) => <SkillVendorView lang={context.globals.lang} vendor={VENDORS[0]} skills={SKILLS.filter((skill) => skill.publisher === VENDORS[0].publisher)} link={link} />,
  play: async ({ canvasElement }) => {
    await expect(chapters(canvasElement)[0]).toBe("head");
    await expect(canvasElement.querySelectorAll("[data-chapter=group]").length).toBe(VENDORS[0].groups.filter((group) => !group.code).length);
  },
};

/** The security level in words (R4, 26/11/2026): three states, never grey; the sentence in the tooltip and for screen readers. */
export const SafetyLevels: Story = {
  render: (_args, context) => <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap", padding: 16 }}>
    <SafetyBadge lang={context.globals.lang} level="safe" />
    <SafetyBadge lang={context.globals.lang} level="review" />
    <SafetyBadge lang={context.globals.lang} level="careful" />
  </div>,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-level]")).toHaveLength(3);
  },
};

const MCP_ROWS = (lang: "fr" | "en"): McpListRow[] => (["notion-mcp", "stripe-mcp", "google-analytics-mcp"] as const).map((slug, index) => {
  const name = { "notion-mcp": "Notion", "stripe-mcp": "Stripe", "google-analytics-mcp": "Google Analytics" }[slug];
  const summary = { fr: `Le serveur officiel de ${name}.`, en: `${name}'s official server.` };
  return {
    slug, shelf: ["organization", "payments", "analytics"][index], connection: slug === "google-analytics-mcp" ? "technical" : "online", access: slug === "stripe-mcp" ? "write" : "read", assistants: ["claude", "chatgpt"], signIn: slug === "google-analytics-mcp" ? [] : slug === "stripe-mcp" ? ["account", "key"] : ["account"], toolName: name,
    server: { slug, name, publisher: name, host_tool: slug.replace("-mcp", ""), summary } as McpListRow["server"],
    card: { key: slug, mark: <Plug />, name, to: `/mcp/${slug}`, by: "", text: lang === "en" ? summary.en : summary.fr, foot: [], refined: { publisher: name, showPublisher: true, facts: [] } },
  };
});

/** The list of the MCP servers: the same page as the skills' list (filters, count above the results). */
export const McpList: Story = {
  render: (_args, context) => <McpListView lang={context.globals.lang} rows={MCP_ROWS(context.globals.lang)} shelves={[{ id: "organization", title: "Productivity" }, { id: "payments", title: "Payments" }, { id: "analytics", title: "Data" }]}
    params={new URLSearchParams()} setParam={() => undefined} clear={() => undefined} link={link} />,
  play: async ({ canvasElement }) => {
    await assertHeadings(canvasElement);
    await expect(canvasElement.querySelectorAll("li[class*=agentCard]")).toHaveLength(3);
  },
};

/** The empty state that advises: a catalogue tool with no official server listed (« Adobe »), the ways round it. */
export const McpListMissing: Story = {
  render: (_args, context) => <McpListView lang={context.globals.lang} rows={MCP_ROWS(context.globals.lang)} shelves={[]}
    params={new URLSearchParams("q=adobe")} setParam={() => undefined} clear={() => undefined} link={link} missing={{ name: "Adobe", href: "/tool/adobe" }} />,
  play: async ({ canvas, canvasElement, globals }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(globals.lang === "en" ? "Adobe has no official server listed here yet." : "Adobe n'a pas encore de serveur officiel recensé ici.");
    await expect(canvasElement.querySelectorAll("[role=status] a")).toHaveLength(3);
    // One « Tout effacer » at most, and none here: the advice replaces it.
    await expect(canvas.queryByRole("button", { name: /Tout effacer|Clear all/ })).toBeNull();
  },
};
