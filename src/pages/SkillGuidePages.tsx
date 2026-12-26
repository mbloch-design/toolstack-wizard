import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import Breadcrumb from "@/components/Breadcrumb";
import Page from "@/ds/Page/Page";
import NotFound from "@/pages/NotFound";
import { AgentCards, McpListView, type McpListRow, SkillKitView, SkillNeedView, SkillVendorView, AiToolsGuideView, ConnectView, SkillsHubView, SkillsListView, type HubCategory, type ListCategory, type ListSkill, type GuideKit, type GuideLink, type GuideNeed, type GuideVendor, type HowToTable } from "@/ds/SkillGuides/SkillGuides";
import { applyAgentsSeo, cleanupSeo } from "@/lib/seo";
import { AGENTS_JSONLD_ID, AGENT_SHEET_JSONLD_ID, agentsIndexSeo, agentsTrail, skillGuideSeo, aiToolsGuideSeo, connectSeo, type AgentsSeo } from "@/lib/agentsSeo";
import { cardLine, say, shownSkills, type Lang, type McpCard, type SkillCard, type SkillSheet } from "@/lib/agents";
import catalog from "@/data/agents/catalog.json";
import guides from "@/data/agents/guides.json";
import kitsData from "@/data/agents/kits.json";
import skillsIndex from "@/data/agents/skills_index.json";
import mcpIndex from "@/data/agents/mcp_index.json";
import { useToolSummaries } from "@/hooks/useSupabaseData";
import ToolMediaCard from "@/components/tool/ToolMediaCard";
import { MediaCards } from "@/ds/MediaCard/MediaCard";
import { refinedMcpCard, refinedSkillCard } from "@/pages/agentCardParts";
import { agentShelves } from "@/lib/agentShelves";
import { norm } from "@/lib/skillSearch";
import Logo from "@/ds/Logo/Logo";
import { Plug } from "@/lib/icons";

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
  const link: GuideLink = (to, className, content, attrs) => <Link to={`${prefix}${to}`} className={className} {...attrs}>{content}</Link>;
  const trail = (steps: { label: string; path?: string }[]) => steps.map((step) => ({ label: step.label, ...(step.path ? { href: `${prefix}${step.path}` } : {}) }));
  return { lang, prefix, t, link, trail };
}

/** The hub (/skills), on the directories' home. */
export const SkillsHubPage = () => {
  const { lang, link, trail, prefix } = useGuide();
  const navigate = useNavigate();
  const seo = agentsIndexSeo("skills", lang, { servers: catalog.servers as never, skills: SKILLS });
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const inCategory = (cat: ListCategory, skill: ListSkill) => cat.skills.includes(skill.slug) || (skill.category !== null && cat.legacy.includes(skill.category));
  // Every category, with all its skills: the link turns the developers filter on when some of them sit behind it, so the list shows the same number.
  const categories: HubCategory[] = CATEGORIES.map((cat) => {
    const all = INDEX.filter((skill) => inCategory(cat, skill));
    return { id: cat.id, title: cat.title, lead: cat.lead, count: all.length, dev: all.some((skill) => skill.listed === false) };
  }).filter((cat) => cat.count > 0);
  // « Recommandés pour commencer »: the analysed skills for everyone, the documents first, at most six.
  const recommended = shownSkills(INDEX).slice(0, 6);
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(agentsTrail(lang, "skills"))} />
      <SkillsHubView lang={lang}
        categories={categories} link={link} onSearch={(q) => navigate(`${prefix}/skills/all${q ? `?q=${encodeURIComponent(q)}` : ""}`)}
        command="npx skills add anthropics/skills --skill docx -a claude-code" shareHref={`/contact?subject=${encodeURIComponent("Proposer un skill")}`}
        recommended={recommended.length ? <AgentCards lang={lang} variant="refined" link={link} cards={recommended.map((skill) => refinedSkillCard(skill as unknown as SkillCard, lang))} /> : undefined} />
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
      <SkillsListView lang={lang} skills={INDEX} categories={CATEGORIES} params={params} setParam={setParam} clear={() => setParams({}, { replace: true })} link={link} cardOf={(skill) => refinedSkillCard(skill as unknown as SkillCard, lang)} />
    </Page>
  );
};

