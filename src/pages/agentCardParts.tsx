import { cloneElement, type ReactElement, type ReactNode } from "react";
import { BarChart3, FileText, Globe, Palette, PenLine, Receipt, Workflow } from "@/lib/icons";
import { say, skillTitle, type Lang, type SkillCard } from "@/lib/agents";
import type { ClientId } from "@/lib/agentClients";
import { SkillMark, type AgentCardData } from "@/ds/SkillGuides/SkillGuides";
import cardLines from "@/data/agents/card_lines.json";

/** A skill's pictogram and colour follow its category, so a card and its sheet answer each other: a document, a table, a pencil, a palette, a globe. */
const CATEGORY_MARK: Record<string, { icon: ReactNode; palette: "sky" | "mint" | "butter" | "coral" }> = {
  documents: { icon: <FileText />, palette: "sky" },
  analytics: { icon: <BarChart3 />, palette: "mint" },
  organization: { icon: <PenLine />, palette: "butter" },
  "design-tools": { icon: <Palette />, palette: "coral" },
  "nocode-web": { icon: <Globe />, palette: "sky" },
  finance: { icon: <Receipt />, palette: "mint" },
  automation: { icon: <Workflow />, palette: "butter" },
};
export const skillIcon = (skill: Pick<SkillCard, "slug" | "category">): ReactNode => CATEGORY_MARK[skill.category ?? ""]?.icon ?? <FileText />;
export const skillPalette = (skill: Pick<SkillCard, "slug" | "category">) => CATEGORY_MARK[skill.category ?? ""]?.palette ?? "sky";

/** The one sentence of a card (a request the freelancer can make), from research/agents/card-lines.json. */
export const cardLineOf = (kind: "mcp" | "skills", slug: string, lang: Lang) => (cardLines as unknown as Record<string, Record<string, { fr: string; en: string }>>)[kind][slug]?.[lang === "en" ? "en" : "fr"];

const CATEGORY_LABEL: Record<string, [string, string]> = { documents: ["Documents", "Documents"], finance: ["Paiements", "Payments"], "nocode-web": ["Sites web", "Websites"], "design-tools": ["Design", "Design"], automation: ["Automatisation", "Automation"], analytics: ["Données", "Data"], organization: ["Rédaction", "Writing"] };

/** The refined card of a skill (publisher, one request, the facts on one line, the assistants as marks, the security level): the lists, the home page and the sheets' « Skills proches » show this one card. */
export function refinedSkillCard(skill: SkillCard, lang: Lang): AgentCardData {
  const en = lang === "en";
  const label = CATEGORY_LABEL[skill.category ?? ""]?.[en ? 1 : 0];
  const agents = skill.agents.map((a) => a.toLowerCase());
  const works = agents.includes("any") ? (en ? "Any assistant" : "Tout assistant") : agents.some((a) => a.startsWith("claude")) ? "Claude" : undefined;
  const marks: ClientId[] = agents.includes("any") ? ["claude", "chatgpt", "gemini"] : agents.some((a) => a.startsWith("claude")) ? ["claude"] : [];
  return {
    key: skill.slug, mark: <SkillMark icon={skillIcon(skill)} palette={skillPalette(skill)} />, name: skillTitle(skill, lang), to: `/skills/${skill.slug}`,
    by: en ? `By ${skill.publisher} · Official` : `Par ${skill.publisher} · Officiel`,
    text: cardLineOf("skills", skill.slug, lang) ?? (skill.tagline ? say(lang, skill.tagline) : say(lang, skill.summary)),
    foot: [{ label: label ? `Skill · ${label}` : "Skill" }, ...(works ? [{ label: works }] : [])], ...(skill.safety ? { safety: skill.safety } : {}),
    refined: { publisher: skill.publisher, showPublisher: !skillTitle(skill, lang).toLowerCase().includes(skill.publisher.toLowerCase()), facts: label ? [{ icon: cloneElement(skillIcon(skill) as ReactElement, { size: 14, strokeWidth: 1.5 }), label }] : [], marks },
  };
}
