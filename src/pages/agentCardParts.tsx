import type { ReactNode } from "react";
import { BarChart3, ClipboardCheck, FileText, Globe, Megaphone, Palette, Receipt, Workflow } from "@/lib/icons";
import type { Lang, SkillCard } from "@/lib/agents";
import cardLines from "@/data/agents/card_lines.json";

/** A skill's pictogram: its own, else its category's. */
export const skillIcon = (skill: Pick<SkillCard, "slug" | "category">): ReactNode => ({ docx: <FileText />, xlsx: <BarChart3 />, pptx: <Megaphone />, "notion-skills": <ClipboardCheck /> } as Record<string, ReactNode>)[skill.slug]
  ?? ({ finance: <Receipt />, "nocode-web": <Globe />, "design-tools": <Palette />, automation: <Workflow />, analytics: <BarChart3 />, documents: <FileText />, organization: <ClipboardCheck /> } as Record<string, ReactNode>)[skill.category ?? ""] ?? <FileText />;
export const skillPalette = (skill: Pick<SkillCard, "slug">) => (["sky", "mint", "butter", "coral"] as const)[skill.slug.length % 4];

/** The one sentence of a card (a request the freelancer can make), from research/agents/card-lines.json. */
export const cardLineOf = (kind: "mcp" | "skills", slug: string, lang: Lang) => (cardLines as unknown as Record<string, Record<string, { fr: string; en: string }>>)[kind][slug]?.[lang === "en" ? "en" : "fr"];
