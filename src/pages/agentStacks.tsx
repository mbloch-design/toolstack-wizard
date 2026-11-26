import type { ReactNode } from "react";
import Logo from "@/ds/Logo/Logo";
import { SkillMark, type AiStack } from "@/ds/SkillGuides/SkillGuides";
import { BarChart3, ClipboardCheck, FileText, Globe, Megaphone, Palette, Plug, Receipt, Workflow } from "@/lib/icons";
import { say, skillTitle, type Lang, type McpCard, type SkillCard } from "@/lib/agents";
import aiStacks from "@/data/agents/ai_stacks.json";
import cardLines from "@/data/agents/card_lines.json";

/** A skill's pictogram: its own, else its category's. Shared by /agents and the stacks' pages. */
export const skillIcon = (skill: Pick<SkillCard, "slug" | "category">): ReactNode => ({ docx: <FileText />, xlsx: <BarChart3 />, pptx: <Megaphone />, "notion-skills": <ClipboardCheck /> } as Record<string, ReactNode>)[skill.slug]
  ?? ({ finance: <Receipt />, "nocode-web": <Globe />, "design-tools": <Palette />, automation: <Workflow />, analytics: <BarChart3 />, documents: <FileText />, organization: <ClipboardCheck /> } as Record<string, ReactNode>)[skill.category ?? ""] ?? <FileText />;
export const skillPalette = (skill: Pick<SkillCard, "slug">) => (["sky", "mint", "butter", "coral"] as const)[skill.slug.length % 4];

/** The one sentence of a card (a request the freelancer can make), from research/agents/card-lines.json. */
export const cardLineOf = (kind: "mcp" | "skills", slug: string, lang: Lang) => (cardLines as unknown as Record<string, Record<string, { fr: string; en: string }>>)[kind][slug]?.[lang === "en" ? "en" : "fr"];

type Tool = { name: string } & Record<string, unknown>;
type Source = { id: string; need: AiStack["need"]; setup?: AiStack["setup"]; cost?: AiStack["cost"]; pitfall: AiStack["pitfall"]; items: { type: "mcp" | "skill"; slug: string; label?: { fr: string; en: string } }[] };

/** « Stacks IA »: each element is a skill or a server of ours, its mark the tool's logo (the pictogram of a skill on a white tile), its short name under it. */
export function buildStacks(lang: Lang, servers: McpCard[], skills: SkillCard[], toolOf: (slug: string) => Tool | undefined, toolName: (slug: string) => string): AiStack[] {
  return (aiStacks.stacks as unknown as Source[]).map((stack) => ({
    id: stack.id, need: stack.need, ...(stack.setup ? { setup: stack.setup } : {}), ...(stack.cost ? { cost: stack.cost } : {}), pitfall: stack.pitfall,
    items: stack.items.map((item) => {
      if (item.type === "mcp") {
        const card = servers.find((c) => c.slug === item.slug);
        const tool = card && toolOf(card.host_tool);
        const name = card ? toolName(card.host_tool) : item.slug;
        return { type: "mcp" as const, name, short: item.label ? say(lang, item.label) : name, to: `/mcp/${item.slug}`, line: cardLineOf("mcp", item.slug, lang),
          mark: tool ? <Logo tool={tool as never} size={40} fallback={<Plug />} /> : <Plug /> };
      }
      const skill = skills.find((s) => s.slug === item.slug);
      const name = skill ? skillTitle(skill, lang) : item.slug;
      return { type: "skill" as const, name, short: item.label ? say(lang, item.label) : name, to: `/skills/${item.slug}`, line: cardLineOf("skills", item.slug, lang),
        mark: <SkillMark square icon={skill ? skillIcon(skill) : <FileText />} palette={skill ? skillPalette(skill) : "sky"} /> };
    }),
  }));
}
