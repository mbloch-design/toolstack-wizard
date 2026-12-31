import { activeCampaignKlaviyoGuides, chatgptClaudeGuides } from "@/data/comparisonDecisionGuides";
import { pilotComparisonGuides } from "@/data/comparisonDecisionGuidesPilot";
import { affiliateComparisonGuides } from "@/data/affiliateComparisonGuides";
import type { CompareEditorialContent } from "@/pages/ComparePage";
import type { Tool } from "@/data/types";
export { createComparisonSnapshot, matchingComparisonSnapshot } from "@/lib/comparisonSnapshotContract";

// Same precedence as the actual decision presentation; do not rank or filter
// an approximate category. Published editorial alternative order is preserved.
export function resolveComparisonGuide(pair: string, lang: "fr" | "en") {
  return affiliateComparisonGuides[pair]?.[lang] || pilotComparisonGuides[pair]?.[lang]
    || (pair === "activecampaign-vs-klaviyo" ? activeCampaignKlaviyoGuides[lang] : pair === "chatgpt-vs-claude" ? chatgptClaudeGuides[lang] : undefined);
}
export function resolveComparisonAlternatives(pair: string, content: CompareEditorialContent, lang: "fr" | "en") {
  const curated = resolveComparisonGuide(pair,lang) || (pair === "chatgpt-vs-claude" ? chatgptClaudeGuides[lang] : undefined);
  return curated?.alternatives ?? content.alternatives.map(a => ({...a,reason:lang === "fr" ? a.reason : a.reasonEn}));
}
export function comparisonAlternativeKeys(a: Tool, b: Tool, alternatives: readonly {slug: string}[]): string[] {
  return [...new Set([a.id,a.slug || a.id,b.id,b.slug || b.id,...alternatives.map(alt=>alt.slug)])];
}
