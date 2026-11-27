import { cloneElement, type ReactElement, type ReactNode } from "react";
import { BarChart3, ClipboardCheck, FileText, Globe, Megaphone, Palette, Receipt, Workflow } from "@/lib/icons";
import { say, skillTitle, type Lang, type SkillCard } from "@/lib/agents";
import type { ClientId } from "@/lib/agentClients";
import { SkillMark, type AgentCardData } from "@/ds/SkillGuides/SkillGuides";
import cardLines from "@/data/agents/card_lines.json";

/** A skill's pictogram: its own, else its category's. */
export const skillIcon = (skill: Pick<SkillCard, "slug" | "category">): ReactNode => ({ docx: <FileText />, xlsx: <BarChart3 />, pptx: <Megaphone />, "notion-skills": <ClipboardCheck /> } as Record<string, ReactNode>)[skill.slug]
  ?? ({ finance: <Receipt />, "nocode-web": <Globe />, "design-tools": <Palette />, automation: <Workflow />, analytics: <BarChart3 />, documents: <FileText />, organization: <ClipboardCheck /> } as Record<string, ReactNode>)[skill.category ?? ""] ?? <FileText />;
export const skillPalette = (skill: Pick<SkillCard, "slug">) => (["sky", "mint", "butter", "coral"] as const)[skill.slug.length % 4];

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
    key: skill.slug, mark: <SkillMark square icon={skillIcon(skill)} palette={skillPalette(skill)} />, name: skillTitle(skill, lang), to: `/skills/${skill.slug}`,
    by: en ? `By ${skill.publisher} · Official` : `Par ${skill.publisher} · Officiel`,
    text: cardLineOf("skills", skill.slug, lang) ?? (skill.tagline ? say(lang, skill.tagline) : say(lang, skill.summary)),
    foot: [{ label: label ? `Skill · ${label}` : "Skill" }, ...(works ? [{ label: works }] : [])], ...(skill.safety ? { safety: skill.safety } : {}),
    refined: { publisher: skill.publisher, showPublisher: !skillTitle(skill, lang).toLowerCase().includes(skill.publisher.toLowerCase()), facts: label ? [{ icon: cloneElement(skillIcon(skill) as ReactElement, { size: 14, strokeWidth: 1.5 }), label }] : [], marks },
  };
}
