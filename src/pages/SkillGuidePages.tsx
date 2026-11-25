import { useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import Breadcrumb from "@/components/Breadcrumb";
import Page from "@/ds/Page/Page";
import NotFound from "@/pages/NotFound";
import { AgentsHubView, SkillKitView, SkillNeedView, SkillVendorView, SkillsEntryView, SkillsHubView, SkillsListView, type HubCategory, type ListCategory, type ListSkill, type GuideKit, type GuideLink, type GuideNeed, type GuideVendor, type HowToTable } from "@/ds/SkillGuides/SkillGuides";
import { applyAgentsSeo, cleanupSeo } from "@/lib/seo";
import { AGENTS_JSONLD_ID, AGENT_SHEET_JSONLD_ID, agentsIndexSeo, agentsTrail, skillGuideSeo, skillStartSeo, type AgentsSeo } from "@/lib/agentsSeo";
import { cardLine, say, type Lang, type McpCard, type SkillSheet } from "@/lib/agents";
import catalog from "@/data/agents/catalog.json";
import guides from "@/data/agents/guides.json";
import kitsData from "@/data/agents/kits.json";
import skillsIndex from "@/data/agents/skills_index.json";
import mcpIndex from "@/data/agents/mcp_index.json";
import { useToolSummaries } from "@/hooks/useSupabaseData";
import ToolMediaCard from "@/components/tool/ToolMediaCard";
import { MediaCards } from "@/ds/MediaCard/MediaCard";

/*
 * The skills section's guides (R4, 26/11/2026): the entry page « Les skills, en clair » (/skills), a need
 * (/skills/needs/:id) and a vendor's guide (/skills/vendors/:id). The sheets /skills/:slug stay as the links' targets.
 */
const SKILLS = catalog.skills as unknown as SkillSheet[];
const NEEDS = guides.needs as unknown as GuideNeed[];
const VENDORS = guides.vendors as unknown as GuideVendor[];
const CATEGORIES = guides.categories as unknown as (ListCategory & { lead: HubCategory["lead"] })[];
const INDEX = skillsIndex as unknown as ListSkill[];
const KITS = kitsData.kits as unknown as GuideKit[];
const HOWTO = guides.howto as unknown as HowToTable;

function useGuideSeo(seo: AgentsSeo | undefined, id: string, lang: Lang) {
  useEffect(() => {
    if (!seo) return;
    applyAgentsSeo(seo, id, lang);
    return () => cleanupSeo([id]);
  }, [seo?.url, lang]); // eslint-disable-line react-hooks/exhaustive-deps
}

function useGuide() {
  const { lang: rawLang, prefix, t } = useLang();
  const lang: Lang = rawLang === "en" ? "en" : "fr";
  const link: GuideLink = (to, className, content) => <Link to={`${prefix}${to}`} className={className}>{content}</Link>;
  const trail = (steps: { label: string; path?: string }[]) => steps.map((step) => ({ label: step.label, ...(step.path ? { href: `${prefix}${step.path}` } : {}) }));
  return { lang, prefix, t, link, trail };
}

const MCP_ORDER = ["notion-mcp", "stripe-mcp", "slack-mcp", "canva-mcp", "hubspot-mcp", "google-analytics-mcp"];

/** « Outils pour l'IA » (/agents): MCP servers and skills, each in its own section, never in one grid. */
export const AgentsHubPage = () => {
  const { lang, prefix, link, trail } = useGuide();
  const { tools } = useToolSummaries();
  const seo = agentsIndexSeo("all", lang, { servers: catalog.servers as never, skills: SKILLS });
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const cards = (mcpIndex as unknown as McpCard[]);
  const card = (slug: string) => cards.find((c) => c.slug === slug);
  const toolOf = (slug: string) => tools.find((tool) => (tool.slug || tool.id) === slug);
  const mcpCards = <MediaCards label={lang === "en" ? "MCP servers" : "Serveurs MCP"}>
    {MCP_ORDER.map((slug) => card(slug)).filter((c): c is McpCard => !!c).map((c) => {
      const tool = toolOf(c.host_tool);
      return tool ? <ToolMediaCard key={c.slug} lang={lang} tool={tool} dataTool={c.host_tool} reason={c.card ? say(lang, c.card) : cardLine(say(lang, c.summary))}
        renderLink={(className, content) => <Link to={`${prefix}/mcp/${c.slug}`} className={className}>{content}</Link>} /> : null;
    })}
  </MediaCards>;
  const order = ["docx", "pptx", "xlsx", "notion-skills", "stripe-best-practices", "webflow-safe-publish"];
  const skills = order.map((slug) => INDEX.find((skill) => skill.slug === slug)).filter((skill): skill is ListSkill => !!skill);
  const jobs = KITS.map((kit) => ({ id: kit.id, title: kit.title, status: kit.status, count: kit.status === "ready" ? 1 + kit.next.length + ((kit as unknown as { mcp?: string[] }).mcp?.length ?? 0) : 0 }));
  const recentMcp = [...cards].sort((a, b) => b.verified_on.localeCompare(a.verified_on)).slice(0, 5).map((c) => ({ slug: c.slug, name: c.name, date: c.verified_on }));
  const recentSkills = [...INDEX].sort((a, b) => (b.checked_on ?? "").localeCompare(a.checked_on ?? "")).slice(0, 5).map((s) => ({ slug: s.slug, name: s.display_name ? say(lang, s.display_name) : s.name, date: s.checked_on ?? "" }));
  const search = (q: string) => {
    const words = q.toLowerCase().split(/\s+/);
    const hit = (text: string) => words.every((w) => text.toLowerCase().includes(w));
    return {
      mcp: cards.filter((c) => hit(`${c.name} ${c.publisher} ${say(lang, c.summary)}`)).map((c) => ({ slug: c.slug, name: c.name })),
      skills: INDEX.filter((s) => hit(`${s.display_name ? say(lang, s.display_name) : s.name} ${say(lang, s.summary)} ${s.publisher}`)).slice(0, 8).map((s) => ({ slug: s.slug, name: s.display_name ? say(lang, s.display_name) : s.name })),
    };
  };
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(agentsTrail(lang, "all"))} />
      <AgentsHubView lang={lang} link={link} mcpCount={cards.length} skillCount={INDEX.length} mcpCards={mcpCards} skills={skills} jobs={jobs} recentMcp={recentMcp} recentSkills={recentSkills} search={search} />
    </Page>
  );
};