/** « Les outils IA, en clair » (/agents/start): the beginner's guide to the words around AI assistants. */
export const AiToolsGuidePage = () => {
  const { lang, prefix, t, link, trail } = useGuide();
  const seo = aiToolsGuideSeo(lang);
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const reportHref = `${prefix}/contact?subject=${encodeURIComponent(t(`Correction de page : Les outils IA, en clair (${seo.url})`, `Page correction: AI tools, plainly (${seo.url})`) as string)}`;
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <AiToolsGuideView lang={lang} link={link} reportHref={reportHref} />
    </Page>
  );
};

/** « ToolTrim dans ton assistant » (/agents/connect): how to plug our own MCP server in. */
export const ConnectPage = () => {
  const { lang, prefix, t, trail } = useGuide();
  const seo = connectSeo(lang);
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const reportHref = `${prefix}/contact?subject=${encodeURIComponent(t(`Correction de page : ToolTrim dans ton assistant (${seo.url})`, `Page correction: ToolTrim in your assistant (${seo.url})`) as string)}`;
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <ConnectView lang={lang} reportHref={reportHref} />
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
  // The kits by trade are stacks, not skills: reachable, out of the navigation, not indexed until they join the Stacks.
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
      <Helmet><meta name="robots" content="noindex, follow" /></Helmet>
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



/** The list of the MCP servers (/mcp/all), the skills' list's sibling; the filters live in the address. */
export const McpListPage = () => {
  const { lang, link, trail, prefix } = useGuide();
  const [params, setParams] = useSearchParams();
  const { tools } = useToolSummaries();
  const seo = agentsIndexSeo("mcp-all", lang, { servers: catalog.servers as never, skills: SKILLS });
  useGuideSeo(seo, AGENTS_JSONLD_ID, lang);
  const setParam = (key: string, value: string) => setParams((prev) => { const next = new URLSearchParams(prev); if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  const servers = mcpIndex as unknown as McpCard[];
  const toolOf = (slug: string) => tools.find((tool) => (tool.slug || tool.id) === slug);
  const toolName = (slug: string) => toolOf(slug)?.name ?? servers.find((card) => card.host_tool === slug)?.publisher ?? slug;
  const shelves = agentShelves(servers, lang);
  const rows: McpListRow[] = servers.map((card) => {
    const tool = toolOf(card.host_tool);
    const sibling = servers.some((other) => other.host_tool === card.host_tool && other.slug !== card.slug);
    return {
      slug: card.slug,
      card: refinedMcpCard(card, lang, { mark: tool ? <Logo tool={tool} size={40} fallback={<Plug />} /> : <Plug />, toolName: toolName(card.host_tool), sibling }),
      server: card as unknown as McpListRow["server"], toolName: toolName(card.host_tool),
      shelf: shelves.find((shelf) => shelf.cards.some((c) => c.slug === card.slug))?.id ?? "",
      connection: card.transport === "local" ? "technical" : "online", access: card.access === "read" ? "read" : "write",
      // How you sign in, as the vendor documents it; a server with no documented way matches neither choice.
      signIn: [...((card.auth ?? []).includes("oauth") ? ["account" as const] : []), ...((card.auth ?? []).includes("key") ? ["key" as const] : [])],
      assistants: (["claude", "chatgpt", "gemini", "copilot"] as const).filter((a) => (card.setup ?? []).some((w) => w.assistant === a)),
    };
  });
  // A tool of the catalogue that the search names and that has no official server listed: the empty state says so.
  const q = norm(params.get("q") ?? "");
  const named = q.length >= 3 ? tools.find((tool) => { const name = norm(tool.name); return (name === q || name.startsWith(q)) && !servers.some((card) => card.host_tool === (tool.slug || tool.id)); }) : undefined;
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail(seo.trail)} />
      <McpListView lang={lang} rows={rows} shelves={shelves.map((shelf) => ({ id: shelf.id, title: shelf.short }))} params={params} setParam={setParam} clear={() => setParams({}, { replace: true })} link={link}
        missing={named ? { name: named.name, href: `/tool/${named.slug || named.id}` } : null} />
    </Page>
  );
};
