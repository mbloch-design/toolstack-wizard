import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { AgentsHubView, SkillKitView, SkillsHubView, SkillsListView, type ListCategory, type ListSkill, SkillNeedView, SkillVendorView, SkillsEntryView, type GuideLink, type GuideKit, type GuideNeed, type GuideVendor, type HowToTable } from "./SkillGuides";
import catalog from "@/data/agents/catalog.json";
import guides from "@/data/agents/guides.json";
import kitsData from "@/data/agents/kits.json";
import skillsIndex from "@/data/agents/skills_index.json";
import type { SkillSheet } from "@/lib/agents";

// R4 (26/11/2026): the skills section's guides on the sheets' chapters and cards: the entry page, a need, a vendor's guide.
const meta: Meta<typeof SkillsEntryView> = {
  title: "Agents/Guides des skills",
  component: SkillsEntryView,
  tags: ["a-valider"],
  decorators: [(Story) => <div style={{ maxWidth: 1080 }}><Story /></div>],
  beforeEach: () => { try { window.localStorage.removeItem("tooltrim.agents.client"); } catch { /* none */ } },
};
export default meta;
type Story = StoryObj<typeof SkillsEntryView>;

const SKILLS = catalog.skills as unknown as SkillSheet[];
const NEEDS = guides.needs as unknown as GuideNeed[];
const VENDORS = guides.vendors as unknown as GuideVendor[];
const KITS = kitsData.kits as unknown as GuideKit[];
const HOWTO = guides.howto as unknown as HowToTable;
const link: GuideLink = (to, className, content) => <a href={`/fr${to}`} className={className}>{content}</a>;
const chapters = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => el.dataset.chapter);

/** The hub on the directories' home: search and tasks to try, install from the computer, security first, new to skills, by category, share one. */
export const Hub: Story = {
  render: (_args, context) => <SkillsHubView lang={context.globals.lang} total={63} recommended={(skillsIndex as unknown as ListSkill[]).filter((skill) => skill.recommended)} link={link} onSearch={() => undefined}
    command="npx skills add anthropics/skills --skill docx -a claude-code" shareHref="/fr/contact"
    categories={(guides.categories as unknown as { id: string; title: { fr: string; en: string }; lead: { fr: string; en: string } }[]).map((cat) => ({ ...cat, count: 3 }))} />,
  play: async ({ canvas, canvasElement, globals }) => {
    await expect(chapters(canvasElement)).toEqual(["head", "how", "recommended", "categories", "security", "share"]);
    await expect(canvas.getByRole("heading", { level: 1, name: globals.lang === "en" ? "Skills" : "Les skills" })).toBeVisible();
    await expect(canvas.getByRole("search")).toBeVisible();
  },
};

/** The list on the directories' category page: filters on the left, cards with the grade and « Pour : ». */
export const List: Story = {
  render: (_args, context) => <SkillsListView lang={context.globals.lang} skills={skillsIndex as unknown as ListSkill[]} categories={guides.categories as unknown as ListCategory[]}
    params={new URLSearchParams("category=documents")} setParam={() => undefined} clear={() => undefined} link={link} />,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("li[class*=resultCard]").length).toBeGreaterThan(0);
    await expect(canvasElement.querySelectorAll("[class*=gradeLetter]").length).toBeGreaterThan(0);
  },
};

/** « Outils pour l'IA » as a home page: MCP servers and skills each in their own section, the comparison, trades, recent checks. */
export const AgentsHub: Story = {
  render: (_args, context) => <AgentsHubView lang={context.globals.lang} link={link} mcpCount={19} skillCount={63} mcpCards={<p>Cartes MCP du catalogue</p>}
    skills={(skillsIndex as unknown as ListSkill[]).filter((skill) => skill.recommended)} jobs={[{ id: "graphiste", title: { fr: "Graphiste", en: "Designer" }, status: "ready", count: 6 }, { id: "redacteur", title: { fr: "Rédacteur", en: "Writer" }, status: "soon", count: 0 }]}
    recentMcp={[{ slug: "notion-mcp", name: "Notion", date: "2026-11-16" }]} recentSkills={[{ slug: "docx", name: "Word", date: "2026-11-26" }]} search={() => ({ mcp: [], skills: [] })} />,
  play: async ({ canvasElement }) => {
    await expect(chapters(canvasElement)).toEqual(["head", "mcp", "skills", "compare", "jobs", "recent", "security", "guides"]);
  },
};

/** « Les skills, en clair »: what a skill is with a before and after, how to add one, where to start, by need, by tool. */
export const Entry: Story = {
  render: (_args, context) => <SkillsEntryView lang={context.globals.lang} howto={HOWTO} needs={NEEDS} kits={KITS} link={link} allHref="/fr/skills/all"
    publishers={[{ name: "Webflow", count: 22, id: "webflow" }, { name: "Stripe", count: 7 }, { name: "Figma", count: 11 }]} />,
  play: async ({ canvas, canvasElement, globals }) => {
    const fr = globals.lang !== "en";
    await expect(chapters(canvasElement)).toEqual(["head", "mcp", "plug", "kits", "start", "needs", "vendors", "annex"]);
    await expect(canvas.getByRole("heading", { level: 1, name: fr ? "Les skills, en clair" : "Skills, plainly" })).toBeVisible();
    await expect(canvas.getByText(fr ? "Sans" : "Without")).toBeVisible();
    await expect(canvas.getAllByText(fr ? "Bientôt" : "Coming soon").length).toBeGreaterThan(0);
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
