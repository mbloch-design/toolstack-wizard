import type { Lang } from "./agents";

/**
 * « Serveur MCP ou skill ? » on /agents: two columns that show the difference by an example, no definition. The one source of the
 * block and of the page's FAQPage JSON-LD (src/lib/agentsSeo.ts), so the structured data says what the page says.
 * The sections' intros (Serveurs MCP, Skills) take the same two examples: Notion and a quote in Word.
 */
export type AgentsCompareColumn = { id: "mcp" | "skill"; title: string; kind: string; ask: string; answer: string; key: string };

export function agentsCompare(lang: Lang): AgentsCompareColumn[] {
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  return [
    { id: "mcp", title: t("Brancher un outil", "Plug in a tool"), kind: t("serveur MCP", "MCP server"),
      ask: t("Qu'est-ce que Dupont m'a demandé la semaine dernière ?", "What did Dupont ask me last week?"),
      answer: t("Claude va lire dans votre Notion et vous répond.", "Claude reads your Notion and answers."),
      key: t("Votre IA voit vos outils.", "Your AI sees your tools.") },
    { id: "skill", title: t("Apprendre une méthode", "Teach a method"), kind: "skill",
      ask: t("Fais le devis Dupont.", "Do the Dupont quote."),
      answer: t("Claude rend un fichier Word à votre format, prêt à envoyer.", "Claude hands back a Word file in your format, ready to send."),
      key: t("Votre IA travaille à votre manière.", "Your AI works your way.") },
  ];
}

/** The sections' intros: a definition, then a freelancer's example. */
export function agentsIntros(lang: Lang) {
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  return {
    mcp: t("Un serveur MCP donne à votre IA l'accès à un outil. Exemple : retrouver une note client dans Notion.", "An MCP server gives your AI access to a tool. Example: finding a client note in Notion."),
    skills: t("Un skill apprend à votre IA une méthode de travail. Exemple : rédiger vos devis en Word, toujours au même format.", "A skill teaches your AI a way of working. Example: writing your quotes in Word, always in the same format."),
  };
}

/** The two questions of the FAQPage, their answers drawn from the columns. */
export function agentsFaqLd(lang: Lang): { q: string; a: string }[] {
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  const [mcp, skill] = agentsCompare(lang);
  return [
    { q: t("Qu'est-ce qu'un serveur MCP ?", "What is an MCP server?"),
      a: t(`Un serveur MCP branche un outil à votre IA. Vous demandez « ${mcp.ask} » : ${mcp.answer} ${mcp.key}`, `An MCP server plugs a tool into your AI. You ask “${mcp.ask}”: ${mcp.answer} ${mcp.key}`) },
    { q: t("Qu'est-ce qu'un skill ?", "What is a skill?"),
      a: t(`Un skill apprend une méthode à votre IA. Vous demandez « ${skill.ask} » : ${skill.answer} ${skill.key}`, `A skill teaches your AI a method. You ask “${skill.ask}”: ${skill.answer} ${skill.key}`) },
  ];
}
