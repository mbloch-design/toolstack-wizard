import { useEffect, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import { useToolSummaries } from "@/hooks/useSupabaseData";
import Breadcrumb from "@/components/Breadcrumb";
import Page from "@/ds/Page/Page";
import Logo from "@/ds/Logo/Logo";
import { LinkedToolCard, McpSheetView, SkillSheetView } from "@/ds/AgentSheet/AgentSheet";
import MediaCard, { MediaCards } from "@/ds/MediaCard/MediaCard";
import { toolTagline } from "@/data/toolTaglines";
import ToolMediaCard from "@/components/tool/ToolMediaCard";
import { AgentRowNote } from "@/ds/AgentHub/AgentHub";
import { CatalogSection } from "@/ds/Catalog/Catalog";
import { ToolRow, ToolRows } from "@/ds/ToolSheet/ToolSheet";
import { Plug } from "@/lib/icons";
import { AgentCards, MoreSheets } from "@/ds/SkillGuides/SkillGuides";
import { refinedMcpCard, refinedSkillCard } from "@/pages/agentCardParts";
import skillsIndex from "@/data/agents/skills_index.json";
import mcpIndex from "@/data/agents/mcp_index.json";
import { applyAgentsSeo, cleanupSeo, SEO_BASE } from "@/lib/seo";
import { AGENT_SHEET_JSONLD_ID, serverSeo, skillSeo } from "@/lib/agentsSeo";
import { atoms } from "@/ds/atoms";
import { LinkArrow, linkClass } from "@/ds/Button/Button";
import catalog from "@/data/agents/catalog.json";
import guides from "@/data/agents/guides.json";
import comparisons from "@/data/agents/comparisons.json";
import { serversNearServer, serversNearSkill, skillsNearServer, skillsNearSkill } from "@/lib/agentRelated";
import { cardLine, skillTitle, cardSentence, clientName, forEveryone, say, serverName, skillFoot, type Lang, type McpCard, type McpSheet, type SkillCard, type SkillSheet } from "@/lib/agents";
import NotFound from "@/pages/NotFound";
import { useAgentAssistant } from "@/hooks/useAgentAssistant";
import { serverFoot } from "@/lib/agentReport";
import { trackEvent } from "@/lib/analytics";
import ItemReviewsSection from "@/components/reviews/ItemReviewsSection";

/*
 * A sheet of the agents section: /mcp/:slug (an official MCP server, « brancher Notion à ton assistant ») or
 * /skills/:slug (an official skill; the word « skill » is never translated). The sheet tells a story in chapters (S1 bis); « MCP » stays
 * in the SEO title.
 * The server sheet lists its skills and the tool's alternatives that also have a server; the skill sheet
 * leads back to its server and to the tool page.
 */
const SERVERS = catalog.servers as McpSheet[];
const SKILLS = catalog.skills as SkillSheet[];
const SKILL_INDEX = skillsIndex as unknown as SkillCard[];

const AgentSheetPage = ({ kind }: { kind: "mcp" | "skill" }) => {
  const { slug = "" } = useParams();
  const { lang: rawLang, prefix, t } = useLang();
  const [assistant] = useAgentAssistant();
  const lang: Lang = rawLang === "en" ? "en" : "fr";
  const { tools } = useToolSummaries();
  const server = kind === "mcp" ? SERVERS.find((s) => s.slug === slug) : undefined;
  const skill = kind === "skill" ? SKILLS.find((s) => s.slug === slug) : undefined;
  const sheet = server ?? skill;
  const host = sheet ? tools.find((tool) => (tool.slug || tool.id) === sheet.host_tool) : undefined;
  const hostName = host?.name ?? sheet?.publisher ?? "";

  // Title, description, og:image and JSON-LD from src/lib/agentsSeo.ts, as the prerender wrote them (step 9).
  const hasSibling = !!server && SERVERS.some((s) => s.host_tool === server.host_tool && s.slug !== server.slug);
  const seo = server ? serverSeo(server, lang, hasSibling) : skill ? skillSeo(skill, lang) : undefined;
  useEffect(() => {
    if (!seo) return;
    applyAgentsSeo(seo, AGENT_SHEET_JSONLD_ID, lang);
    return () => cleanupSeo([AGENT_SHEET_JSONLD_ID]);
  }, [seo?.url, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!sheet) return <NotFound />;

  const url = `${SEO_BASE}${prefix}/${kind === "mcp" ? "mcp" : "skills"}/${sheet.slug}`;
  const reportHref = `${prefix}/contact?subject=${encodeURIComponent(t(`Correction de fiche : ${sheet.name} (${url})`, `Page correction: ${sheet.name} (${url})`) as string)}`;
  // « Skills proches »: the same category, those with a full analysis first, three cards.
  const relatedSkills = skill ? SKILL_INDEX.filter((k) => k.category === skill.category && k.slug !== skill.slug && (k as { listed?: boolean }).listed !== false).slice(0, 3) : [];
  const toolOf = (toolSlug: string) => tools.find((x) => (x.slug || x.id) === toolSlug);
  const logo = (toolSlug: string) => { const tool = toolOf(toolSlug); return tool ? <Logo tool={tool} size={24} /> : <Plug />; };
  const nameOf = (s: McpSheet) => serverName(s, toolOf(s.host_tool)?.name ?? s.publisher, SERVERS.some((o) => o.host_tool === s.host_tool && o.slug !== s.slug), lang);
  // Step 8 (18/11/2026): the skill sheet's related sheets are the catalogue's rows, one line of meta, no « Par X · Officiel ».
  const rowLogo = (toolSlug: string) => { const tool = toolOf(toolSlug); return tool ? <Logo tool={tool} size={40} /> : <Plug />; };
  const toolCard = (toolSlug: string, name: string) => (
    <ToolRow key={`tool-${toolSlug}`} logo={rowLogo(toolSlug)} name={name}
      note={<AgentRowNote lang={lang} summary={cardLine((lang === "en" ? toolOf(toolSlug)?.shortDescriptionEn : undefined) ?? toolOf(toolSlug)?.shortDescription)} meta={{ kind: "tool", text: t("Prix, avis et alternatives", "Pricing, reviews and alternatives") as string }} />}
      renderMain={(className, content) => <Link to={`${prefix}/tool/${toolSlug}`} className={className}>{content}</Link>} />
  );
  const serverCard = (s: McpSheet) => (
    <ToolRow key={s.slug} logo={rowLogo(s.host_tool)} name={nameOf(s)}
      note={<AgentRowNote lang={lang} assistant={assistant === "other" ? null : ({ claude: "Claude", chatgpt: "ChatGPT", gemini: "Gemini", copilot: "Copilot" } as const)[assistant]} summary={s.card ? say(lang, s.card) : cardLine(say(lang, s.summary))} status={serverFoot({ setup: s.setup, kinds: [] }, assistant, lang)[0].kind as "one_click" | "configure" | "elsewhere"} />}
      renderMain={(className, content) => <Link to={`${prefix}/mcp/${s.slug}`} className={className}>{content}</Link>} />
  );
  const skillCard = (k: SkillSheet) => (
    <ToolRow key={k.slug} logo={rowLogo(k.host_tool)} name={skillTitle(k, lang)}
      note={<AgentRowNote lang={lang} summary={cardLine(say(lang, k.summary))} meta={skillFoot(k, lang)[0]} />}
      renderMain={(className, content) => <Link to={`${prefix}/skills/${k.slug}`} className={className}>{content}</Link>} />
  );

  let related;
  if (server) {
    // A skill is offered here only when a non-developer can use it: nothing to install (step 5, 17/11).
    const skills = SKILLS.filter((k) => server.skills?.includes(k.slug) && forEveryone(k));
    const siblings = SERVERS.filter((s) => s.host_tool === server.host_tool && s.slug !== server.slug);
    const alternatives = ((host as { alternatives?: string[] } | undefined)?.alternatives ?? [])
      .flatMap((alt) => SERVERS.filter((s) => s.host_tool === alt)).slice(0, 6);
    // « Pour aller plus loin »: the tool, an alternative that plugs in, a skill of the vendor, on one card template;
    // empty places take other alternatives, then the tool's other server. Sentences are written for cards, never cut.
    const short = (text?: string) => { if (!text) return undefined; const first = cardSentence(text); return text.length <= 110 ? text : first.length <= 110 ? first : undefined; };
    // Step 8b (18/11/2026): the catalogue's media cards, as on /fr/tools — the tag says what the card is, the tool's card
    // carries the system's « Ajouter à ma stack » (bookmark, its states); no local type, no local action.
    const media = (toolSlug: string, name: string, category: string, reason: string | undefined, href: string) => {
      const tool = toolOf(toolSlug);
      if (!tool) return null;
      return <ToolMediaCard key={href} size="s" lang={lang} tool={{ ...tool, name }} dataTool={toolSlug} category={category} {...(reason ? { reason } : {})}
        renderLink={(className, content) => <Link to={href} className={className}>{content}</Link>} />;
    };
    const hostTool = toolOf(server.host_tool);
    const toolRelated = media(server.host_tool, hostName, t("La fiche de l'outil", "The tool's page") as string,
      toolTagline(server.host_tool, lang) || short((lang === "en" ? hostTool?.shortDescriptionEn : undefined) ?? hostTool?.shortDescription), `${prefix}/tool/${server.host_tool}`);
    const altRelated = (s: McpSheet) => media(s.host_tool, nameOf(s), t("Se branche aussi", "Plugs in too") as string, s.card ? say(lang, s.card) : short(say(lang, s.summary)), `${prefix}/mcp/${s.slug}`);
    // A skill is not a tool to add: the system's plain media card, its vendor's mark on a raised tile, no bookmark.
    const skillRelated = (k: SkillSheet) => {
      const tool = toolOf(k.host_tool);
      const reason = short(say(lang, k.summary));
      return tool ? <MediaCard key={k.slug} size="s" lang={lang} tool={{ ...tool, name: skillTitle(k, lang) }} category={t("Skill", "Skill") as string} {...(reason ? { reason } : {})}
        renderLink={(className, content) => <Link to={`${prefix}/skills/${k.slug}`} className={className}>{content}</Link>} /> : null;
    };
    const row = [toolRelated, ...alternatives.slice(0, 1).map(altRelated), ...(skills.length ? [skillRelated(skills[0])] : []),
      ...alternatives.slice(1).map(altRelated), ...siblings.map(altRelated)].filter(Boolean).slice(0, 3);
    // A single line left of « Pour aller plus loin » (the tool, its other servers and skills are in the panel and at the foot): the guide.
    const comparison = (comparisons as Record<string, { slug: { fr: string; en: string }; title: { fr: string; en: string } }>)[server.slug];
    const stepGuide = <Link to={`${prefix}/guide/${lang === "en" ? "mcp-for-non-developer-freelancers" : "mcp-freelances-non-developpeurs"}`} className={linkClass()}>{t("Guide ToolTrim : brancher un MCP pas à pas", "ToolTrim guide: plug in an MCP step by step")}<LinkArrow shown /></Link>;
    // The comparison that covers this tool with an assistant, when there is one, before the general guide.
    related = comparison
      ? <><Link to={`${prefix}/guide/${comparison.slug[lang]}`} className={linkClass()}>{comparison.title[lang]}<LinkArrow shown /></Link><br />{stepGuide}</>
      : stepGuide;
  } else if (skill) {
    const parent = SERVERS.find((s) => s.slug === skill.server);
    const others = SKILLS.filter((k) => k.server === skill.server && k.slug !== skill.slug).slice(0, 8);
    related = <>
      <ToolRows>{parent && serverCard(parent)}{toolCard(skill.host_tool, hostName)}</ToolRows>
      {others.length > 0 && (
        <CatalogSection id="skill-others-title" title={t(`Autres skills de ${skill.publisher}`, `Other ${skill.publisher} skills`) as string} count={others.length}>
          <ToolRows>{others.map(skillCard)}</ToolRows>
        </CatalogSection>
      )}
    </>;
  }

  // The catalogue tool the sheet is about, its mark and its page: a server's host tool; a skill's own tool (Word: Microsoft 365), else its host when that is not Claude.
  const linkedSlug = server ? server.host_tool : skill ? (skill.linked_tool ?? (skill.host_tool !== "claude" ? skill.host_tool : undefined)) : undefined;
  const linkedObj = linkedSlug ? toolOf(linkedSlug) : undefined;
  const toolLink = (slugTo: string) => (className: string, content: ReactNode) => <Link to={`${prefix}/tool/${slugTo}`} className={className}>{content}</Link>;
  const priceOf = (price?: number | null) => (price && price > 0 ? (lang === "en" ? `From €${String(price).replace(",", ".")}/month` : `Dès ${String(price).replace(".", ",")} €/mois`) : undefined);
  const linkedTool = linkedObj && linkedSlug
    ? <LinkedToolCard lang={lang} logo={<Logo tool={linkedObj} size={40} />} name={linkedObj.name}
        line={toolTagline(linkedSlug, lang) || (lang === "en" ? linkedObj.shortDescriptionEn : undefined) || linkedObj.shortDescription}
        price={priceOf((linkedObj as { defaultMonthlyPrice?: number | null }).defaultMonthlyPrice)} renderLink={toolLink(linkedSlug)} />
    : undefined;
  const publisherTool = sheet ? toolOf(sheet.host_tool) : undefined;
  const publisherLink = publisherTool && sheet ? toolLink(sheet.host_tool) : undefined;
  // « D'autres serveurs MCP » and « D'autres skills »: three cards each, the closest first (src/lib/agentRelated.ts).
  const cardLink = (to: string, className: string, content: ReactNode, attrs?: Record<string, string>) => <Link to={`${prefix}${to}`} className={className} {...attrs}>{content}</Link>;
  const CARDS = mcpIndex as unknown as McpCard[];
  const current = skill ? SKILL_INDEX.find((k) => k.slug === slug) : undefined;
  const moreServers = server ? serversNearServer(CARDS, server) : serversNearSkill(CARDS, skill!);
  const moreSkills = server ? skillsNearServer(SKILL_INDEX, server) : current ? skillsNearSkill(SKILL_INDEX, current) : [];
  // « Tout voir » leads to the closest guide when there is one: Word, Excel and PowerPoint, or Webflow's skills sorted by use.
  const nearGuide = skill && (guides.needs.find((need) => need.id === "documents")?.skills as string[] | undefined)?.includes(skill.slug) ? "/skills/needs/documents"
    : guides.vendors.some((vendor) => vendor.id === sheet.host_tool) ? `/skills/vendors/${sheet.host_tool}` : "/skills/all";
  const more = (
    <>
      {/* Avis des membres (04/12/2026): before the other sheets, after everything the sheet itself says. */}
      <ItemReviewsSection kind={kind === "mcp" ? "mcp" : "skill"} slug={sheet.slug} name={server ? nameOf(server) : skillTitle(skill!, lang)} />
      <MoreSheets lang={lang} title={t("D'autres serveurs MCP", "More MCP servers") as string} link={cardLink} to="/mcp"
        cards={moreServers.map((card) => refinedMcpCard(card, lang, { mark: toolOf(card.host_tool) ? <Logo tool={toolOf(card.host_tool)!} size={40} fallback={<Plug />} /> : <Plug />, toolName: toolOf(card.host_tool)?.name ?? card.publisher, sibling: CARDS.some((o) => o.host_tool === card.host_tool && o.slug !== card.slug) }))} />
      <MoreSheets lang={lang} title={t("D'autres skills", "More skills") as string} link={cardLink} to={nearGuide} cards={moreSkills.map((k) => refinedSkillCard(k, lang))} />
    </>
  );

  return (
    <Page>
      <Breadcrumb includeSchema={false} items={seo!.trail.map((step) => ({ label: step.label, ...(step.path ? { href: `${prefix}${step.path}` } : {}) }))} />
      {server
        ? <McpSheetView sheet={server} linkedTool={linkedTool} publisherLink={publisherLink} more={more} logo={host ? <Logo tool={host} size={56} /> : undefined} title={t(`Brancher ${hostName} à ton assistant`, `Plug ${hostName} into your assistant`) as string} toolName={hostName} lang={lang} pageUrl={url} reportHref={reportHref} related={related}
            onCopyRequest={(situation) => trackEvent("copy_request", { server_slug: server.slug, situation, placement: "mcp_sheet" })} />
        : <SkillSheetView skill={skill!} linkedTool={linkedTool} publisherLink={publisherLink} more={more} lang={lang} logo={host ? <Logo tool={host} size={40} /> : undefined} reportHref={reportHref} related={related}
          pack={(guides.packs as unknown as { path: string; bytes: number; members: { slug: string; license: string }[] }[] | undefined)?.find((p) => p.members.some((m) => m.slug === skill!.slug))}
          relatedCards={relatedSkills.length ? <AgentCards lang={lang} variant="refined" cards={relatedSkills.map((k) => refinedSkillCard(k, lang))}
            link={(to, className, content, attrs) => <Link to={`${prefix}${to}`} className={className} {...attrs}>{content}</Link>} /> : undefined}
          {...(skill!.server ? { serverName: `${hostName} MCP`, serverLink: (className: string, content: ReactNode) => <Link to={`${prefix}/mcp/${skill!.server}`} className={className}>{content}</Link> } : {})} />}
    </Page>
  );
};

export default AgentSheetPage;
