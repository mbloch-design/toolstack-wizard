import type { ToolSummary } from "@/hooks/useSupabaseData";
import { formatAmount, type Currency } from "@/lib/currencyRates";
import type { UsageLevel } from "@/lib/personalStack";
import type { ToolCost } from "@/lib/stackCost";
import { toolKey } from "@/lib/stackView";

export type ExportedTool = { tool: ToolSummary; area?: string; cost: ToolCost; usage?: UsageLevel };

/**
 * « Copier ma stack pour mon assistant » (29/12/2026): the stack as words to paste into any assistant, without an account.
 * It leaves out the daily rate and the name: nothing the person did not put in the list itself. A catalogue price is
 * said to be one, so the assistant never takes it for what the person really pays.
 */
export function stackForAssistant({ lang, tools, total, currency, overlaps = [], trade, date }: {
  lang: "fr" | "en"; tools: ExportedTool[]; total: number; currency: Currency; overlaps?: [string, string][]; trade?: string; date: Date;
}): string {
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const money = (amount: number, unit: Currency) => formatAmount(amount, unit, lang).replace(/[\u00a0\u202f]/g, " ");
  const line = ({ tool, area, cost, usage }: ExportedTool) => [
    `- ${tool.name}${area ? ` (${area})` : ""}`,
    cost.kind === "paid" ? `${money(cost.monthly, cost.currency)}${t("/mois", "/month")}, ${cost.source === "catalog" ? t("prix du catalogue ToolTrim", "ToolTrim catalogue price") : t("montant indiqué par moi", "amount I entered")}` : "",
    usage ? t(`usage ${usage} sur 5`, `use ${usage} out of 5`) : "",
    `https://tooltrim.com/${lang}/tool/${toolKey(tool)}`,
  ].filter(Boolean).join(" ; ");
  const paid = tools.filter(({ cost }) => cost.kind === "paid");
  const unknown = tools.filter(({ cost }) => cost.kind === "unknown");
  const free = tools.filter(({ cost }) => cost.kind === "free" || cost.kind === "freemium-free");
  const group = (title: string, list: ExportedTool[]) => (list.length ? ["", `${title}${t(" :", ":")}`, ...list.map(line)] : []);
  return [
    t(`Voici ma stack d'outils, copiée depuis ToolTrim le ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`,
      `Here is my tool stack, copied from ToolTrim on ${date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`),
    ...(trade ? [t(`Mon métier : ${trade}.`, `My trade: ${trade}.`)] : []),
    ...(paid.length ? [t(`Coût connu : environ ${money(total, currency)} par mois.`, `Known cost: about ${money(total, currency)} a month.`)] : []),
    ...group(t("Outils payants", "Paid tools"), paid),
    ...group(t("Outils gratuits", "Free tools"), free),
    ...group(t("Prix que je n'ai pas renseigné", "Price I have not entered"), unknown),
    ...(overlaps.length ? ["", t("Doublons possibles repérés par ToolTrim :", "Possible overlaps spotted by ToolTrim:"), ...overlaps.map(([a, b]) => `- ${a} ${t("et", "and")} ${b}`)] : []),
    "",
    t("Sers-t'en pour me répondre. Commence par me dire où je peux économiser, et quel outil te brancher en premier. Si une information manque, demande-la-moi.",
      "Use it to answer me. Start with where I can save money, and which tool to plug into you first. If something is missing, ask me."),
  ].join("\n");
}
