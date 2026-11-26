import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import { useToolSummaries } from "@/hooks/useSupabaseData";
import Breadcrumb from "@/components/Breadcrumb";
import Page from "@/ds/Page/Page";
import NotFound from "@/pages/NotFound";
import { AgentStackView, type GuideLink } from "@/ds/SkillGuides/SkillGuides";
import { applyAgentsSeo, cleanupSeo } from "@/lib/seo";
import { AGENT_SHEET_JSONLD_ID, stackSeo } from "@/lib/agentsSeo";
import type { Lang, McpCard, SkillCard } from "@/lib/agents";
import mcpIndex from "@/data/agents/mcp_index.json";
import skillsIndex from "@/data/agents/skills_index.json";
import aiStacks from "@/data/agents/ai_stacks.json";
import { buildStacks } from "@/pages/agentStacks";

/** A stack's page (/agents/stacks/:id): the need, what to plug in, the trap. */
const AgentStackPage = () => {
  const { id = "" } = useParams();
  const { lang: rawLang, prefix } = useLang();
  const lang: Lang = rawLang === "en" ? "en" : "fr";
  const { tools } = useToolSummaries();
  const source = (aiStacks.stacks as unknown as { id: string; need: { fr: string; en: string }; pitfall: { fr: string; en: string }; items: unknown[] }[]).find((stack) => stack.id === id);
  const seo = source ? stackSeo(source, lang) : undefined;
  useEffect(() => {
    if (!seo) return;
    applyAgentsSeo(seo, AGENT_SHEET_JSONLD_ID, lang);
    return () => cleanupSeo([AGENT_SHEET_JSONLD_ID]);
  }, [seo?.url, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!source || !seo) return <NotFound />;
  const link: GuideLink = (to, className, content) => <Link to={`${prefix}${to}`} className={className}>{content}</Link>;
  const toolOf = (slug: string) => tools.find((tool) => (tool.slug || tool.id) === slug);
  const servers = mcpIndex as unknown as McpCard[];
  const toolName = (slug: string) => toolOf(slug)?.name ?? servers.find((card) => card.host_tool === slug)?.publisher ?? slug;
  const stack = buildStacks(lang, servers, skillsIndex as unknown as SkillCard[], toolOf, toolName).find((entry) => entry.id === id)!;
  const trail = seo.trail.map((step) => ({ label: step.label, ...(step.path ? { href: `${prefix}${step.path}` } : {}) }));
  return (
    <Page>
      <Breadcrumb includeSchema={false} items={trail} />
      <AgentStackView lang={lang} stack={stack} link={link} />
    </Page>
  );
};

export default AgentStackPage;
