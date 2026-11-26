import type { Lang } from "./agents";

/**
 * « Comprendre en 1 minute » on /agents: three questions, their answers and where each leads. The one source of the
 * three cards and of the page's FAQPage JSON-LD (src/lib/agentsSeo.ts), so the structured data says what the page says.
 * The third answer is checked against Claude's help centre (26/11/2026): a skill is switched on in the settings
 * (individual plans need « Create and edit files » on), a connector is added from the directory with a sign-in; no menu is named
 * because their labels change.
 */
export type AgentsFaqItem = { id: "difference" | "choose" | "start"; q: string; a: string; links: { to: string; label: string }[] };

export function agentsFaq(lang: Lang): AgentsFaqItem[] {
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  return [
    {
      id: "difference",
      q: t("MCP ou skill : quelle différence ?", "MCP or skill: what is the difference?"),
      a: t("Un serveur MCP donne à votre IA l'accès à un outil : lire vos pages Notion. Un skill lui apprend une façon de faire : rédiger un devis en Word.",
        "An MCP server gives your AI access to a tool: reading your Notion pages. A skill teaches it a way of doing things: writing a quote in Word."),
      links: [{ to: "/mcp", label: t("Les serveurs MCP", "The MCP servers") }, { to: "/skills", label: t("Les skills", "The skills") }],
    },
    {
      id: "choose",
      q: t("Par lequel commencer ?", "Which one to start with?"),
      a: t("Votre IA doit chercher dans vos outils : un MCP. Elle doit suivre une méthode ou produire un document : un skill. Souvent, les deux se complètent.",
        "Your AI has to look in your tools: an MCP. It has to follow a method or produce a document: a skill. Often, the two work together."),
      links: [{ to: "/agents?rayon=stacks", label: t("Voir les Stacks IA", "See the AI stacks") }],
    },
    {
      id: "start",
      q: t("Comment démarrer ?", "How do I start?"),
      a: t("Dans Claude, vous activez un skill dans les réglages et vous connectez un outil en quelques clics, sans rien installer.",
        "In Claude, you switch a skill on in the settings and connect a tool in a few clicks, with nothing to install."),
      links: [{ to: "/skills/start", label: t("Votre premier skill en 2 minutes", "Your first skill in 2 minutes") }],
    },
  ];
}