/** The hub (/skills), on the directories' home. */
export const SkillsHubPage = () => {
  const { lang, link, trail, prefix } = useGuide();
  const navigate = useNavigate();
  const seo = agentsIndexSeo("skills", lang, { servers: catalog.servers as never, skills: SKILLS });
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const inCategory = (cat: ListCategory, skill: ListSkill) => cat.skills.includes(skill.slug) || (skill.category !== null && cat.legacy.includes(skill.category));
  const categories: HubCategory[] = CATEGORIES.map((cat) => ({ id: cat.id, title: cat.title, lead: cat.lead, count: INDEX.filter((skill) => inCategory(cat, skill)).length }));
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(agentsTrail(lang, "skills"))} />
      <SkillsHubView lang={lang} total={INDEX.length} recommended={INDEX.filter((skill) => skill.recommended)}
        categories={categories} link={link} onSearch={(q) => navigate(`${prefix}/skills/all${q ? `?q=${encodeURIComponent(q)}` : ""}`)}
        command="npx skills add anthropics/skills --skill docx -a claude-code" shareHref={`/contact?subject=${encodeURIComponent("Proposer un skill")}`} />
    </Page>
  );
};

/** The list (/skills/all), on the directories' category page; the filters live in the address. */
export const SkillsListPage = () => {
  const { lang, link, trail } = useGuide();
  const [params, setParams] = useSearchParams();
  const seo = agentsIndexSeo("skills-all", lang, { servers: catalog.servers as never, skills: SKILLS });
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const setParam = (key: string, value: string) => setParams((prev) => { const next = new URLSearchParams(prev); if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <SkillsListView lang={lang} skills={INDEX} categories={CATEGORIES} params={params} setParam={setParam} clear={() => setParams({}, { replace: true })} link={link} />
    </Page>
  );
};

/** « Les skills, en clair » (/skills/start): what a skill is, how to add one, where to start. */
export const SkillsEntryPage = () => {
  const { lang, link, trail } = useGuide();
  const seo = skillStartSeo(lang);
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const counts = new Map<string, number>();
  for (const skill of SKILLS) counts.set(skill.publisher, (counts.get(skill.publisher) ?? 0) + 1);
  const guided = new Map(VENDORS.map((vendor) => [vendor.publisher, vendor.id]));
  // Vendors' skills only: the generalist ones are « by need ». Biggest first.
  const publishers = [...counts].filter(([name]) => name !== "Anthropic").sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count, ...(guided.has(name) ? { id: guided.get(name) } : {}) }));
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <SkillsEntryView lang={lang} howto={HOWTO} needs={NEEDS} kits={KITS} publishers={publishers} link={link} allHref="/skills/all" />
    </Page>
  );
};

