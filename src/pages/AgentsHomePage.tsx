import { cloneElement, useEffect, type ReactElement, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import { useToolSummaries } from "@/hooks/useSupabaseData";
import { useAgentAssistant } from "@/hooks/useAgentAssistant";
import { useCatalogStickyToolbar } from "@/hooks/useCatalogStickyToolbar";
import Breadcrumb from "@/components/Breadcrumb";
import CatalogToolbar from "@/components/catalog/CatalogToolbar";
import ToolMediaCard from "@/components/tool/ToolMediaCard";
import Page from "@/ds/Page/Page";
import Logo from "@/ds/Logo/Logo";
import Tabs from "@/ds/Tabs/Tabs";
import { CatalogSection, CatalogTitle } from "@/ds/Catalog/Catalog";
import { MediaCards } from "@/ds/MediaCard/MediaCard";
import { ToolRow, ToolRows } from "@/ds/ToolSheet/ToolSheet";
import Button, { TextButton } from "@/ds/Button/Button";
import PinToolButton from "@/components/PinToolButton";
import { ClientMark } from "@/ds/AgentSheet/AgentSheet";
import type { ClientId } from "@/lib/agentClients";
import { AgentCards, AgentMore, AgentStacks, AgentsFaq, AgentsTrust, SkillMark, type AgentCardData, type AiStack, type GuideLink } from "@/ds/SkillGuides/SkillGuides";
import { atoms } from "@/ds/atoms";
import { BarChart3, ClipboardCheck, Cloud, Eye, FileText, Globe, Laptop2, Lock, Megaphone, Palette, Pencil, Plug, Receipt, UserRound, Workflow } from "@/lib/icons";
import { applyAgentsSeo, cleanupSeo } from "@/lib/seo";
import { AGENTS_JSONLD_ID, agentsIndexSeo, agentsTrail } from "@/lib/agentsSeo";
import { agentsFaq } from "@/lib/agentsFaq";
import type { HubAssistant } from "@/lib/agentReport";
import { cardLine, say, serverName, skillTitle, type Lang, type McpCard, type SkillCard, type SkillSheet } from "@/lib/agents";
import catalog from "@/data/agents/catalog.json";
import guides from "@/data/agents/guides.json";
import mcpIndex from "@/data/agents/mcp_index.json";
import cardLines from "@/data/agents/card_lines.json";
import skillsIndex from "@/data/agents/skills_index.json";
import aiStacks from "@/data/agents/ai_stacks.json";

/*
 * « Outils pour l'IA » (/agents) on the hubs' template, like /tools (R4, 26/11/2026): the title alone, the filter chips and
 * the filters button, « À la une » in the catalogue's media cards, then sections with their count and « Tout voir », each a
 * list of compact rows. MCP servers and skills are never in one list: a task with both has two sub-lists. The end of the page
 * is the plan examples, the one-minute FAQ and the trust band. Every component is the catalogue's own.
 */
// The most useful for a freelance first, then the rest; not alphabetical, which is a directory's order.
const MCP_FIRST = ["notion-mcp", "google-drive-mcp", "stripe-mcp", "slack-mcp", "canva-mcp", "hubspot-mcp", "google-analytics-mcp", "airtable-mcp", "calendly-mcp", "figma-mcp"];
const rank = (slug: string) => { const i = MCP_FIRST.indexOf(slug); return i === -1 ? MCP_FIRST.length : i; };
const SERVERS = [...(mcpIndex as unknown as McpCard[])].sort((a, b) => rank(a.slug) - rank(b.slug));
const SKILLS = skillsIndex as unknown as SkillCard[];
type Task = { id: string; title: { fr: string; en: string }; skills: string[]; legacy: string[]; mcp: string[] };
const TASKS = (guides.categories as unknown as Task[]);
const ASSISTANT_LABELS: Record<HubAssistant, [string, string]> = { claude: ["Claude", "Claude"], chatgpt: ["ChatGPT", "ChatGPT"], gemini: ["Gemini", "Gemini"], copilot: ["Copilot", "Copilot"], other: ["Autre", "Other"] };
/** Rows a section shows before « Tout voir ». */
const SECTION_ROWS = 6;

const AgentsHomePage = () => {
  const { lang: rawLang, prefix, t } = useLang();
  const lang: Lang = rawLang === "en" ? "en" : "fr";
  const { tools } = useToolSummaries();
  const [assistant, setAssistant] = useAgentAssistant();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toolbarStuck, toolbarSentinelRef } = useCatalogStickyToolbar();
  const seo = agentsIndexSeo("all", lang, { servers: catalog.servers as never, skills: catalog.skills as unknown as SkillSheet[] });
  useEffect(() => {
    applyAgentsSeo(seo, AGENTS_JSONLD_ID, lang);
    return () => cleanupSeo([AGENTS_JSONLD_ID]);
  }, [seo.url, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const trail = agentsTrail(lang, "all").map((step) => ({ label: step.label, ...(step.path ? { href: `${prefix}${step.path}` } : {}) }));
  const link: GuideLink = (to, className, content) => <Link to={`${prefix}${to}`} className={className}>{content}</Link>;

  const toolOf = (slug: string) => tools.find((tool) => (tool.slug || tool.id) === slug);
  const toolName = (slug: string) => toolOf(slug)?.name ?? SERVERS.find((card) => card.host_tool === slug)?.publisher ?? slug;
  const assistantName = assistant === "other" ? null : ASSISTANT_LABELS[assistant][0];
  const word = (task: Task) => say(lang, task.title);

  const ids = ["all", "stacks", "mcp", "skills", ...TASKS.map((task) => task.id)];
  const filter = ids.includes(searchParams.get("rayon") ?? "") ? searchParams.get("rayon")! : "all";
  const setFilter = (id: string) => setSearchParams((params) => { const next = new URLSearchParams(params); if (id === "all") next.delete("rayon"); else next.set("rayon", id); return next; }, { replace: true, preventScrollReset: true });

  const serverRow = (card: McpCard) => {
    const tool = toolOf(card.host_tool);
    return (
      <ToolRow key={card.slug} logo={tool ? <Logo tool={tool} size={40} fallback={<Plug />} /> : <Plug />}
        name={serverName(card, toolName(card.host_tool), SERVERS.some((other) => other.host_tool === card.host_tool && other.slug !== card.slug), lang)}
        note={card.card ? say(lang, card.card) : cardLine(say(lang, card.summary))}
        noReveal renderMain={(className, content) => link(`/mcp/${card.slug}`, className, content)}
        action={<PinToolButton slug={card.host_tool} label={toolName(card.host_tool)} t={t} compact inline labelMode="icon" />} />
    );
  };
  const skillRow = (skill: SkillCard) => {
    return <ToolRow key={skill.slug} noReveal logo={<SkillMark icon={skillIcon(skill)} palette={skillPalette(skill)} />} name={skillTitle(skill, lang)}
      note={cardLine(say(lang, skill.summary))}
      renderMain={(className, content) => link(`/skills/${skill.slug}`, className, content)} />;
  };

  // « À la une »: a server, a skill, a server, each with its kind where the category badge sits.
  const lead = (slug: string) => SERVERS.find((card) => card.slug === slug);
  const featuredMcp = (slug: string): ReactNode => {
    const card = lead(slug);
    const tool = card && toolOf(card.host_tool);
    if (!card || !tool) return null;
    return <ToolMediaCard key={slug} priority noReveal lang={lang} tool={tool} dataTool={card.host_tool} category="MCP" reason={card.card ? say(lang, card.card) : cardLine(say(lang, card.summary))}
      renderLink={(className, content) => link(`/mcp/${card.slug}`, className, content)} />;
  };
  const skillIcon = (skill: SkillCard): ReactNode => ({ docx: <FileText />, xlsx: <BarChart3 />, pptx: <Megaphone />, "notion-skills": <ClipboardCheck /> } as Record<string, ReactNode>)[skill.slug]
    ?? ({ finance: <Receipt />, "nocode-web": <Globe />, "design-tools": <Palette />, automation: <Workflow />, analytics: <BarChart3 />, documents: <FileText />, organization: <ClipboardCheck /> } as Record<string, ReactNode>)[skill.category ?? ""] ?? <FileText />;
  const skillPalette = (skill: SkillCard) => (["sky", "mint", "butter", "coral"] as const)[skill.slug.length % 4];
  // The cards: who publishes it, what it is in up to three lines, then short facts from our own sheets (a missing one is left out).
  const mcpCard = (card: McpCard): AgentCardData => {
    const tool = toolOf(card.host_tool);
    const auth = (card.auth ?? []).filter((a) => a !== "none");
    // One short word per fact: OAuth, API key or none (a server offering both shows OAuth, its first way).
    const authLabel = card.auth === undefined ? undefined : auth.length === 0 ? t("Aucune", "None") as string : auth[0] === "oauth" ? "OAuth" : t("Clé API", "API key") as string;
    const foot = [
      card.transport === "remote" ? { icon: <Cloud />, label: t("En ligne", "Online") as string } : card.transport === "local" ? { icon: <Laptop2 />, label: t("Sur ordinateur", "On computer") as string } : undefined,
      authLabel ? { icon: auth.length > 0 && auth[0] === "key" ? <Lock /> : <UserRound />, label: authLabel } : undefined,
      card.access === "read" ? { icon: <Eye />, label: t("Lecture", "Read") as string } : card.access === "read_write" ? { icon: <Pencil />, label: t("Lecture et écriture", "Read and write") as string } : undefined,
    ].filter((fact): fact is { icon: JSX.Element; label: string } => !!fact);
    return { key: card.slug, mark: tool ? <Logo tool={tool} size={40} fallback={<Plug />} /> : <Plug />, name: serverName(card, toolName(card.host_tool), SERVERS.some((other) => other.host_tool === card.host_tool && other.slug !== card.slug), lang),
      to: `/mcp/${card.slug}`, by: t(`Par ${card.publisher} · Officiel`, `By ${card.publisher} · Official`) as string,
      text: [card.card ? say(lang, card.card) : "", say(lang, card.summary)].filter(Boolean).join(" "), foot,
      action: <PinToolButton slug={card.host_tool} label={toolName(card.host_tool)} t={t} compact inline labelMode="icon" /> };
  };
  const CATEGORY_LABEL: Record<string, [string, string]> = { documents: ["Documents", "Documents"], finance: ["Paiements", "Payments"], "nocode-web": ["Sites web", "Websites"], "design-tools": ["Design", "Design"], automation: ["Automatisation", "Automation"], analytics: ["Données", "Data"], organization: ["Rédaction", "Writing"] };
  const skillCardData = (skill: SkillCard): AgentCardData => {
    const label = CATEGORY_LABEL[skill.category ?? ""]?.[lang === "en" ? 1 : 0];
    const agents = skill.agents.map((a) => a.toLowerCase());
    const works = agents.includes("any") ? t("Tout assistant", "Any assistant") as string : agents.some((a) => a.startsWith("claude")) ? "Claude" : undefined;
    return { key: skill.slug, mark: <SkillMark square icon={skillIcon(skill)} palette={skillPalette(skill)} />, name: skillTitle(skill, lang), to: `/skills/${skill.slug}`,
      by: t(`Par ${skill.publisher} · Officiel`, `By ${skill.publisher} · Official`) as string,
      text: skill.tagline ? say(lang, skill.tagline) : say(lang, skill.summary),
      foot: [{ label: label ? `Skill · ${label}` : "Skill" }, ...(works ? [{ label: works }] : [])], ...(skill.grade ? { grade: skill.grade } : {}) };
  };
  // The refined cards: one concrete sentence per server or skill, written from our sheets; the facts on one small line.
  const lineOf = (kind: "mcp" | "skills", slug: string) => (cardLines as unknown as Record<string, Record<string, { fr: string; en: string }>>)[kind][slug]?.[lang === "en" ? "en" : "fr"];
  const refinedMcp = (card: McpCard): AgentCardData => {
    const base = mcpCard(card);
    const auth = (card.auth ?? []).filter((a) => a !== "none");
    return { ...base, text: lineOf("mcp", card.slug) ?? base.text, refined: { publisher: card.publisher, showPublisher: !card.name.toLowerCase().includes(card.publisher.toLowerCase()) && !toolName(card.host_tool).toLowerCase().includes(card.publisher.toLowerCase()), facts: [
      ...(card.transport === "remote" ? [{ icon: <Cloud size={14} strokeWidth={1.5} />, label: t("En ligne", "Online") as string }] : card.transport === "local" ? [{ icon: <Laptop2 size={14} strokeWidth={1.5} />, label: t("Sur ordinateur", "On computer") as string }] : []),
      ...(card.auth === undefined ? [] : [{ icon: <Lock size={14} strokeWidth={1.5} />, label: auth.length === 0 ? t("Aucune", "None") as string : auth[0] === "oauth" ? "OAuth" : t("Clé API", "API key") as string }]),
      ...(!card.access_checked ? [] : card.access === "read" ? [{ dot: "read" as const, label: t("Lecture seule", "Read only") as string }] : card.access === "read_write" ? [{ dot: "write" as const, label: t("Peut modifier", "Can change things") as string }] : []),
    ] } };
  };
  const refinedSkill = (skill: SkillCard): AgentCardData => {
    const base = skillCardData(skill);
    const agents = skill.agents.map((a) => a.toLowerCase());
    const marks: ClientId[] = agents.includes("any") ? ["claude", "chatgpt", "gemini"] : agents.some((a) => a.startsWith("claude")) ? ["claude"] : [];
    const label = CATEGORY_LABEL[skill.category ?? ""]?.[lang === "en" ? 1 : 0];
    return { ...base, text: lineOf("skills", skill.slug) ?? base.text, refined: { publisher: skill.publisher, showPublisher: !skillTitle(skill, lang).toLowerCase().includes(skill.publisher.toLowerCase()), facts: label ? [{ icon: cloneElement(skillIcon(skill) as ReactElement, { size: 14, strokeWidth: 1.5 }), label }] : [], marks } };
  };
  // On the home page eight skills: the ones with a full sheet, then those a non-developer can use.
  const HOME_SKILLS = ["docx", "pptx", "xlsx", "notion-skills", "stripe-best-practices", "webflow-safe-publish"];
  const homeSkills = HOME_SKILLS.map((slug) => SKILLS.find((skill) => skill.slug === slug)).filter((skill): skill is SkillCard => !!skill);
  const word0 = SKILLS.find((skill) => skill.slug === "docx");
  const wordTool = word0 && toolOf(word0.host_tool);
  const featuredSkill = word0 && wordTool ? <ToolMediaCard key="docx" priority noAdd noReveal lang={lang} tool={{ ...wordTool, name: skillTitle(word0, lang) }} dataTool={word0.host_tool} category="Skill"
    reason={t("Un vrai fichier Word, pas du texte à mettre en page.", "A real Word file, not text to lay out.") as string}
    renderLink={(className, content) => link("/skills/docx", className, content)} /> : null;
  const featured = [featuredMcp("notion-mcp"), featuredSkill, featuredMcp("stripe-mcp")].filter(Boolean);

  // « Stacks IA »: each element is a skill or a server of ours, its mark the tool's logo (a pictogram for a skill).
  const stacks: AiStack[] = (aiStacks.stacks as unknown as { id: string; need: AiStack["need"]; setup?: AiStack["setup"]; cost?: AiStack["cost"]; pitfall: AiStack["pitfall"]; items: { type: "mcp" | "skill"; slug: string }[] }[]).map((stack) => ({
    id: stack.id, need: stack.need, ...(stack.setup ? { setup: stack.setup } : {}), ...(stack.cost ? { cost: stack.cost } : {}), pitfall: stack.pitfall,
    items: stack.items.map((item) => {
      if (item.type === "mcp") {
        const card = SERVERS.find((c) => c.slug === item.slug);
        const tool = card && toolOf(card.host_tool);
        return { type: "mcp" as const, name: card ? toolName(card.host_tool) : item.slug, to: `/mcp/${item.slug}`, mark: tool ? <Logo tool={tool} size={40} fallback={<Plug />} /> : <Plug /> };
      }
      const skill = SKILLS.find((s) => s.slug === item.slug);
      return { type: "skill" as const, name: skill ? skillTitle(skill, lang) : item.slug, to: `/skills/${item.slug}`, mark: <SkillMark square icon={skill ? skillIcon(skill) : <FileText />} palette={skill ? skillPalette(skill) : "sky"} /> };
    }),
  }));
  // A skill belongs to a task by name, or by its old category only when it is one of ours for freelancers (a full sheet).
  const inTask = (task: Task, skill: SkillCard) => task.skills.includes(skill.slug) || (!!skill.recommended && skill.category !== null && task.legacy.includes(skill.category));
  const taskSections = TASKS.map((task) => ({ task, mcp: task.mcp.map((slug) => SERVERS.find((card) => card.slug === slug)).filter((card): card is McpCard => !!card), skills: SKILLS.filter((skill) => inTask(task, skill)) }))
    .filter((entry) => entry.mcp.length + entry.skills.length > 0);
  // The tasks live behind their chips only: the home page is the stacks, the servers and the skills.
  const checkedOn = [...SERVERS.map((card) => card.verified_on), ...SKILLS.map((skill) => skill.checked_on ?? "")].sort().at(-1) ?? "";
  const all = filter === "all";
  const seeAll = (id: string) => <TextButton onClick={() => setFilter(id)}>{t("Tout voir", "See all")}</TextButton>;
  const assistantLabel = t("Filtres", "Filters") as string;

  return (
    <div className="tt-catalog-page" data-catalog="" data-agents-hub="all">
      <Page>
        <Breadcrumb includeSchema={false} items={trail} />
        <CatalogTitle sentinelRef={toolbarSentinelRef} title={t("Outils pour l'IA", "Tools for AI") as string} />
        <CatalogToolbar
          stuck={false}
          navLabel={t("Filtrer", "Filter") as string}
          pills={[{ id: "all", label: t("Tout", "All") as string, active: all, onClick: () => setFilter("all") },
            { id: "stacks", label: t("Stacks IA", "AI stacks") as string, active: filter === "stacks", onClick: () => setFilter("stacks") },
            { id: "mcp", label: t("Serveurs MCP", "MCP servers") as string, active: filter === "mcp", onClick: () => setFilter("mcp") },
            { id: "skills", label: "Skills", active: filter === "skills", onClick: () => setFilter("skills") },
            ...taskSections.map(({ task }) => ({ id: task.id, label: word(task), active: filter === task.id, onClick: () => setFilter(task.id) }))]}
          panelTitle={t("Votre assistant", "Your assistant") as string}
          moreLabel={assistantLabel}
          closeLabel={t("Fermer", "Close") as string}
          panel={<Tabs label={t("Quel assistant utilisez-vous ?", "Which assistant do you use?") as string} value={assistant} onChange={(value) => setAssistant(value)}
            tabs={(["claude", "chatgpt", "gemini"] as const).map((value) => ({ value, label: ASSISTANT_LABELS[value][lang === "en" ? 1 : 0], icon: <ClientMark client={value} size={20} /> }))}
            more={{ label: t("Autre", "Other") as string, icon: <ClientMark client="any" size={20} />, menuLabel: t("Autre assistant", "Another assistant") as string, closeLabel: t("Fermer", "Close") as string,
              options: [{ value: "copilot" as const, label: "Copilot", icon: <ClientMark client="copilot" size={20} /> },
                { value: "other" as const, label: t("Un autre assistant", "Another assistant") as string, icon: <ClientMark client="any" size={20} /> }] }} />} />

        {all && featured.length > 0 && (
          <CatalogSection id="agents-featured-title" title={t("À la une", "Featured")}>
            <MediaCards label={t("À la une", "Featured") as string}>{featured}</MediaCards>
          </CatalogSection>
        )}

        {(all || filter === "stacks") && (
          <CatalogSection id="agents-stacks-title" title={t("Stacks IA", "AI stacks")} count={stacks.length} action={all ? seeAll("stacks") : undefined}>
            <AgentStacks lang={lang} stacks={stacks} link={link} />
          </CatalogSection>
        )}

        {(all || filter === "mcp") && (
          <CatalogSection id="agents-mcp-title" title={t("Serveurs MCP", "MCP servers")} count={SERVERS.length} action={all ? seeAll("mcp") : undefined}
            lead={t("Votre IA lit vos pages Notion ou vos paiements Stripe, avec les droits que vous lui donnez.", "Your AI reads your Notion pages or your Stripe payments, with the rights you give it.")}>
            <AgentCards lang={lang} cards={(all ? SERVERS.slice(0, 6) : SERVERS).map(refinedMcp)} link={link} variant="refined" />
            {all && <AgentMore><Button variant="secondary" onClick={() => setFilter("mcp")}>{t("Voir plus de serveurs MCP →", "See more MCP servers →")}</Button></AgentMore>}
          </CatalogSection>
        )}

        {(all || filter === "skills") && (
          <CatalogSection id="agents-skills-title" title="Skills" count={SKILLS.length} action={all ? seeAll("skills") : undefined}
            lead={t("Un skill apprend à votre IA une façon de faire : un document, un paiement, une mise en ligne.", "A skill teaches your AI a way of doing things: a document, a payment, a release.")}>
            <AgentCards lang={lang} cards={(all ? homeSkills : [...SKILLS].sort((a, b) => Number(!!b.recommended) - Number(!!a.recommended))).map(refinedSkill)} link={link} variant="refined" />
            {all && <AgentMore><Button variant="secondary" onClick={() => setFilter("skills")}>{t("Voir plus de skills →", "See more skills →")}</Button></AgentMore>}
          </CatalogSection>
        )}

        {(all ? [] : taskSections.filter(({ task }) => filter === task.id)).map(({ task, mcp, skills }) => (
          <CatalogSection key={task.id} id={`agents-task-${task.id}`} title={word(task)} count={mcp.length + skills.length} action={all ? seeAll(task.id) : undefined}>
            {mcp.length > 0 && <>{skills.length > 0 && <h3 className={atoms.eyebrow}>{t("Serveurs MCP", "MCP servers")}</h3>}<ToolRows>{mcp.map(serverRow)}</ToolRows></>}
            {skills.length > 0 && <>{mcp.length > 0 && <h3 className={atoms.eyebrow}>Skills</h3>}<ToolRows>{skills.map(skillRow)}</ToolRows></>}
          </CatalogSection>
        ))}

        {all && (
          <>
            <CatalogSection id="agents-faq-title" title={t("Comprendre en 1 minute", "Understand in 1 minute")}>
              <AgentsFaq items={agentsFaq(lang)} link={link} />
            </CatalogSection>
            <AgentsTrust lang={lang} link={link} checkedOn={checkedOn} />
          </>
        )}
      </Page>
    </div>
  );
};

export default AgentsHomePage;