export const SkillNeedPage = () => {
  const { id = "" } = useParams();
  const { lang, prefix, t, link, trail } = useGuide();
  const need = NEEDS.find((n) => n.id === id && n.status === "ready");
  const seo = need ? skillGuideSeo("need", need, lang) : undefined;
  useGuideSeo(seo, AGENT_SHEET_JSONLD_ID, lang);
  if (!need || !seo) return <NotFound />;
  const skills = need.skills.map((slug) => SKILLS.find((skill) => skill.slug === slug)).filter((skill): skill is SkillSheet => !!skill);
  const reportHref = `${prefix}/contact?subject=${encodeURIComponent(t(`Correction de page : ${need.title.fr} (${seo.url})`, `Page correction: ${need.title.en} (${seo.url})`) as string)}`;
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <SkillNeedView lang={lang} need={need} skills={skills} link={link} reportHref={reportHref} />
    </Page>
  );
};

export const SkillKitPage = () => {
  const { id = "" } = useParams();
  const { lang, prefix, t, link, trail } = useGuide();
  const { tools } = useToolSummaries();
  const kit = KITS.find((k) => k.id === id && k.status === "ready");
  const seo = kit ? skillGuideSeo("kit", kit, lang) : undefined;
  useGuideSeo(seo, AGENT_SHEET_JSONLD_ID, lang);
  const first = kit ? SKILLS.find((skill) => skill.slug === kit.first) : undefined;
  if (!kit || !seo || !first?.advice) return <NotFound />;
  const next = kit.next.map((slug) => SKILLS.find((skill) => skill.slug === slug)).filter((skill): skill is SkillSheet => !!skill);
  const mcpCards = (mcpIndex as unknown as McpCard[]);
  const mcpBlock = kit.mcp?.length ? <MediaCards label={lang === "en" ? "MCP servers" : "Serveurs MCP"}>
    {kit.mcp.map((slug) => mcpCards.find((c) => c.slug === slug)).filter((c): c is McpCard => !!c).map((c) => {
      const tool = tools.find((x) => (x.slug || x.id) === c.host_tool);
      return tool ? <ToolMediaCard key={c.slug} lang={lang} tool={tool} dataTool={c.host_tool} reason={c.card ? say(lang, c.card) : cardLine(say(lang, c.summary))}
        renderLink={(className, content) => <Link to={`${prefix}/mcp/${c.slug}`} className={className}>{content}</Link>} /> : null;
    })}
  </MediaCards> : undefined;
  const reportHref = `${prefix}/contact?subject=${encodeURIComponent(t(`Correction de page : ${kit.title.fr} (${seo.url})`, `Page correction: ${kit.title.en} (${seo.url})`) as string)}`;
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <SkillKitView lang={lang} kit={kit} first={first} next={next} link={link} reportHref={reportHref} mcpBlock={mcpBlock} />
    </Page>
  );
};

export const SkillVendorPage = () => {
  const { id = "" } = useParams();
  const { lang, link, trail } = useGuide();
  const vendor = VENDORS.find((v) => v.id === id);
  const seo = vendor ? skillGuideSeo("vendor", vendor, lang) : undefined;
  useGuideSeo(seo, AGENT_SHEET_JSONLD_ID, lang);
  if (!vendor || !seo) return <NotFound />;
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <SkillVendorView lang={lang} vendor={vendor} skills={SKILLS.filter((skill) => skill.publisher === vendor.publisher)} link={link} />
    </Page>
  );
};


