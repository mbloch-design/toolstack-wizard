import ComparisonDecisionPage from "@/components/compare/ComparisonDecisionPage";
import { activeCampaignKlaviyoGuides, chatgptClaudeGuides } from "@/data/comparisonDecisionGuides";
import { affiliateComparisonGuides } from "@/data/affiliateComparisonGuides";
import { Navigate, useParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import { useToolPair } from "@/hooks/useSupabaseData";
import { useEffect, useMemo, useState } from "react";
import { setSeoTags, setMeta, setJsonLd, setHreflang, cleanupSeo, setNoindex, removeNoindex, SEO_BASE } from "@/lib/seo";
import { translateBattleCopy } from "@/data/comparisonBattlesEn";
import type { Tool } from "@/data/types";
import { COMPARISON_SLUG_REDIRECTS, FEATURED_COMPARISONS as COMPARISONS } from "@/data/comparisons";
import { BATTLE_COMPARISON_DATA, type BattleComparisonSlug } from "@/data/comparisonBattles";
import { trackEvent } from "@/lib/analytics";
import { comparisonPriceDisplay, comparisonPriceText } from "@/lib/comparisonPricing";
import { comparisonJsonLd, comparisonMetaDescription } from "@/lib/comparisonSchema";
import { pilotComparisonGuides } from "@/data/comparisonDecisionGuidesPilot";
import { fitBrandedTitle } from "@/lib/seoTitle";

/* ─── Helpers ────────────────────────────────────────────────────────────── */
// findTool removed — useToolPair now resolves slugs directly via targeted query.
function getPrice(tool: Tool, lang: "fr" | "en" = "fr"): string {
  return comparisonPriceText(tool, lang);
}
function comparableCheaper(toolA: Tool, toolB: Tool): Tool | undefined {
  const a = comparisonPriceDisplay(toolA, "fr");
  const b = comparisonPriceDisplay(toolB, "fr");
  if (a.kind !== "paid" || b.kind !== "paid" || !a.period || a.period !== b.period
      || a.currency !== b.currency || a.amount === null || b.amount === null || a.amount === b.amount) return undefined;
  return a.amount < b.amount ? toolA : toolB;
}
function getLearningCurve(row?: CompareTableRow, lang: "fr" | "en" = "fr"): string {
  if (!row) return lang === "fr" ? "À cadrer" : "Scope first";
  return lang === "fr" ? `${row.toolA} / ${row.toolB}` : `${row.toolAEn} / ${row.toolBEn}`;
}
function getToolTrimRisk(content: CompareEditorialContent, lang: "fr" | "en"): string {
  return lang === "fr" ? content.quickVerdictAvoid : content.quickVerdictAvoidEn;
}
function getToolBestFor(content: CompareEditorialContent, side: "A" | "B", lang: "fr" | "en"): string {
  if (side === "A") {
    const useCases = lang === "fr" ? content.toolAUseCases : content.toolAUseCasesEn;
    return useCases[0] || (lang === "fr" ? content.quickVerdictA : content.quickVerdictAEn);
  }
  const useCases = lang === "fr" ? content.toolBUseCases : content.toolBUseCasesEn;
  return useCases[0] || (lang === "fr" ? content.quickVerdictB : content.quickVerdictBEn);
}
function getDefaultChoice(content: CompareEditorialContent, toolA: Tool, toolB: Tool, lang: "fr" | "en"): string {
  const signal = [
    lang === "fr" ? content.finalRecommendation : content.finalRecommendationEn,
    lang === "fr" ? content.tippingPoint.defaultChoice : content.tippingPoint.defaultChoiceEn,
  ].join(" ").toLowerCase();
  if (signal.includes(toolA.name.toLowerCase())) return toolA.name;
  if (signal.includes(toolB.name.toLowerCase())) return toolB.name;
  const cheaper = comparableCheaper(toolA, toolB);
  if (cheaper) return cheaper.name;
  return lang === "fr" ? "Selon usage" : "By use case";
}
function getCriterionLevels(criterion: CompareDecisiveCriterion, toolA: Tool, toolB: Tool, lang: "fr" | "en") {
  const decision = (lang === "fr" ? criterion.decision : criterion.decisionEn).toLowerCase();
  const hasA = decision.includes(toolA.name.toLowerCase());
  const hasB = decision.includes(toolB.name.toLowerCase());
  if (hasA && !hasB) return { toolA: "advantage", toolB: "sufficient", winner: "A" as const };
  if (hasB && !hasA) return { toolA: "sufficient", toolB: "advantage", winner: "B" as const };
  return { toolA: "context", toolB: "context", winner: "tie" as const };
}
function getLevelLabel(level: "advantage" | "sufficient" | "context", lang: "fr" | "en"): string {
  if (level === "advantage") return lang === "fr" ? "Avantage" : "Advantage";
  if (level === "sufficient") return lang === "fr" ? "Suffisant" : "Enough";
  return lang === "fr" ? "Dépend" : "Depends";
}
function getBudgetSignal(_toolA: Tool, _toolB: Tool, lang: "fr" | "en"): string {
  // Return an editorial signal, not a raw price benchmark.
  // Enriched pages override this via aglanceBudget in the battle JSON.
  return lang === "fr"
    ? "Comparer le plan utile, pas l'entrée"
    : "Compare by actual plan, not entry price";
}
function getDecisionTableRows(rows: CompareTableRow[]): CompareTableRow[] {
  const preferred = [
    "Usage principal",
    "Meilleur pour",
    "Limite principale",
    "Prise en main",
    "Collaboration équipe",
    "Automatisations",
    "Budget solo / gratuit",
    "Base de données structurée",
    "Scalabilité des données",
    "Prix de départ",
  ];
  const selected = preferred
    .map((criterion) => rows.find((row) => row.criterion === criterion))
    .filter((row): row is CompareTableRow => Boolean(row));
  const seen = new Set(selected.map((row) => row.criterion));
  rows.forEach((row) => {
    if (selected.length < 9 && !seen.has(row.criterion)) selected.push(row);
  });
  return selected.slice(0, 9);
}
function getPitfalls(content: CompareEditorialContent, toolA: Tool, toolB: Tool, lang: "fr" | "en"): string[] {
  const avoid = lang === "fr" ? content.quickVerdictAvoid : content.quickVerdictAvoidEn;
  const limitsA = lang === "fr" ? content.limitsA : content.limitsAEn;
  const limitsB = lang === "fr" ? content.limitsB : content.limitsBEn;
  const fallback = lang === "fr"
    ? [
        `Choisir ${toolA.name} ou ${toolB.name} pour une seule tâche simple.`,
        "Payer trop tôt pour des automatisations ou fonctions avancées.",
        "Garder deux outils qui couvrent la même étape du workflow.",
      ]
    : [
        `Choosing ${toolA.name} or ${toolB.name} for one simple task.`,
        "Paying too early for automations or advanced features.",
        "Keeping two tools that cover the same workflow step.",
      ];
  return [avoid, ...limitsA.slice(0, 2), ...limitsB.slice(0, 2), ...fallback]
    .filter(Boolean)
    .slice(0, 5);
}

/* ─── Editorial content types ────────────────────────────────────────────── */
interface CompareTableRow {
  criterion: string; criterionEn: string;
  toolA: string; toolAEn: string;
  toolANote?: string; toolANoteEn?: string;
  toolB: string; toolBEn: string;
  toolBNote?: string; toolBNoteEn?: string;
  winner: "A" | "B" | "tie"; verdictLabel: string; verdictLabelEn: string;
}
/** Battle JSON cell value — either a flat string or a structured title+note */
type BattleRowCellValue = string | { title: string; note?: string };
function cellTitle(v: BattleRowCellValue): string {
  return typeof v === "string" ? v : v.title;
}
function cellNote(v: BattleRowCellValue): string | undefined {
  return typeof v === "string" ? undefined : v.note;
}
interface CompareProfile {
  persona: string; personaEn: string;
  choice: string; reason: string; reasonEn: string;
  limit: string; limitEn: string;
}
interface CompareFaqItem { q: string; qEn: string; a: string; aEn: string; theme?: string; themeEn?: string; }
interface CompareAlt { slug: string; name: string; reason: string; reasonEn: string; price?: string; }
interface CompareDecisionRow {
  context: string; contextEn: string;
  choice: string; choiceEn: string;
}
interface CompareDecisiveCriterion {
  title: string; titleEn: string;
  toolA: string; toolAEn: string;
  toolB: string; toolBEn: string;
  decision: string; decisionEn: string;
}
interface CompareTippingPoint {
  title: string; titleEn: string;
  defaultChoice: string; defaultChoiceEn: string;
  switchWhen: string; switchWhenEn: string;
  signals: string[]; signalsEn: string[];
}
interface CompareCostRealityRow {
  label: string; labelEn: string;
  toolA: string; toolAEn: string;
  toolB: string; toolBEn: string;
  recommendation: string; recommendationEn: string;
}
interface CompareRiskPoint {
  mistake: string; mistakeEn: string;
  consequence: string; consequenceEn: string;
  recommendation: string; recommendationEn: string;
}

export interface CompareEditorialContent {
  /* ── Editorial signature ── */
  checkedAt?: string; // ISO date "YYYY-MM-DD" — when the verdict was last reviewed
  /* ── Hero framing ── */
  framing: string; framingEn: string;
  verdictShort: string; verdictShortEn: string;
  finalRecommendation: string; finalRecommendationEn: string;
  /* ── Quick verdict (VS module + verdict section) ── */
  quickVerdictA: string; quickVerdictAEn: string;
  quickVerdictB: string; quickVerdictBEn: string;
  quickVerdictAvoid: string; quickVerdictAvoidEn: string;
  /* ── Tool overview (new) ── */
  toolADesc: string; toolADescEn: string;
  toolAUseCases: string[]; toolAUseCasesEn: string[];
  toolBDesc: string; toolBDescEn: string;
  toolBUseCases: string[]; toolBUseCasesEn: string[];
  /* ── Comparison table ── */
  tableRows: CompareTableRow[];
  /* ── Pros + cons ── */
  prosA: string[]; prosAEn: string[];
  limitsA: string[]; limitsAEn: string[];
  prosB: string[]; prosBEn: string[];
  limitsB: string[]; limitsBEn: string[];
  /* ── Decision rows (new) ── */
  decisionRows: CompareDecisionRow[];
  decisiveCriteria: CompareDecisiveCriterion[];
  tippingPoint: CompareTippingPoint;
  costReality: CompareCostRealityRow[];
  tooltrimRisks: CompareRiskPoint[];
  /* ── Profiles ── */
  profiles: CompareProfile[];
  /* ── Pricing ── */
  pricingFraming: string; pricingFramingEn: string;
  pricingToolANotes: string; pricingToolANotesEn: string;
  pricingToolBNotes: string; pricingToolBNotesEn: string;
  pricingReco: string; pricingRecoEn: string;
  /* ── Structured verdict bullet lists (from verdict object) ── */
  chooseAIfList: string[];
  chooseBIfList: string[];
  avoidAIfList: string[];
  avoidBIfList: string[];
  avoidBothIfList: string[];
  /* ── Hero signal overrides (from tooltrimAtAGlance) ── */
  aglanceBestForA?: string;
  aglanceBestForB?: string;
  aglanceBudget?: string;
  aglanceRisk?: string;
  aglanceDefaultLabel?: string;
  aglanceLevel?: string;
  aglanceHeroPromise?: string;
  aglanceHeroBrief?: string;   // short editorial context paragraph below the subtitle
  aglancePositionA?: string;
  aglancePositionB?: string;
  aglanceContract?: string;
  /* ── Verdict card content (2-card layout) ── */
  verdictCardTitleA?: string; verdictCardTitleAEn?: string;
  verdictCardTitleB?: string; verdictCardTitleBEn?: string;
  verdictCardTextA?: string; verdictCardTextAEn?: string;
  verdictCardTextB?: string; verdictCardTextBEn?: string;
  verdictWarning?: string; verdictWarningEn?: string;
  /* ── Quick decision tree (hero) ── */
  quickDecisionTree?: Array<{condition: string; conditionEn: string; answer: string; answerEn: string}>;
  /* ── Section intro overrides ── */
  criteriaIntro?: string; criteriaIntroEn?: string;
  featuresIntro?: string; featuresIntroEn?: string;
  tippingIntro?: string; tippingIntroEn?: string;
  risksIntro?: string; risksIntroEn?: string;
  faqIntro?: string; faqIntroEn?: string;
  /* ── Alternatives + FAQ ── */
  alternatives: CompareAlt[];
  faq: CompareFaqItem[];
}

interface BattleFit {
  fit: string;
  reason: string;
}
interface BattleUseCaseScore {
  useCase: string;
  toolA: BattleFit;
  toolB: BattleFit;
  winner: "toolA" | "toolB" | "tie" | "depends";
  tooltrimDecision: string;
}
interface BattleRawData {
  slug: string;
  checkedAt?: string;
  lastUpdatedAt?: string;
  tooltrimAtAGlance?: {
    defaultChoice?: string;
    defaultChoiceLabel?: string;
    bestForToolA?: string;
    bestForToolB?: string;
    budgetReality?: string;
    budgetShort?: string;
    complexity?: string;
    complexityLabel?: string;
    mainRisk?: string;
    decisionSummary?: string;
    heroPromise?: string;
    heroBrief?: string;         // editorial context paragraph shown below the subtitle
    heroPositionA?: string;
    heroPositionB?: string;
    heroContract?: string;
    /* ── Verdict card overrides ── */
    verdictCardTitleA?: string;   // card title for toolA choice card (e.g. "Le choix polyvalent")
    verdictCardTitleB?: string;   // card title for toolB choice card
    verdictCardTextA?: string;    // card body for toolA (1 short sentence)
    verdictCardTextB?: string;    // card body for toolB
    verdictWarning?: string;      // full-width warning: don't pay for both
  };
  verdict?: {
    summary?: string;
    chooseAIf?: string[];
    chooseBIf?: string[];
    avoidAIf?: string[];
    avoidBIf?: string[];
    avoidBothIf?: string[];
    finalRecommendation?: string;
  };
  pricingComparison?: {
    entryLevel?: { toolA?: string; toolB?: string };
    freePlanReality?: { toolA?: string; toolB?: string };
    whenPaidBecomesNecessary?: { toolA?: string; toolB?: string };
    hiddenCosts?: { toolA?: string; toolB?: string };
    costRecommendations?: {
      freePlan?: string;
      whenPaying?: string;
      hiddenCost?: string;
    };
    tooltrimNote?: string;
  };
  tools: {
    toolA: {
      name: string;
      coreStrengths?: string[];
      coreLimits?: string[];
      freePlan?: { summary?: string };
      paidPlans?: Array<{ name: string; priceMonthly: number | null; currency: string; billingUnit?: string }>;
    };
    toolB: {
      name: string;
      coreStrengths?: string[];
      coreLimits?: string[];
      freePlan?: { summary?: string };
      paidPlans?: Array<{ name: string; priceMonthly: number | null; currency: string; billingUnit?: string }>;
    };
  };
  comparison: {
    falseSimilarity?: string;
    mainDifference: string;
    decisionSummary: string;
    finalRecommendation?: string;
    chooseAIf: string[];
    chooseBIf: string[];
    avoidBothIf?: string[];
    scoreByUseCase?: BattleUseCaseScore[];
    decisiveCriteria?: Array<{
      label: string;
      toolA: string;
      toolB: string;
      decision: string;
    }>;
    tippingPoint?: {
      defaultPosition?: string;
      switchWhen?: string;
      keepBothIf?: string;
      warning?: string;
      examples?: string[];
    };
    costReality?: {
      toolA?: {
        freePlanReality?: string;
        whenPaidBecomesNecessary?: string;
        hiddenCost?: string;
        pricingRisk?: string;
      };
      toolB?: {
        freePlanReality?: string;
        whenPaidBecomesNecessary?: string;
        hiddenCost?: string;
        pricingRisk?: string;
      };
      duplicateCostWarning?: string;
      tooltrimNote?: string;
    };
    pitfalls?: Array<{
      title: string;
      consequence: string;
      recommendation: string;
    }>;
  };
  comparisonRows?: Array<{
    criterion: string;
    toolA: BattleRowCellValue;
    toolB: BattleRowCellValue;
    tooltrimDecision: string;
    showInMainTable?: boolean;
  }>;
  related?: {
    alternatives?: Array<string | { name: string; reason?: string; reasonEn?: string }>;
    otherComparisons?: string[];
  };
  faq?: Array<{
    question: string;
    answer: string;
  }>;
}

// Les fichiers comparison-battles/*.json sont en francais et n'ont aucun champ
// *En. Cette fonction renvoyait la valeur telle quelle : les pages anglaises
// servaient donc leur accroche, leur difference de fond et leurs arbitrages
// « Choose X if… » en francais. Elle consulte maintenant une table de
// traduction, et retombe sur le francais pour ce qui n'y figure pas encore.
function asEnglishCopy(value: string): string {
  return translateBattleCopy(value);
}
function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
function getBattleWinner(decision: string, toolAName: string, toolBName: string): CompareTableRow["winner"] {
  const normalized = decision.toLowerCase();
  const hasA = normalized.includes(toolAName.toLowerCase());
  const hasB = normalized.includes(toolBName.toLowerCase());
  if (hasA && !hasB) return "A";
  if (hasB && !hasA) return "B";
  return "tie";
}
function formatPlanSummary(tool: BattleRawData["tools"]["toolA"]): string {
  const free = tool.freePlan?.summary || "Plan gratuit ou prix à vérifier selon volume.";
  const firstPaid = tool.paidPlans?.find((plan) => plan.priceMonthly && plan.priceMonthly > 0);
  if (!firstPaid) return free;
  return `${free} Premier plan payant : ${firstPaid.priceMonthly} ${firstPaid.currency}/mois.`;
}
function buildBattleEditorialContent(data: BattleRawData): CompareEditorialContent {
  const toolAName = data.tools.toolA.name;
  const toolBName = data.tools.toolB.name;
  const comparison = data.comparison;
  const avoidBoth = comparison.avoidBothIf?.[0] || "Aucun des deux si le besoin principal n'est pas encore récurrent.";
  const scoreCriteria = comparison.scoreByUseCase?.length
    ? comparison.scoreByUseCase.map((score) => ({
        title: score.useCase,
        toolA: score.toolA.reason,
        toolB: score.toolB.reason,
        decision: score.tooltrimDecision,
      }))
    : (comparison.decisiveCriteria || []).map((c) => ({
        title: c.label,
        toolA: c.toolA,
        toolB: c.toolB,
        decision: c.decision,
      }));
  const tableRows = (data.comparisonRows || [])
    .filter((row) => row.showInMainTable !== false)
    .slice(0, 8)
    .map((row) => {
      const winner = getBattleWinner(row.tooltrimDecision, toolAName, toolBName);
      const aTitle = cellTitle(row.toolA);
      const aNoteRaw = cellNote(row.toolA);
      const bTitle = cellTitle(row.toolB);
      const bNoteRaw = cellNote(row.toolB);
      return {
        criterion: row.criterion,
        criterionEn: asEnglishCopy(row.criterion),
        toolA: aTitle,
        toolAEn: asEnglishCopy(aTitle),
        toolANote: aNoteRaw,
        toolANoteEn: aNoteRaw ? asEnglishCopy(aNoteRaw) : undefined,
        toolB: bTitle,
        toolBEn: asEnglishCopy(bTitle),
        toolBNote: bNoteRaw,
        toolBNoteEn: bNoteRaw ? asEnglishCopy(bNoteRaw) : undefined,
        winner,
        verdictLabel: row.tooltrimDecision,
        verdictLabelEn: asEnglishCopy(row.tooltrimDecision),
      };
    });
  const fallbackRows = scoreCriteria.slice(0, 8).map((criterion) => {
    const winner = getBattleWinner(criterion.decision, toolAName, toolBName);
    return {
      criterion: criterion.title,
      criterionEn: asEnglishCopy(criterion.title),
      toolA: criterion.toolA,
      toolAEn: asEnglishCopy(criterion.toolA),
      toolB: criterion.toolB,
      toolBEn: asEnglishCopy(criterion.toolB),
      winner,
      verdictLabel: criterion.decision,
      verdictLabelEn: asEnglishCopy(criterion.decision),
    };
  });
  const cost = comparison.costReality;
  const pc = data.pricingComparison;
  const verd = data.verdict;
  const aglance = data.tooltrimAtAGlance;
  const tipping = comparison.tippingPoint;
  const alternatives = (data.related?.alternatives || []).slice(0, 6);

  return {
    checkedAt: data.checkedAt,
    framing: comparison.falseSimilarity || comparison.mainDifference,
    framingEn: asEnglishCopy(comparison.falseSimilarity || comparison.mainDifference),
    verdictShort: verd?.summary || comparison.decisionSummary,
    verdictShortEn: asEnglishCopy(verd?.summary || comparison.decisionSummary),
    finalRecommendation: verd?.finalRecommendation || comparison.finalRecommendation || comparison.decisionSummary,
    finalRecommendationEn: asEnglishCopy(verd?.finalRecommendation || comparison.finalRecommendation || comparison.decisionSummary),
    quickVerdictA: (verd?.chooseAIf ?? comparison.chooseAIf).join(" "),
    quickVerdictAEn: (verd?.chooseAIf ?? comparison.chooseAIf).map(asEnglishCopy).join(" "),
    quickVerdictB: (verd?.chooseBIf ?? comparison.chooseBIf).join(" "),
    quickVerdictBEn: (verd?.chooseBIf ?? comparison.chooseBIf).map(asEnglishCopy).join(" "),
    quickVerdictAvoid: (verd?.avoidBothIf?.[0]) ?? avoidBoth,
    quickVerdictAvoidEn: asEnglishCopy((verd?.avoidBothIf?.[0]) ?? avoidBoth),
    toolADesc: data.tools.toolA.coreStrengths?.join(" ") || comparison.chooseAIf.join(" "),
    toolADescEn: asEnglishCopy(data.tools.toolA.coreStrengths?.join(" ") || comparison.chooseAIf.join(" ")),
    toolAUseCases: comparison.chooseAIf,
    toolAUseCasesEn: comparison.chooseAIf.map(asEnglishCopy),
    toolBDesc: data.tools.toolB.coreStrengths?.join(" ") || comparison.chooseBIf.join(" "),
    toolBDescEn: asEnglishCopy(data.tools.toolB.coreStrengths?.join(" ") || comparison.chooseBIf.join(" ")),
    toolBUseCases: comparison.chooseBIf,
    toolBUseCasesEn: comparison.chooseBIf.map(asEnglishCopy),
    tableRows: tableRows.length > 0 ? tableRows : fallbackRows,
    prosA: data.tools.toolA.coreStrengths?.slice(0, 4) || comparison.chooseAIf,
    prosAEn: (data.tools.toolA.coreStrengths?.slice(0, 4) || comparison.chooseAIf).map(asEnglishCopy),
    limitsA: data.tools.toolA.coreLimits?.slice(0, 4) || [],
    limitsAEn: (data.tools.toolA.coreLimits?.slice(0, 4) || []).map(asEnglishCopy),
    prosB: data.tools.toolB.coreStrengths?.slice(0, 4) || comparison.chooseBIf,
    prosBEn: (data.tools.toolB.coreStrengths?.slice(0, 4) || comparison.chooseBIf).map(asEnglishCopy),
    limitsB: data.tools.toolB.coreLimits?.slice(0, 4) || [],
    limitsBEn: (data.tools.toolB.coreLimits?.slice(0, 4) || []).map(asEnglishCopy),
    decisionRows: [
      ...comparison.chooseAIf.slice(0, 3).map((context) => ({ context, contextEn: asEnglishCopy(context), choice: toolAName, choiceEn: toolAName })),
      ...comparison.chooseBIf.slice(0, 3).map((context) => ({ context, contextEn: asEnglishCopy(context), choice: toolBName, choiceEn: toolBName })),
    ],
    decisiveCriteria: scoreCriteria.slice(0, 6).map((criterion) => ({
      title: criterion.title,
      titleEn: asEnglishCopy(criterion.title),
      toolA: criterion.toolA,
      toolAEn: asEnglishCopy(criterion.toolA),
      toolB: criterion.toolB,
      toolBEn: asEnglishCopy(criterion.toolB),
      decision: criterion.decision,
      decisionEn: asEnglishCopy(criterion.decision),
    })),
    tippingPoint: {
      title: "Le seuil de bascule",
      titleEn: "The tipping point",
      defaultChoice: tipping?.defaultPosition || comparison.decisionSummary,
      defaultChoiceEn: asEnglishCopy(tipping?.defaultPosition || comparison.decisionSummary),
      switchWhen: tipping?.switchWhen || comparison.mainDifference,
      switchWhenEn: asEnglishCopy(tipping?.switchWhen || comparison.mainDifference),
      signals: [tipping?.keepBothIf, tipping?.warning, ...(tipping?.examples || [])].filter((item): item is string => Boolean(item)).slice(0, 5),
      signalsEn: [tipping?.keepBothIf, tipping?.warning, ...(tipping?.examples || [])].filter((item): item is string => Boolean(item)).slice(0, 5).map(asEnglishCopy),
    },
    costReality: [
      {
        label: "Plan gratuit",
        labelEn: "Free plan",
        toolA: pc?.freePlanReality?.toolA || cost?.toolA?.freePlanReality || data.tools.toolA.freePlan?.summary || "À vérifier selon volume.",
        toolAEn: asEnglishCopy(pc?.freePlanReality?.toolA || cost?.toolA?.freePlanReality || data.tools.toolA.freePlan?.summary || "Check by volume."),
        toolB: pc?.freePlanReality?.toolB || cost?.toolB?.freePlanReality || data.tools.toolB.freePlan?.summary || "À vérifier selon volume.",
        toolBEn: asEnglishCopy(pc?.freePlanReality?.toolB || cost?.toolB?.freePlanReality || data.tools.toolB.freePlan?.summary || "Check by volume."),
        recommendation: pc?.costRecommendations?.freePlan || "Le gratuit suffit pour tester si le besoin reste ponctuel et sans volume client.",
        recommendationEn: asEnglishCopy(pc?.costRecommendations?.freePlan || "Free is enough to test when the need stays occasional and low volume."),
      },
      {
        label: "Quand payer",
        labelEn: "When to pay",
        toolA: pc?.whenPaidBecomesNecessary?.toolA || cost?.toolA?.whenPaidBecomesNecessary || formatPlanSummary(data.tools.toolA),
        toolAEn: asEnglishCopy(pc?.whenPaidBecomesNecessary?.toolA || cost?.toolA?.whenPaidBecomesNecessary || formatPlanSummary(data.tools.toolA)),
        toolB: pc?.whenPaidBecomesNecessary?.toolB || cost?.toolB?.whenPaidBecomesNecessary || formatPlanSummary(data.tools.toolB),
        toolBEn: asEnglishCopy(pc?.whenPaidBecomesNecessary?.toolB || cost?.toolB?.whenPaidBecomesNecessary || formatPlanSummary(data.tools.toolB)),
        recommendation: pc?.costRecommendations?.whenPaying || "Passe au payant quand la limite bloque un usage hebdomadaire clair.",
        recommendationEn: asEnglishCopy(pc?.costRecommendations?.whenPaying || "Move to paid when a limit blocks a clear weekly use."),
      },
      {
        label: "Coût caché",
        labelEn: "Hidden cost",
        toolA: pc?.hiddenCosts?.toolA || cost?.toolA?.hiddenCost || cost?.toolA?.pricingRisk || "Temps de setup et maintenance.",
        toolAEn: asEnglishCopy(pc?.hiddenCosts?.toolA || cost?.toolA?.hiddenCost || cost?.toolA?.pricingRisk || "Setup and maintenance time."),
        toolB: pc?.hiddenCosts?.toolB || cost?.toolB?.hiddenCost || cost?.toolB?.pricingRisk || "Temps de setup et maintenance.",
        toolBEn: asEnglishCopy(pc?.hiddenCosts?.toolB || cost?.toolB?.hiddenCost || cost?.toolB?.pricingRisk || "Setup and maintenance time."),
        recommendation: pc?.costRecommendations?.hiddenCost || "Surveille surtout le temps de setup, les doublons et la maintenance.",
        recommendationEn: asEnglishCopy(pc?.costRecommendations?.hiddenCost || "Watch setup time, duplicates, and maintenance first."),
      },
    ],
    tooltrimRisks: (comparison.pitfalls || []).map((pitfall) => ({
      mistake: pitfall.title,
      mistakeEn: asEnglishCopy(pitfall.title),
      consequence: pitfall.consequence,
      consequenceEn: asEnglishCopy(pitfall.consequence),
      recommendation: pitfall.recommendation,
      recommendationEn: asEnglishCopy(pitfall.recommendation),
    })),
    profiles: [],
    pricingFraming: pc?.tooltrimNote || cost?.tooltrimNote || comparison.mainDifference,
    pricingFramingEn: asEnglishCopy(pc?.tooltrimNote || cost?.tooltrimNote || comparison.mainDifference),
    pricingToolANotes: pc?.entryLevel?.toolA || formatPlanSummary(data.tools.toolA),
    pricingToolANotesEn: asEnglishCopy(pc?.entryLevel?.toolA || formatPlanSummary(data.tools.toolA)),
    pricingToolBNotes: pc?.entryLevel?.toolB || formatPlanSummary(data.tools.toolB),
    pricingToolBNotesEn: asEnglishCopy(pc?.entryLevel?.toolB || formatPlanSummary(data.tools.toolB)),
    pricingReco: cost?.duplicateCostWarning || pc?.tooltrimNote || "Vérifier le coût réel selon volume, sièges et usage hebdomadaire.",
    pricingRecoEn: asEnglishCopy(cost?.duplicateCostWarning || pc?.tooltrimNote || "Check real cost by volume, seats, and weekly usage."),
    /* ── Structured verdict bullet lists ── */
    chooseAIfList: verd?.chooseAIf ?? comparison.chooseAIf,
    chooseBIfList: verd?.chooseBIf ?? comparison.chooseBIf,
    avoidAIfList: verd?.avoidAIf ?? [],
    avoidBIfList: verd?.avoidBIf ?? [],
    avoidBothIfList: verd?.avoidBothIf ?? comparison.avoidBothIf ?? [],
    /* ── Hero signal overrides from tooltrimAtAGlance ── */
    aglanceBestForA: aglance?.bestForToolA,
    aglanceBestForB: aglance?.bestForToolB,
    aglanceBudget: aglance?.budgetShort,
    aglanceRisk: aglance?.mainRisk,
    aglanceDefaultLabel: aglance?.defaultChoiceLabel,
    aglanceLevel: aglance?.complexityLabel,
    aglanceHeroPromise: aglance?.heroPromise,
    aglanceHeroBrief: aglance?.heroBrief,
    aglancePositionA: aglance?.heroPositionA,
    aglancePositionB: aglance?.heroPositionB,
    aglanceContract: aglance?.heroContract,
    /* ── Verdict card fields — explicit overrides first, then first decisive sentence ── */
    verdictCardTitleA: aglance?.verdictCardTitleA,
    verdictCardTitleAEn: asEnglishCopy(aglance?.verdictCardTitleA || ""),
    verdictCardTitleB: aglance?.verdictCardTitleB,
    verdictCardTitleBEn: asEnglishCopy(aglance?.verdictCardTitleB || ""),
    verdictCardTextA: aglance?.verdictCardTextA || verd?.chooseAIf?.[0] || comparison.chooseAIf[0],
    verdictCardTextAEn: asEnglishCopy(aglance?.verdictCardTextA || verd?.chooseAIf?.[0] || comparison.chooseAIf[0]),
    verdictCardTextB: aglance?.verdictCardTextB || verd?.chooseBIf?.[0] || comparison.chooseBIf[0],
    verdictCardTextBEn: asEnglishCopy(aglance?.verdictCardTextB || verd?.chooseBIf?.[0] || comparison.chooseBIf[0]),
    verdictWarning: aglance?.verdictWarning || verd?.avoidBothIf?.[0] || comparison.avoidBothIf?.[0] || "Garde les deux uniquement si les usages sont vraiment distincts.",
    verdictWarningEn: asEnglishCopy(aglance?.verdictWarning || verd?.avoidBothIf?.[0] || comparison.avoidBothIf?.[0] || "Keep both only if the use cases are genuinely distinct."),
    alternatives: alternatives.map((alt) => {
      const name = typeof alt === "string" ? alt : alt.name;
      const reason = typeof alt === "object" && alt.reason
        ? alt.reason
        : "Option proche à regarder si le duel ne colle pas à ton usage.";
      const reasonEn = typeof alt === "object" && alt.reasonEn
        ? alt.reasonEn
        : "Nearby option to check if this battle does not fit your use case.";
      return { slug: slugifyName(name), name, reason, reasonEn };
    }),
    faq: (data.faq || []).map((item) => ({
      q: item.question,
      qEn: asEnglishCopy(item.question),
      a: item.answer,
      aEn: asEnglishCopy(item.answer),
    })),
  };
}

/* ─── Notion vs Airtable editorial content ───────────────────────────────── */
const NOTION_VS_AIRTABLE: CompareEditorialContent = {
  framing:
    "Deux outils puissants, deux logiques très différentes : Notion organise l'information, Airtable structure les données.",
  framingEn:
    "Two powerful tools, two very different logics: Notion organizes information, Airtable structures data.",

  verdictShort:
    "Choisis Notion si tu veux centraliser notes, docs, projets et contenus. Choisis Airtable si tu dois gérer des bases de données, des vues, des statuts ou des workflows plus structurés.",
  verdictShortEn:
    "Choose Notion if you want to centralize notes, docs, projects and content. Choose Airtable if you need to manage databases, views, statuses or more structured workflows.",
  finalRecommendation:
    "Pour un freelance solo, ToolTrim recommande Notion par défaut. Airtable devient meilleur quand la donnée, les vues et les statuts pilotent vraiment le workflow.",
  finalRecommendationEn:
    "For a solo freelancer, ToolTrim recommends Notion by default. Airtable becomes better when data, views, and statuses truly drive the workflow.",

  quickVerdictA:
    "Tu veux un espace flexible pour écrire, organiser, documenter et gérer des projets légers.",
  quickVerdictAEn:
    "You want a flexible space to write, organize, document and manage lightweight projects.",
  quickVerdictB:
    "Tu veux structurer des données, créer des vues, filtrer, automatiser et piloter des workflows.",
  quickVerdictBEn:
    "You want to structure data, create views, filter, automate and drive workflows.",
  quickVerdictAvoid:
    "Tu cherches un outil simple pour une seule tâche : les deux peuvent devenir trop lourds si le besoin est mal cadré.",
  quickVerdictAvoidEn:
    "You are looking for a simple single-task tool: both can become too heavy if the need is poorly scoped.",

  /* ── Tool overview ── */
  toolADesc:
    "Notion sert à organiser l'information : notes, documents, projets, contenus et bases simples. C'est un espace flexible qui centralise tout ce qu'une équipe ou un individu a besoin de savoir.",
  toolADescEn:
    "Notion is for organizing information: notes, documents, projects, content and simple databases. It's a flexible space that centralizes everything a team or individual needs to know.",
  toolAUseCases: [
    "Documentation et wiki interne",
    "Notes et organisation personnelle",
    "Gestion de projets légère",
    "Calendrier éditorial et contenus",
    "Briefs et livrables clients",
  ],
  toolAUseCasesEn: [
    "Documentation and internal wiki",
    "Notes and personal organization",
    "Lightweight project management",
    "Editorial calendar and content",
    "Client briefs and deliverables",
  ],
  toolBDesc:
    "Airtable sert à structurer des données : bases, vues filtrées, statuts, automatisations et workflows opérationnels. C'est un outil plus puissant que Notion pour gérer des volumes de données ou des process complexes.",
  toolBDescEn:
    "Airtable is for structuring data: databases, filtered views, statuses, automations and operational workflows. It's more powerful than Notion for managing data volumes or complex processes.",
  toolBUseCases: [
    "Bases de données structurées",
    "Vues filtrées et kanban",
    "Suivi opérationnel et statuts",
    "Automatisations de process",
    "Reporting et pipelines",
  ],
  toolBUseCasesEn: [
    "Structured databases",
    "Filtered views and kanban",
    "Operational tracking and statuses",
    "Process automations",
    "Reporting and pipelines",
  ],

  tableRows: [
    { criterion: "Organisation personnelle", criterionEn: "Personal organization",
      toolA: "Excellent", toolAEn: "Excellent",
      toolB: "Possible, mais limité", toolBEn: "Possible, but limited",
      winner: "A", verdictLabel: "Notion", verdictLabelEn: "Notion" },
    { criterion: "Documentation", criterionEn: "Documentation",
      toolA: "Très fort", toolAEn: "Very strong",
      toolB: "Possible, moins naturel", toolBEn: "Possible, less natural",
      winner: "A", verdictLabel: "Notion", verdictLabelEn: "Notion" },
    { criterion: "Gestion de projet légère", criterionEn: "Lightweight project mgmt",
      toolA: "Très bon", toolAEn: "Very good",
      toolB: "Bon", toolBEn: "Good",
      winner: "A", verdictLabel: "Notion", verdictLabelEn: "Notion" },
    { criterion: "Base de données structurée", criterionEn: "Structured database",
      toolA: "Moyen", toolAEn: "Average",
      toolB: "Excellent", toolBEn: "Excellent",
      winner: "B", verdictLabel: "Airtable", verdictLabelEn: "Airtable" },
    { criterion: "Automatisations", criterionEn: "Automations",
      toolA: "Limitées", toolAEn: "Limited",
      toolB: "Puissantes", toolBEn: "Powerful",
      winner: "B", verdictLabel: "Airtable", verdictLabelEn: "Airtable" },
    { criterion: "Collaboration équipe", criterionEn: "Team collaboration",
      toolA: "Bon", toolAEn: "Good",
      toolB: "Très bon", toolBEn: "Very good",
      winner: "B", verdictLabel: "Airtable", verdictLabelEn: "Airtable" },
    { criterion: "Templates disponibles", criterionEn: "Templates",
      toolA: "Très riche", toolAEn: "Very rich",
      toolB: "Bon", toolBEn: "Good",
      winner: "A", verdictLabel: "Notion", verdictLabelEn: "Notion" },
    { criterion: "Prise en main", criterionEn: "Learning curve",
      toolA: "Modérée", toolAEn: "Moderate",
      toolB: "Complexe", toolBEn: "Complex",
      winner: "A", verdictLabel: "Notion", verdictLabelEn: "Notion" },
    { criterion: "Scalabilité des données", criterionEn: "Data scalability",
      toolA: "Limitée", toolAEn: "Limited",
      toolB: "Bonne", toolBEn: "Good",
      winner: "B", verdictLabel: "Airtable", verdictLabelEn: "Airtable" },
    { criterion: "Budget solo / gratuit", criterionEn: "Solo / free budget",
      toolA: "Plan gratuit généreux", toolAEn: "Generous free plan",
      toolB: "Limites rapides", toolBEn: "Quick limitations",
      winner: "A", verdictLabel: "Notion", verdictLabelEn: "Notion" },
  ],

  /* ── Pros ── */
  prosA: [
    "Flexible et adaptable à presque tous les usages",
    "Excellent pour écrire, documenter et organiser des contenus",
    "Prise en main accessible avec de nombreux templates",
    "Plan gratuit généreux pour un usage solo ou une petite équipe",
  ],
  prosAEn: [
    "Flexible and adaptable to almost any use case",
    "Excellent for writing, documenting and organizing content",
    "Accessible onboarding with many templates",
    "Generous free plan for solo or small team use",
  ],
  prosB: [
    "Structure de données robuste avec liens entre tables",
    "Vues multiples puissantes : kanban, grille, galerie, formulaire",
    "Automatisations natives efficaces sur les plans payants",
    "Meilleur pour des workflows opérationnels à plusieurs",
  ],
  prosBEn: [
    "Robust data structure with table links",
    "Powerful multiple views: kanban, grid, gallery, form",
    "Effective native automations on paid plans",
    "Better for multi-person operational workflows",
  ],

  /* ── Limits ── */
  limitsA: [
    "Peut devenir un fourre-tout sans structure éditoriale claire",
    "Bases de données moins puissantes qu'un vrai outil de données",
    "Automatisations limitées selon le plan",
    "Risque de sur-documenter et de perdre du temps à organiser",
  ],
  limitsAEn: [
    "Can become a catch-all without clear editorial structure",
    "Databases less powerful than a dedicated data tool",
    "Automations limited depending on the plan",
    "Risk of over-documenting and spending time organizing",
  ],
  limitsB: [
    "Peut être trop structuré pour un usage simple",
    "Courbe d'apprentissage plus élevée que Notion",
    "Coût qui grimpe vite avec les workflows avancés",
    "Moins naturel pour écrire, documenter ou naviguer dans du texte",
  ],
  limitsBEn: [
    "Can be overly structured for simple use cases",
    "Steeper learning curve than Notion",
    "Costs escalate quickly with advanced workflows",
    "Less natural for writing, documenting or navigating text",
  ],

  /* ── Decision rows ── */
  decisionRows: [
    {
      context: "Ton besoin principal est d'écrire, documenter ou organiser de l'information",
      contextEn: "Your primary need is to write, document or organize information",
      choice: "Notion", choiceEn: "Notion",
    },
    {
      context: "Tu dois suivre des données, des statuts, des opérations ou des pipelines",
      contextEn: "You need to track data, statuses, operations or pipelines",
      choice: "Airtable", choiceEn: "Airtable",
    },
    {
      context: "Ton équipe a besoin de vues filtrées, formulaires et automatisations",
      contextEn: "Your team needs filtered views, forms and automations",
      choice: "Airtable", choiceEn: "Airtable",
    },
    {
      context: "Tu veux centraliser notes, idées, projets et contenus en un seul espace",
      contextEn: "You want to centralize notes, ideas, projects and content in one space",
      choice: "Notion", choiceEn: "Notion",
    },
    {
      context: "Tu cherches un outil simple pour une seule tâche ponctuelle",
      contextEn: "You need a simple tool for a single specific task",
      choice: "Aucun des deux — cherche une alternative plus légère",
      choiceEn: "Neither — look for a lighter alternative",
    },
  ],

  decisiveCriteria: [
    {
      title: "Structure des données",
      titleEn: "Data structure",
      toolA: "Notion suffit pour bases simples, contenus mixtes et suivi léger.",
      toolAEn: "Notion is enough for simple databases, mixed content, and light tracking.",
      toolB: "Airtable devient plus solide dès que relations, vues et statuts deviennent centraux.",
      toolBEn: "Airtable becomes stronger when relations, views, and statuses become central.",
      decision: "Airtable si la donnée pilote le workflow.",
      decisionEn: "Airtable if data drives the workflow.",
    },
    {
      title: "Documentation",
      titleEn: "Documentation",
      toolA: "Notion est plus naturel pour écrire, relier et partager des docs.",
      toolAEn: "Notion is more natural for writing, linking, and sharing docs.",
      toolB: "Airtable peut stocker du contexte, mais l'expérience reste moins éditoriale.",
      toolBEn: "Airtable can store context, but the experience is less editorial.",
      decision: "Notion si le contenu est le livrable principal.",
      decisionEn: "Notion if content is the main deliverable.",
    },
    {
      title: "Automatisation",
      titleEn: "Automation",
      toolA: "Notion couvre quelques automatisations, mais reste limité pour des process avancés.",
      toolAEn: "Notion covers some automation, but stays limited for advanced processes.",
      toolB: "Airtable est plus pertinent pour formulaires, vues, règles et opérations répétées.",
      toolBEn: "Airtable is more relevant for forms, views, rules, and repeated operations.",
      decision: "Airtable si l'opération doit se répéter chaque semaine.",
      decisionEn: "Airtable if the operation repeats every week.",
    },
    {
      title: "Coût réel",
      titleEn: "Real cost",
      toolA: "Le plan gratuit ou Plus suffit souvent longtemps pour un solo.",
      toolAEn: "The free or Plus plan is often enough for a solo user for a long time.",
      toolB: "Airtable devient vite payant dès que volume, collaborateurs ou automatisations augmentent.",
      toolBEn: "Airtable gets paid quickly when volume, collaborators, or automations increase.",
      decision: "Notion tant que le besoin reste personnel ou documentaire.",
      decisionEn: "Notion while the need stays personal or documentation-focused.",
    },
  ],

  tippingPoint: {
    title: "Le seuil de bascule",
    titleEn: "The tipping point",
    defaultChoice: "Choisis Notion par défaut si tu centralises surtout notes, docs, process et suivi léger.",
    defaultChoiceEn: "Choose Notion by default if you mostly centralize notes, docs, processes, and light tracking.",
    switchWhen: "Passe à Airtable quand tu gères plusieurs bases reliées, des vues par statut, des formulaires ou des automatisations récurrentes.",
    switchWhenEn: "Switch to Airtable when you manage several linked bases, status views, forms, or recurring automations.",
    signals: [
      "plus de 3 bases relationnelles",
      "plusieurs vues par équipe ou client",
      "statuts et automatisations au cœur du suivi",
      "volume de données trop lourd pour une page Notion",
    ],
    signalsEn: [
      "more than 3 relational bases",
      "several views by team or client",
      "statuses and automations drive tracking",
      "data volume too heavy for a Notion page",
    ],
  },

  costReality: [
    {
      label: "Coût affiché",
      labelEn: "Listed cost",
      toolA: "Gratuit puis 12€/mois/membre sur Plus.",
      toolAEn: "Free, then €12/month/member on Plus.",
      toolB: "Gratuit limité, puis 20€/mois/siège sur Team.",
      toolBEn: "Limited free plan, then €20/month/seat on Team.",
      recommendation: "Compare surtout le nombre de sièges et d'automatisations.",
      recommendationEn: "Compare seats and automations first.",
    },
    {
      label: "Plan gratuit",
      labelEn: "Free plan",
      toolA: "Souvent suffisant pour solo, docs et bases légères.",
      toolAEn: "Often enough for solo, docs, and light databases.",
      toolB: "Utile pour tester, mais vite limité par volume et collaboration.",
      toolBEn: "Useful for testing, but quickly limited by volume and collaboration.",
      recommendation: "Ne paie Airtable que si la structure apporte un vrai gain.",
      recommendationEn: "Only pay for Airtable if structure brings a real gain.",
    },
    {
      label: "Coût caché",
      labelEn: "Hidden cost",
      toolA: "Temps perdu si l'espace devient un fourre-tout.",
      toolAEn: "Lost time if the workspace becomes a catch-all.",
      toolB: "Temps de setup, nettoyage des champs et maintenance des vues.",
      toolBEn: "Setup time, field cleanup, and view maintenance.",
      recommendation: "Auditer dès que l'outil demande plus de maintenance que d'usage.",
      recommendationEn: "Audit as soon as the tool needs more maintenance than use.",
    },
  ],

  tooltrimRisks: [
    {
      mistake: "Confondre doc et base métier",
      mistakeEn: "Confusing docs and business databases",
      consequence: "Tu peux choisir Airtable pour écrire des docs, ou Notion pour piloter une donnée trop structurée.",
      consequenceEn: "You may choose Airtable for docs, or Notion for data that is too structured.",
      recommendation: "Pars du livrable principal : contenu ou donnée.",
      recommendationEn: "Start from the main deliverable: content or data.",
    },
    {
      mistake: "Payer Airtable trop tôt",
      mistakeEn: "Paying for Airtable too early",
      consequence: "Le coût grimpe avant que le workflow ne soit réellement stable.",
      consequenceEn: "Cost rises before the workflow is truly stable.",
      recommendation: "Teste d'abord le besoin sur un flux simple.",
      recommendationEn: "Test the need on a simple flow first.",
    },
    {
      mistake: "Garder les deux pour le même usage",
      mistakeEn: "Keeping both for the same use",
      consequence: "Les docs, statuts et bases se dupliquent vite.",
      consequenceEn: "Docs, statuses, and databases quickly duplicate.",
      recommendation: "Attribue un rôle unique à chaque outil ou coupe l'un des deux.",
      recommendationEn: "Give each tool a single role or cut one.",
    },
  ],

  profiles: [
    { persona: "Freelance créatif", personaEn: "Creative freelancer",
      choice: "Notion",
      reason: "Plus simple pour organiser contenus, notes, briefs, projets et livrables sans créer une architecture trop lourde.",
      reasonEn: "Simpler for organizing content, notes, briefs, projects and deliverables without creating overly heavy architecture.",
      limit: "Les bases de données Notion suffisent pour des listes simples, mais pas pour des workflows complexes.",
      limitEn: "Notion databases are fine for simple lists, but not for complex workflows." },
    { persona: "Consultant", personaEn: "Consultant",
      choice: "Notion",
      reason: "Gestion de mission, notes, docs et suivi client sans complexité excessive.",
      reasonEn: "Engagement management, notes, docs and client tracking without excessive complexity.",
      limit: "Dès que le nombre de clients et missions augmente, Airtable devient plus adapté pour le suivi structuré.",
      limitEn: "As clients and engagements grow, Airtable becomes more suitable for structured tracking." },
    { persona: "Ops / COO", personaEn: "Ops / COO",
      choice: "Airtable",
      reason: "Plus solide pour suivre des données, construire des vues, gérer des statuts et structurer des process.",
      reasonEn: "More robust for tracking data, building views, managing statuses and structuring processes.",
      limit: "Airtable monte vite en coût dès qu'on ajoute des collaborateurs ou des automatisations avancées.",
      limitEn: "Airtable costs escalate quickly when adding collaborators or advanced automations." },
    { persona: "Équipe produit", personaEn: "Product team",
      choice: "Airtable",
      reason: "Roadmap, tickets, vues kanban et données structurées pour piloter un produit en équipe.",
      reasonEn: "Roadmap, tickets, kanban views and structured data to manage a product as a team.",
      limit: "Pour la documentation technique et les specs, Notion reste plus adapté en parallèle.",
      limitEn: "For technical documentation and specs, Notion remains more suitable in parallel." },
    { persona: "Créateur de contenu", personaEn: "Content creator",
      choice: "Notion",
      reason: "Backlog éditorial, calendrier, recyclage et base de contenus centralisée.",
      reasonEn: "Editorial backlog, calendar, repurposing and centralized content base.",
      limit: "Pour gérer des commandes, des livrables multiples ou un suivi client structuré, Airtable prend le relais.",
      limitEn: "For managing orders, multiple deliverables or structured client tracking, Airtable takes over." },
    { persona: "Petite agence", personaEn: "Small agency",
      choice: "Airtable",
      reason: "Suivi clients, projets, statuts et reporting pour plusieurs personnes simultanément.",
      reasonEn: "Client tracking, projects, statuses and reporting for multiple people simultaneously.",
      limit: "Le coût par siège peut devenir élevé rapidement — vérifier le plan Team avant de s'engager.",
      limitEn: "Per-seat cost can rise quickly — check the Team plan before committing." },
  ],

  pricingFraming:
    "Notion peut être plus accessible si tu restes sur un usage personnel ou une petite équipe. Airtable peut devenir plus cher dès que les besoins de collaboration, d'automatisation ou de volume augmentent.",
  pricingFramingEn:
    "Notion can be more accessible if you stay on personal or small team use. Airtable can get expensive once collaboration, automation or volume needs grow.",

  pricingToolANotes:
    "Plan gratuit généreux pour usage personnel. Plan Plus à **12€/mois/membre**, Business à **18€/mois/membre**. Automatisations limitées sur le plan gratuit.",
  pricingToolANotesEn:
    "Generous free plan for personal use. Plus plan at **€12/month/member**, Business at **€18/month/member**. Automations limited on free plan.",

  pricingToolBNotes:
    "Plan gratuit limité rapidement (5 éditeurs, 1 000 enregistrements). Team à **20€/mois/siège**, Business à **45€/mois/siège**. Automatisations et vues avancées sur plans payants.",
  pricingToolBNotesEn:
    "Free plan hits limits quickly (5 editors, 1,000 records). Team at **€20/month/seat**, Business at **€45/month/seat**. Advanced automations and views on paid plans.",

  pricingReco:
    "Pour un solo ou une petite équipe ≤ 3 personnes : Notion est moins cher. Au-delà, comparer selon les usages réels.",
  pricingRecoEn:
    "For solo or small team ≤ 3 people: Notion is cheaper. Beyond that, compare based on actual use.",

  /* ── Structured verdict bullet lists ── */
  chooseAIfList: [
    "Documentation et wiki interne",
    "Notes et organisation personnelle",
    "Gestion de projets légère",
  ],
  chooseBIfList: [
    "Bases de données structurées et vues filtrées",
    "Automatisations de process",
    "Reporting et pipelines",
  ],
  avoidAIfList: [
    "Tu dois gérer des volumes de données ou des workflows complexes.",
  ],
  avoidBIfList: [
    "Tu cherches un espace d'écriture et d'organisation flexible.",
  ],
  avoidBothIfList: [
    "Tu cherches un outil simple pour une seule tâche : les deux peuvent devenir trop lourds.",
  ],
  /* ── Hero signal overrides ── */
  aglanceBestForA: "Docs, notes, wikis et projets légers",
  aglanceBestForB: "Bases de données, vues et workflows",
  aglanceBudget: "Notion moins cher pour solo/petite équipe",
  aglanceRisk: "Ne pas mélanger les deux rôles",
  aglanceDefaultLabel: "Notion par défaut pour centraliser",
  aglanceLevel: "Notion accessible, Airtable complexe",
  aglanceHeroPromise: "Un espace pour penser. Une base pour piloter.",
  aglancePositionA: "L'espace d'organisation",
  aglancePositionB: "La base de données",
  aglanceContract: "Ne choisis pas l'outil le plus complet. Choisis celui qui structure le livrable le plus central de ton travail.",

  alternatives: [
    { slug: "coda", name: "Coda", reason: "Entre document et base de données, souvent bon compromis entre les deux.", reasonEn: "Between document and database, often a good compromise between the two." },
    { slug: "clickup", name: "ClickUp", reason: "Plus orienté gestion de projet, avec vue tâches, sprints et reporting.", reasonEn: "More project-management oriented, with task view, sprints and reporting.", price: "Gratuit / 7€+/mois" },
    { slug: "google-sheets", name: "Google Sheets", reason: "Plus simple et gratuit pour des bases de données légères sans apprentissage.", reasonEn: "Simpler and free for lightweight databases without a learning curve.", price: "Gratuit" },
    { slug: "baserow", name: "Baserow", reason: "Alternative open-source orientée base de données, sans les coûts d'Airtable.", reasonEn: "Open-source database-focused alternative without Airtable's costs.", price: "Gratuit / 5€+/mois" },
    { slug: "trello", name: "Trello", reason: "Si le besoin est uniquement visuel et simple, Trello est plus léger.", reasonEn: "If the need is purely visual and simple, Trello is lighter.", price: "Gratuit / 5€+/mois" },
  ],

  faq: [
    { q: "Notion peut-il remplacer Airtable ?",
      qEn: "Can Notion replace Airtable?",
      a: "Oui, pour des besoins légers. Non, si tu dois gérer des données complexes, plusieurs vues filtrées et des automatisations avancées. Les bases de données Notion sont moins puissantes qu'Airtable dès que le volume ou la complexité augmente.",
      aEn: "Yes, for lightweight needs. No, if you need to manage complex data, multiple filtered views and advanced automations. Notion databases are less powerful than Airtable as volume or complexity grows." },
    { q: "Airtable est-il trop complexe pour un freelance ?",
      qEn: "Is Airtable too complex for a freelancer?",
      a: "Pour un freelance avec des besoins simples, oui. Airtable est mieux adapté dès que tu gères des données structurées, des statuts ou plusieurs projets en parallèle. Pour un usage solo simple, Notion ou même Google Sheets suffisent.",
      aEn: "For a freelancer with simple needs, yes. Airtable is better suited when you manage structured data, statuses or multiple parallel projects. For simple solo use, Notion or even Google Sheets are enough." },
    { q: "Lequel choisir pour une base client ?",
      qEn: "Which to choose for a client database?",
      a: "Airtable. Ses vues, filtres et liens entre tables le rendent bien plus adapté pour gérer des contacts, statuts, historiques et pipelines commerciaux.",
      aEn: "Airtable. Its views, filters and table links make it much more suited for managing contacts, statuses, histories and sales pipelines." },
    { q: "Lequel choisir pour écrire et documenter ?",
      qEn: "Which to choose for writing and documentation?",
      a: "Notion. L'éditeur est plus naturel, les docs plus lisibles, et la navigation dans l'information plus fluide. Airtable n'est pas conçu pour la documentation texte.",
      aEn: "Notion. The editor is more natural, documents are more readable, and navigating information is smoother. Airtable is not designed for text documentation." },
    { q: "Lequel est le plus économique ?",
      qEn: "Which is more economical?",
      a: "Notion sur le plan gratuit ou solo. Airtable devient plus cher rapidement dès que tu ajoutes des membres ou des automatisations. Pour une équipe de plus de 3 personnes, comparer les plans payants selon les usages réels.",
      aEn: "Notion on the free or solo plan. Airtable gets more expensive quickly once you add members or automations. For teams over 3 people, compare paid plans based on actual usage." },
  ],
};

/* ─── GitHub Copilot vs Grok Build (ex-Cursor) editorial content ─────────────
 * Rewritten on 29/12/2026: Cursor became Grok Build and both tools changed how they bill. Read that day:
 *   https://github.com/features/copilot/plans, https://docs.github.com/en/copilot/get-started/plans
 *   https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing
 *   https://docs.github.com/en/copilot/how-tos/manage-your-account/manage-policies (training)
 *   https://docs.grok.com/x-subscription/pricing, …/usage-limits, …/spending-caps
 *   https://docs.grok.com/build/agents-window/models-and-pricing, …/integrations/jetbrains, …/bugbot, …/rules
 *   https://docs.grok.com/build/agents-window/help/security-and-privacy/privacy, …/getting-started/migrate-vscode
 */
const GITHUB_COPILOT_VS_CURSOR: CompareEditorialContent = {
  checkedAt: "2026-12-29",
  framing:
    "Cursor s'appelle maintenant Grok Build, et le calcul a changé. Copilot s'ajoute à ton éditeur et ses crédits servent aussi à Claude et GPT. Grok Build est un éditeur entier, dont l'abonnement couvre surtout les modèles Grok.",
  framingEn:
    "Cursor is now called Grok Build, and the math has changed. Copilot adds to your editor, and its credits also cover Claude and GPT. Grok Build is a full editor whose subscription mostly covers Grok models.",

  aglanceHeroBrief:
    "Tu codes avec Claude ou GPT : commence par Copilot, ils puisent dans ses crédits inclus. Les modèles Grok te vont et tu acceptes un nouvel éditeur : essaie Grok Build, l'ancien Cursor.",

  verdictShort:
    "Tu veux garder ton éditeur, ou coder avec Claude et GPT ? Copilot. Tu veux un éditeur pensé autour d'un agent, et les modèles Grok te suffisent ? Grok Build.",
  verdictShortEn:
    "Want to keep your editor, or code with Claude and GPT? Copilot. Want an editor built around an agent, and happy with Grok models? Grok Build.",

  finalRecommendation:
    "Commence par Copilot Pro : il reste dans ton éditeur et ses crédits couvrent plusieurs familles de modèles. Passe à Grok Build si tu délègues souvent des changements sur plusieurs fichiers et que les modèles Grok te conviennent. Ne le prends pas pour remplacer Claude ou ChatGPT : ces modèles s'y paient en plus.",
  finalRecommendationEn:
    "Start with Copilot Pro: it stays in your editor and its credits cover several model families. Move to Grok Build if you often hand over changes across several files and Grok models suit you. Don't take it to replace Claude or ChatGPT: those models are paid on top.",

  quickVerdictA:
    "Tu tiens à ton éditeur, tu travailles sur GitHub, ou tu veux Claude et GPT sans ouvrir un second compte.",
  quickVerdictAEn:
    "You like your editor, you work on GitHub, or you want Claude and GPT without opening a second account.",
  quickVerdictB:
    "Tu acceptes de changer d'éditeur, tu confies souvent des changements à un agent, et les modèles Grok te suffisent.",
  quickVerdictBEn:
    "You are fine with changing editors, you often hand changes to an agent, and Grok models are enough for you.",
  quickVerdictAvoid:
    "Ton contrat interdit d'envoyer du code vers un service en ligne. Les deux envoient des extraits de ton projet à des modèles hébergés.",
  quickVerdictAvoidEn:
    "Your contract forbids sending code to an online service. Both send parts of your project to hosted models.",

  verdictCardTitleA: "Dans ton éditeur",
  verdictCardTitleAEn: "Inside your editor",
  verdictCardTextA:
    "Tu gardes tes habitudes, et les crédits du mois servent à plusieurs modèles.",
  verdictCardTextAEn:
    "You keep your habits, and the month's credits work with several models.",
  verdictCardTitleB: "Un éditeur autour de l'agent",
  verdictCardTitleBEn: "An editor around the agent",
  verdictCardTextB:
    "Tu délègues une tâche entière, puis tu relis les changements dans les fichiers.",
  verdictCardTextBEn:
    "You hand over a whole task, then review the changes in the files.",
  verdictWarning:
    "Tu paies déjà Claude ou ChatGPT pour coder ? Grok Build ne les remplace plus. Claude et GPT demandent son plan Premium à 30 $/mois, et se paient en plus au prix de leur API.",
  verdictWarningEn:
    "Already paying for Claude or ChatGPT to code? Grok Build no longer replaces them. Claude and GPT need its Premium plan at $30/mo, and are paid on top at their API price.",

  toolADesc:
    "Copilot s'installe dans VS Code, Visual Studio, JetBrains, Xcode ou Eclipse. Il complète ton code, répond à tes questions et peut mener une tâche en mode agent. Pro coûte 10 $/mois et comprend 15 $ de crédits. La complétion n'en consomme pas ; les agents et les relectures, si.",
  toolADescEn:
    "Copilot installs in VS Code, Visual Studio, JetBrains, Xcode or Eclipse. It completes your code, answers questions and can run a task in agent mode. Pro costs $10/mo and includes $15 of credits. Completion uses none; agents and reviews do.",
  toolAUseCases: [
    "Compléter ton code sans quitter ton éditeur",
    "Confier un ticket GitHub et recevoir une pull request à relire",
    "Faire relire une pull request avant de la fusionner",
    "Changer de modèle selon la tâche, Claude et GPT compris",
    "Travailler sur JetBrains, Visual Studio ou Xcode",
  ],
  toolAUseCasesEn: [
    "Complete your code without leaving your editor",
    "Hand over a GitHub issue and get a pull request to review",
    "Have a pull request reviewed before you merge it",
    "Switch models by task, Claude and GPT included",
    "Work in JetBrains, Visual Studio or Xcode",
  ],

  toolBDesc:
    "Grok Build est le nouveau nom de Cursor : un éditeur basé sur VS Code, avec un agent au centre. Tu décris une tâche, il modifie les fichiers et tu relis. Plus coûte 8 $/mois avec les modèles Grok et Composer. Les agents en ligne et les modèles tiers commencent à Premium, à 30 $/mois.",
  toolBDescEn:
    "Grok Build is the new name of Cursor: an editor built on VS Code, with an agent at the centre. You describe a task, it edits the files and you review. Plus costs $8/mo with Grok and Composer models. Cloud agents and third-party models start at Premium, $30/mo.",
  toolBUseCases: [
    "Décrire une fonction et relire les changements dans plusieurs fichiers",
    "Préparer un plan avec l'agent avant d'écrire du code",
    "Lancer un agent en ligne pendant que tu fais autre chose, dès Premium",
    "Faire relire tes pull requests par Bugbot, dès Premium",
    "Garder tes réglages VS Code dans un éditeur centré sur l'agent",
  ],
  toolBUseCasesEn: [
    "Describe a feature and review the changes across several files",
    "Prepare a plan with the agent before writing code",
    "Run a cloud agent while you do something else, from Premium up",
    "Have Bugbot review your pull requests, from Premium up",
    "Keep your VS Code settings in an editor centred on the agent",
  ],

  tableRows: [
    { criterion: "Éditeurs", criterionEn: "Editors",
      toolA: "VS Code, Visual Studio, JetBrains, Xcode, Eclipse", toolAEn: "VS Code, Visual Studio, JetBrains, Xcode, Eclipse",
      toolB: "Son propre éditeur ; agent aussi dans JetBrains, avec un plan payant", toolBEn: "Its own editor; agent also in JetBrains, on a paid plan",
      winner: "A", verdictLabel: "Copilot", verdictLabelEn: "Copilot" },
    { criterion: "Travail de l'agent", criterionEn: "Agent work",
      toolA: "Mode agent dans l'éditeur, agent en ligne lié à GitHub", toolAEn: "Agent mode in the editor, cloud agent tied to GitHub",
      toolB: "Éditeur construit autour de l'agent", toolBEn: "Editor built around the agent",
      winner: "B", verdictLabel: "Grok Build", verdictLabelEn: "Grok Build" },
    { criterion: "Premier prix", criterionEn: "Entry price",
      toolA: "Pro à 10 $/mois", toolAEn: "Pro at $10/mo",
      toolB: "Plus à 8 $/mois", toolBEn: "Plus at $8/mo",
      winner: "B", verdictLabel: "Grok Build", verdictLabelEn: "Grok Build" },
    { criterion: "Claude et GPT", criterionEn: "Claude and GPT",
      toolA: "Payés avec les crédits inclus", toolAEn: "Paid with the included credits",
      toolB: "En plus, dès Premium à 30 $/mois", toolBEn: "On top, from Premium at $30/mo",
      winner: "A", verdictLabel: "Copilot", verdictLabelEn: "Copilot" },
    { criterion: "Code et entraînement", criterionEn: "Code and training",
      toolA: "Utilisé par défaut en individuel, à désactiver", toolAEn: "Used by default on individual plans, can be turned off",
      toolB: "Privacy Mode à activer en individuel", toolBEn: "Privacy Mode to turn on for individuals",
      winner: "tie", verdictLabel: "Égalité", verdictLabelEn: "Tie" },
    { criterion: "Prise en main", criterionEn: "Setup",
      toolA: "Une extension à ajouter", toolAEn: "An extension to add",
      toolB: "Un éditeur à installer, réglages VS Code importables", toolBEn: "An editor to install, VS Code settings can be imported",
      winner: "A", verdictLabel: "Copilot", verdictLabelEn: "Copilot" },
  ],

  prosA: [
    "S'ajoute à l'éditeur que tu utilises déjà",
    "Les crédits inclus servent à plusieurs familles de modèles",
    "La complétion ne consomme pas de crédits",
    "Travaille directement avec les tickets et pull requests GitHub",
  ],
  prosAEn: [
    "Adds to the editor you already use",
    "Included credits work with several model families",
    "Completion uses no credits",
    "Works directly with GitHub issues and pull requests",
  ],
  limitsA: [
    "Les agents et les relectures vident les crédits du mois",
    "Les modèles les plus avancés, dont Opus, demandent Pro+ à 39 $/mois",
    "En individuel, tes échanges peuvent entraîner les modèles si tu ne le refuses pas",
  ],
  limitsAEn: [
    "Agents and reviews drain the month's credits",
    "The most advanced models, including Opus, need Pro+ at $39/mo",
    "On individual plans, your interactions can train models unless you opt out",
  ],
  prosB: [
    "L'agent est au centre de l'éditeur, avec un plan à valider avant le code",
    "Plus est le premier plan payant le moins cher des deux",
    "Le quota inclus se renouvelle chaque semaine",
    "Tes réglages, thèmes et raccourcis VS Code s'importent",
  ],
  prosBEn: [
    "The agent sits at the centre of the editor, with a plan to approve before code",
    "Plus is the cheaper entry plan of the two",
    "The included allowance refills every week",
    "Your VS Code settings, themes and shortcuts can be imported",
  ],
  limitsB: [
    "Claude et GPT se paient dès la première requête, en plus de Premium",
    "Le quota est partagé avec Grok : discuter dans l'un réduit l'autre",
    "Les extensions viennent d'Open VSX, pas de la boutique de VS Code : certaines manquent",
    "Le plan Plus n'a ni agents en ligne ni Bugbot",
  ],
  limitsBEn: [
    "Claude and GPT are paid from the first request, on top of Premium",
    "The allowance is shared with Grok: chatting in one reduces the other",
    "Extensions come from Open VSX, not the VS Code marketplace: some are missing",
    "The Plus plan has neither cloud agents nor Bugbot",
  ],

  decisionRows: [
    { context: "Tu codes surtout avec Claude ou GPT",
      contextEn: "You mostly code with Claude or GPT",
      choice: "GitHub Copilot : ils puisent dans les crédits inclus",
      choiceEn: "GitHub Copilot: they draw on the included credits" },
    { context: "Tu travailles sur Visual Studio ou Xcode",
      contextEn: "You work in Visual Studio or Xcode",
      choice: "GitHub Copilot",
      choiceEn: "GitHub Copilot" },
    { context: "Tu travailles sur JetBrains",
      contextEn: "You work in JetBrains",
      choice: "GitHub Copilot, plus simple ; l'agent Grok Build s'y ajoute aussi",
      choiceEn: "GitHub Copilot, simpler; the Grok Build agent can be added too" },
    { context: "Tu confies chaque jour des changements sur plusieurs fichiers",
      contextEn: "You hand over changes across several files every day",
      choice: "Grok Build, si les modèles Grok te conviennent",
      choiceEn: "Grok Build, if Grok models suit you" },
    { context: "Tu as encore un ancien plan Cursor",
      contextEn: "You still have an older Cursor plan",
      choice: "Garde-le et compare avant de changer : le passage est définitif",
      choiceEn: "Keep it and compare before switching: the move is permanent" },
    { context: "Tu paies déjà Claude ou ChatGPT pour coder",
      contextEn: "You already pay for Claude or ChatGPT to code",
      choice: "Essaie d'abord leur propre agent, Claude Code ou Codex",
      choiceEn: "Try their own agent first, Claude Code or Codex" },
  ],

  decisiveCriteria: [
    {
      title: "Les modèles que tu utilises",
      titleEn: "The models you use",
      toolA: "Les crédits du mois servent aux modèles de plusieurs éditeurs, dont Claude, GPT et Gemini.",
      toolAEn: "The month's credits work with models from several vendors, including Claude, GPT and Gemini.",
      toolB: "L'abonnement couvre les modèles Grok et Composer. Les autres se paient en plus, à partir de Premium.",
      toolBEn: "The subscription covers Grok and Composer models. Others are paid on top, from Premium up.",
      decision: "Tu tiens à Claude ou GPT : Copilot. Les modèles Grok te suffisent : Grok Build devient intéressant.",
      decisionEn: "Attached to Claude or GPT: Copilot. Happy with Grok models: Grok Build gets interesting.",
    },
    {
      title: "Ton éditeur",
      titleEn: "Your editor",
      toolA: "Copilot s'ajoute à VS Code, Visual Studio, JetBrains, Xcode et Eclipse.",
      toolAEn: "Copilot adds to VS Code, Visual Studio, JetBrains, Xcode and Eclipse.",
      toolB: "Grok Build est un éditeur à part, basé sur VS Code. Son agent se branche aussi à JetBrains avec un plan payant.",
      toolBEn: "Grok Build is a separate editor built on VS Code. Its agent also connects to JetBrains on a paid plan.",
      decision: "Si changer d'éditeur te coûte, la question est réglée : Copilot.",
      decisionEn: "If changing editors is a burden, that settles it: Copilot.",
    },
    {
      title: "La façon de payer",
      titleEn: "How you pay",
      toolA: "Pro donne 15 $ de crédits pour 10 $/mois. Une fois vides, tu changes de plan ou tu fixes un budget en plus.",
      toolAEn: "Pro gives $15 of credits for $10/mo. Once empty, you change plan or set an extra budget.",
      toolB: "Plus donne un quota chaque semaine pour 8 $/mois. Au-delà, tu achètes du crédit à l'avance, avec un plafond possible.",
      toolBEn: "Plus gives a weekly allowance for $8/mo. Beyond it, you buy credit in advance, with an optional cap.",
      decision: "Les deux ont une limite d'usage. Avant de payer plus, regarde quel outil tu vides en premier.",
      decisionEn: "Both have a usage limit. Before paying more, see which one you empty first.",
    },
    {
      title: "Ton code",
      titleEn: "Your code",
      toolA: "En individuel, GitHub peut utiliser tes échanges pour entraîner ses modèles. Tu peux le refuser. Business et Enterprise en sont exclus.",
      toolAEn: "On individual plans, GitHub may use your interactions to train models. You can refuse. Business and Enterprise are excluded.",
      toolB: "Avec Privacy Mode, ton code ne sert pas à l'entraînement. Il part quand même vers les modèles pour obtenir une réponse.",
      toolBEn: "With Privacy Mode, your code is not used for training. It still goes to the models to get an answer.",
      decision: "Dans les deux cas, règle ce point avant d'ouvrir le projet d'un client.",
      decisionEn: "Either way, settle this before you open a client's project.",
    },
  ],

  tippingPoint: {
    title: "Le moment de passer à Grok Build",
    titleEn: "When to move to Grok Build",
    defaultChoice:
      "Copilot Pro à 10 $/mois. Tu gardes ton éditeur et tu peux essayer plusieurs modèles avec les mêmes crédits.",
    defaultChoiceEn:
      "Copilot Pro at $10/mo. You keep your editor and can try several models with the same credits.",
    switchWhen:
      "Quand tu passes plus de temps à décrire et relire des tâches qu'à taper du code. L'agent devient alors ton outil principal, et un éditeur construit autour de lui prend son sens.",
    switchWhenEn:
      "When you spend more time describing and reviewing tasks than typing code. The agent is then your main tool, and an editor built around it makes sense.",
    signals: [
      "tu confies plusieurs tâches par jour à un agent",
      "tu as essayé les modèles Grok sur ton projet et le résultat te convient",
      "tu travailles déjà sur VS Code et tes extensions existent sur Open VSX",
      "tu utilises aussi Grok, dont le quota est commun",
    ],
    signalsEn: [
      "you hand several tasks a day to an agent",
      "you tried Grok models on your project and the result suits you",
      "you already work in VS Code and your extensions exist on Open VSX",
      "you also use Grok, which shares the same allowance",
    ],
  },

  costReality: [
    {
      label: "Prix des plans",
      labelEn: "Plan prices",
      toolA: "Pro à 10 $/mois, Pro+ à 39 $, Max à 100 $. Business à 19 $ par personne.",
      toolAEn: "Pro at $10/mo, Pro+ at $39, Max at $100. Business at $19 per person.",
      toolB: "Plus à 8 $/mois, Premium à 30 $, Super à 100 $, Ultra à 200 $. Équipes dès 30 $ par personne.",
      toolBEn: "Plus at $8/mo, Premium at $30, Super at $100, Ultra at $200. Teams from $30 per person.",
      recommendation:
        "Compare Copilot Pro à Plus si les modèles Grok te vont. Compare-le à Premium si tu veux aussi Claude ou GPT : l'écart passe de 2 $ en moins à 20 $ en plus, avant leur usage.",
      recommendationEn:
        "Compare Copilot Pro with Plus if Grok models suit you. Compare it with Premium if you also want Claude or GPT: the gap goes from $2 less to $20 more, before their usage.",
    },
    {
      label: "Plan gratuit",
      labelEn: "Free plan",
      toolA: "2 000 complétions par mois, avec un usage limité du chat et de l'agent. Le modèle est choisi pour toi.",
      toolAEn: "2,000 completions a month, with limited chat and agent usage. The model is chosen for you.",
      toolB: "Agent, chat et complétion avec un usage limité, sur les modèles Grok et Composer.",
      toolBEn: "Agent, chat and completion with limited usage, on Grok and Composer models.",
      recommendation:
        "Essaie les deux sur le même petit ticket avant de payer. C'est la comparaison la plus utile, et elle ne coûte rien.",
      recommendationEn:
        "Try both on the same small issue before paying. It is the most useful comparison, and it costs nothing.",
    },
    {
      label: "Ce qui s'ajoute",
      labelEn: "What adds up",
      toolA:
        "Quand les crédits sont vides, l'usage en plus n'est facturé que si tu fixes un budget.",
      toolAEn:
        "When credits run out, extra usage is only billed if you set a budget.",
      toolB:
        "Claude, GPT et Gemini puisent dans un crédit prépayé dès la première requête. Bugbot y puise aussi, une fois ton quota vide.",
      toolBEn:
        "Claude, GPT and Gemini draw on prepaid credit from the first request. Bugbot draws on it too, once your allowance is empty.",
      recommendation:
        "Commence sans budget en plus chez Copilot. Chez Grok Build, fixe un plafond mensuel et laisse la recharge automatique éteinte.",
      recommendationEn:
        "Start with no extra budget on Copilot. On Grok Build, set a monthly cap and leave auto top-up off.",
    },
  ],

  tooltrimRisks: [
    {
      mistake: "Prendre Grok Build pour remplacer Claude ou ChatGPT",
      mistakeEn: "Taking Grok Build to replace Claude or ChatGPT",
      consequence:
        "C'était l'intérêt de Cursor. Pour un nouveau client, Claude et GPT ne sont plus compris dans l'abonnement.",
      consequenceEn:
        "That was the appeal of Cursor. For a new customer, Claude and GPT are no longer included in the subscription.",
      recommendation:
        "Garde l'abonnement que tu utilises, et regarde d'abord son agent de code : Claude Code chez Claude, Codex chez ChatGPT.",
      recommendationEn:
        "Keep the subscription you use, and look at its coding agent first: Claude Code with Claude, Codex with ChatGPT.",
    },
    {
      mistake: "Quitter trop vite un ancien plan Cursor",
      mistakeEn: "Leaving an older Cursor plan too fast",
      consequence:
        "Les anciens plans continuent, mais ne sont plus vendus. Le passage au nouvel abonnement est définitif.",
      consequenceEn:
        "Older plans continue but are no longer sold. Moving to the new subscription is permanent.",
      recommendation:
        "Regarde combien de Claude ou de GPT tu consommes aujourd'hui. Si c'est ton usage principal, reste sur ton plan.",
      recommendationEn:
        "Check how much Claude or GPT you use today. If it is your main usage, stay on your plan.",
    },
    {
      mistake: "Ouvrir un projet client sans régler la confidentialité",
      mistakeEn: "Opening a client project without setting privacy",
      consequence:
        "En individuel, GitHub peut utiliser tes échanges avec Copilot pour entraîner ses modèles, extraits de code compris.",
      consequenceEn:
        "On individual plans, GitHub may use your Copilot interactions to train models, code snippets included.",
      recommendation:
        "Chez GitHub, désactive l'entraînement dans les réglages de Copilot. Chez Grok Build, active Privacy Mode dans les réglages généraux.",
      recommendationEn:
        "On GitHub, turn off model training in the Copilot settings. In Grok Build, turn on Privacy Mode in the general settings.",
    },
  ],

  profiles: [
    { persona: "Freelance sur VS Code", personaEn: "Freelancer on VS Code",
      choice: "GitHub Copilot",
      reason:
        "Tu ajoutes une extension et tu continues à travailler. Tu essaies plusieurs modèles sans payer un second service.",
      reasonEn:
        "You add an extension and keep working. You try several models without paying for a second service.",
      limit:
        "Si tu lances des agents toute la journée, les crédits de Pro partent vite.",
      limitEn:
        "If you run agents all day, Pro's credits go fast." },
    { persona: "Freelance qui délègue à l'agent", personaEn: "Freelancer who delegates to the agent",
      choice: "Grok Build",
      reason:
        "L'éditeur est organisé autour de tes demandes et de la relecture des changements.",
      reasonEn:
        "The editor is organised around your requests and the review of changes.",
      limit:
        "Vérifie d'abord que les modèles Grok te conviennent : les autres font monter la facture.",
      limitEn:
        "Check first that Grok models suit you: the others push the bill up." },
    { persona: "Petite équipe sur GitHub", personaEn: "Small team on GitHub",
      choice: "GitHub Copilot",
      reason:
        "Business coûte 19 $ par personne, et GitHub n'utilise pas ces données pour entraîner ses modèles.",
      reasonEn:
        "Business costs $19 per person, and GitHub does not use this data to train its models.",
      limit:
        "Les crédits sont mis en commun : une personne peut vider ceux de l'équipe.",
      limitEn:
        "Credits are pooled: one person can empty the team's." },
    { persona: "Abonné à un ancien plan Cursor", personaEn: "On an older Cursor plan",
      choice: "Grok Build",
      reason:
        "Ton plan, ton prix et tes fonctions continuent tant que tu ne changes rien.",
      reasonEn:
        "Your plan, price and features continue as long as you change nothing.",
      limit:
        "Une fois passé au nouvel abonnement, tu ne peux pas revenir en arrière.",
      limitEn:
        "Once you move to the new subscription, you cannot go back." },
  ],

  pricingFraming:
    "Les deux vendent un abonnement avec une réserve d'usage. La différence tient à ce que cette réserve paie : plusieurs familles de modèles chez Copilot, les modèles Grok et Composer chez Grok Build.",
  pricingFramingEn:
    "Both sell a subscription with a usage allowance. The difference is what it pays for: several model families with Copilot, Grok and Composer models with Grok Build.",

  pricingToolANotes:
    "Plan gratuit limité. **Pro à 10 $/mois** avec 15 $ de crédits. Pro+ à **39 $/mois** avec 70 $ de crédits. Max à **100 $/mois** avec 200 $ de crédits. Business à **19 $ par personne**.",
  pricingToolANotesEn:
    "Limited free plan. **Pro at $10/mo** with $15 of credits. Pro+ at **$39/mo** with $70 of credits. Max at **$100/mo** with $200 of credits. Business at **$19 per person**.",

  pricingToolBNotes:
    "Plan gratuit limité. **Plus à 8 $/mois**, ou 80 $ à l'année. Premium à **30 $/mois**, avec 4 fois l'usage de Plus. Super à **100 $/mois**. Ultra à **200 $/mois**. Claude et GPT en plus, dès Premium.",
  pricingToolBNotesEn:
    "Limited free plan. **Plus at $8/mo**, or $80 a year. Premium at **$30/mo**, with 4x Plus usage. Super at **$100/mo**. Ultra at **$200/mo**. Claude and GPT on top, from Premium up.",

  pricingReco:
    "Pour coder avec Claude ou GPT, Copilot Pro à 10 $/mois est le point de départ le plus simple. Pour coder avec Grok, Plus à 8 $/mois suffit pour commencer. Ne paie pas les deux : ils font le même travail.",
  pricingRecoEn:
    "To code with Claude or GPT, Copilot Pro at $10/mo is the simplest starting point. To code with Grok, Plus at $8/mo is enough to begin. Don't pay for both: they do the same job.",

  chooseAIfList: [
    "Tu veux garder ton éditeur, surtout sur Visual Studio, JetBrains ou Xcode",
    "Tu codes avec Claude ou GPT et tu veux les payer avec des crédits inclus",
    "Ton travail passe par les tickets et les pull requests GitHub",
  ],
  chooseBIfList: [
    "Tu acceptes un nouvel éditeur, proche de VS Code",
    "Tu confies souvent des tâches entières à un agent",
    "Les modèles Grok te conviennent sur ton propre projet",
  ],
  avoidAIfList: [
    "Tu lances des agents toute la journée et tu ne veux pas suivre des crédits.",
  ],
  avoidBIfList: [
    "Tu comptes sur lui pour remplacer ton abonnement Claude ou ChatGPT.",
    "Tu dépends d'une extension VS Code absente d'Open VSX.",
  ],
  avoidBothIfList: [
    "Ton contrat interdit d'envoyer du code vers un service en ligne.",
  ],

  criteriaIntro:
    "Commence par les deux premiers critères : les modèles que tu utilises et ton éditeur. Ils suffisent souvent à décider. Le prix et la confidentialité servent ensuite à vérifier ton choix.",
  criteriaIntroEn:
    "Start with the first two criteria: the models you use and your editor. They are often enough to decide. Price and privacy then help you check your choice.",

  featuresIntro:
    "Lis les lignes qui comptent pour ton travail, pas le total des points. Une seule peut suffire : si tu codes avec Claude, celle des modèles pèse plus que les autres.",
  featuresIntroEn:
    "Read the rows that matter for your work, not the total score. One can be enough: if you code with Claude, the models row weighs more than the others.",

  tippingIntro:
    "Copilot convient tant que tu écris toi-même l'essentiel du code. Voici les signes que l'agent a pris la première place.",
  tippingIntroEn:
    "Copilot works as long as you write most of the code yourself. Here are the signs that the agent has taken first place.",

  risksIntro:
    "Le changement de nom de Cursor cache un changement de prix. Ces trois points évitent une mauvaise surprise.",
  risksIntroEn:
    "Cursor's change of name hides a change of price. These three points avoid a bad surprise.",

  faqIntro:
    "Les questions à te poser avant de changer d'éditeur ou d'abonnement.",
  faqIntroEn:
    "The questions to ask before you change editor or subscription.",

  aglanceBestForA: "Garder son éditeur, coder avec Claude ou GPT",
  aglanceBestForB: "Déléguer à un agent, avec les modèles Grok",
  aglanceBudget: "Copilot dès 10 $/mois, Grok Build dès 8 $/mois",
  aglanceRisk: "Claude et GPT payés en plus chez Grok Build",
  aglanceDefaultLabel: "Copilot par défaut",
  aglanceLevel: "Copilot : une extension. Grok Build : un nouvel éditeur.",
  aglanceHeroPromise:
    "Copilot s'ajoute à ton éditeur. Grok Build, l'ancien Cursor, le remplace.",
  aglancePositionA: "Dans ton éditeur",
  aglancePositionB: "Un éditeur autour de l'agent",
  aglanceContract:
    "Pars des modèles que tu utilises et de ton éditeur, pas de la liste des fonctions.",

  quickDecisionTree: [
    {
      condition: "Tu codes avec Claude ou GPT",
      conditionEn: "You code with Claude or GPT",
      answer: "Copilot",
      answerEn: "Copilot",
    },
    {
      condition: "Tu veux garder ton éditeur",
      conditionEn: "You want to keep your editor",
      answer: "Copilot",
      answerEn: "Copilot",
    },
    {
      condition: "Tu délègues chaque jour à un agent",
      conditionEn: "You delegate to an agent every day",
      answer: "Grok Build",
      answerEn: "Grok Build",
    },
    {
      condition: "Tu as un ancien plan Cursor",
      conditionEn: "You have an older Cursor plan",
      answer: "Garde-le et compare",
      answerEn: "Keep it and compare",
    },
    {
      condition: "Tu paies déjà Claude ou ChatGPT",
      conditionEn: "You already pay for Claude or ChatGPT",
      answer: "Essaie leur agent de code",
      answerEn: "Try their coding agent",
    },
  ],

  alternatives: [
    { slug: "claude-code", name: "Claude Code",
      reason: "L'agent de code d'Anthropic, compris dans Claude Pro. À regarder d'abord si tu paies déjà Claude.",
      reasonEn: "Anthropic's coding agent, included in Claude Pro. Look at it first if you already pay for Claude." },
    { slug: "codex", name: "Codex",
      reason: "L'agent de code d'OpenAI, compris dans ChatGPT. À regarder d'abord si tu paies déjà ChatGPT.",
      reasonEn: "OpenAI's coding agent, included in ChatGPT. Look at it first if you already pay for ChatGPT." },
  ],

  faq: [
    {
      q: "Cursor et Grok Build, est-ce le même outil ?",
      qEn: "Are Cursor and Grok Build the same tool?",
      a: "Oui. Le site de Cursor annonce que Cursor est maintenant Grok Build, et sa documentation a suivi. Tu peux encore croiser l'ancien nom : le dossier de réglages s'appelle toujours .cursor.",
      aEn: "Yes. Cursor's own site says Cursor is now Grok Build, and its documentation has followed. You may still meet the old name: the settings folder is still called .cursor.",
    },
    {
      q: "Si je prends Grok Build, est-ce que j'annule Claude Pro ?",
      qEn: "If I get Grok Build, should I cancel Claude Pro?",
      a: "Non, pas pour cette raison. Dans Grok Build, Claude demande le plan Premium et se paie en plus, au prix de son API. Si Claude est ton modèle principal, garde Claude Pro et essaie Claude Code, qui est compris dedans.",
      aEn: "No, not for that reason. In Grok Build, Claude needs the Premium plan and is paid on top, at its API price. If Claude is your main model, keep Claude Pro and try Claude Code, which is included.",
    },
    {
      q: "Que devient mon ancien plan Cursor ?",
      qEn: "What happens to my older Cursor plan?",
      a: "Il continue, au même prix et avec les mêmes fonctions, tant que tu ne le changes pas. Tu peux passer au nouvel abonnement quand tu veux, mais ce choix est définitif. Compare avant ta consommation de Claude et de GPT.",
      aEn: "It continues, at the same price and with the same features, until you change it. You can move to the new subscription whenever you want, but that choice is permanent. Compare your Claude and GPT usage first.",
    },
    {
      q: "Mes extensions VS Code marchent-elles dans Grok Build ?",
      qEn: "Do my VS Code extensions work in Grok Build?",
      a: "Beaucoup, mais pas toutes. Grok Build utilise le catalogue Open VSX, pas la boutique de VS Code. Tes réglages, thèmes et raccourcis s'importent. Cherche tes extensions indispensables sur Open VSX avant de changer.",
      aEn: "Many, but not all. Grok Build uses the Open VSX registry, not the VS Code marketplace. Your settings, themes and shortcuts can be imported. Look for your must-have extensions on Open VSX before you switch.",
    },
    {
      q: "GitHub Copilot s'entraîne-t-il sur mon code ?",
      qEn: "Does GitHub Copilot train on my code?",
      a: "Sur les plans individuels, GitHub peut utiliser tes échanges avec Copilot, extraits de code compris, depuis avril 2026. Tu peux le refuser dans les réglages de Copilot, sans perdre de fonction. Les plans Business et Enterprise ne sont pas concernés.",
      aEn: "On individual plans, GitHub may use your Copilot interactions, code snippets included, since April 2026. You can refuse in the Copilot settings without losing any feature. Business and Enterprise plans are not affected.",
    },
  ],
};

/* ─── Editorial content registry ─────────────────────────────────────────── */
const EDITORIAL_CONTENT: Record<string, CompareEditorialContent> = {
  "notion-vs-airtable": NOTION_VS_AIRTABLE,
  "github-copilot-vs-cursor": GITHUB_COPILOT_VS_CURSOR,
};

// Generic, non-distinguishing keepIf/avoidIf phrases ("Usage régulier",
// "Budget serré"...) found across many fiches — too short/generic to ever
// be a real reason to pick one tool over its direct competitor.
const GENERIC_CRITERION_RE = /^(usage (régulier|ponctuel|fréquent|occasionnel)|fonctionnalités? (essentielles?|de base|basiques?)|budget (serré|limité)|regular usage|occasional use|frequent use|essential features|basic features|tight budget|limited budget)$/i;

function isGenericCriterion(text: string | undefined): boolean {
  if (!text) return true;
  const normalized = text.trim().toLowerCase();
  if (!normalized) return true;
  if (GENERIC_CRITERION_RE.test(normalized)) return true;
  return normalized.split(/\s+/).length <= 3;
}

// Picks the index of the first entry in `list` that is neither a literal
// duplicate of an entry in `otherList` nor a generic, non-distinguishing
// phrase — i.e. an actual reason to prefer this tool over the other.
function pickDistinctIndex(list: string[], otherList: string[]): number {
  const normalize = (s: string) => s.trim().toLowerCase();
  const otherSet = new Set(otherList.filter(Boolean).map(normalize));
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || otherSet.has(normalize(item)) || isGenericCriterion(item)) continue;
    return i;
  }
  return -1;
}

function dedupeAgainst(list: string[], otherList: string[]): string[] {
  const normalize = (s: string) => s.trim().toLowerCase();
  const otherSet = new Set(otherList.filter(Boolean).map(normalize));
  return list.filter((item) => item && !otherSet.has(normalize(item)));
}

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function isPerSeatPricing(tool: Tool): boolean {
  const text = `${tool.pricing?.paid || ""} ${tool.pricing?.free || ""}`.toLowerCase();
  return /par utilisateur|\/\s*utilisateur|per[\s-]?user|\/\s*user|per[\s-]?seat|\/\s*seat/.test(text);
}

function hasAutomationFocus(tool: Tool): boolean {
  const needs = (tool.functional_needs || []).map((n) => n.toLowerCase());
  return needs.some((n) => /automat|api|int[ée]gration|integration|workflow/.test(n));
}

// Asymmetric fallback when neither tool's keepIf list has anything
// distinguishing left after dedup/generic filtering — derives a reason
// from real catalog signals instead of repeating the same generic line
// for both tools.
// Returns a bare condition clause (no tool name, no leading "si"/"if") —
// callers embed it after "Choisis X si <clause>." / "X fits if <clause>",
// matching the shape of a real verdict.keepIf entry.
function fallbackStrength(tool: Tool, lang: "fr" | "en"): string {
  if (hasAutomationFocus(tool)) {
    return lang === "fr"
      ? "tu as besoin d'automatisations, d'intégrations API ou de flux de travail personnalisés"
      : "you need automations, API integrations, or custom workflows";
  }
  return lang === "fr"
    ? "son usage couvre ton besoin principal"
    : "its use case covers your main need";
}

function whenToPayCopy(tool: Tool, perSeat: boolean, lang: "fr" | "en"): string {
  const display = comparisonPriceDisplay(tool, lang);
  const price = getPrice(tool, lang);
  if (display.kind !== "paid") return lang === "fr"
    ? `Vérifiez les conditions d’accès : ${price}.`
    : `Check access terms: ${price}.`;
  return lang === "fr"
    ? `Payez si le plan couvre un besoin régulier : ${price}${perSeat ? ' par utilisateur' : ''}.`
    : `Pay when the plan covers a recurring need: ${price}${perSeat ? ' per user' : ''}.`;
}

function hiddenCostCopy(perSeat: boolean, lang: "fr" | "en"): string {
  if (lang === "fr") {
    return perSeat
      ? "Le coût grimpe à chaque utilisateur ajouté, surtout si l'équipe grandit."
      : "Le tarif fixe peut cacher des limites de volume, de stockage ou de fonctionnalités avancées.";
  }
  return perSeat
    ? "Cost rises with every added user, especially as the team grows."
    : "The flat price can hide limits on volume, storage, or advanced features.";
}

/* Verdict items are stored as full sentences ("You write a lot in English
   every day."). Embedded after "if" they must lose their end punctuation and
   only their first letter's case: lower-casing the whole string printed
   "english" and "every day.." on every generated comparison. */
function asClause(text: string): string {
  const trimmed = String(text || "").trim().replace(/[\s.;:,!]+$/u, "");
  if (!trimmed) return "";
  return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(trimmed) ? trimmed.charAt(0).toLowerCase() + trimmed.slice(1) : trimmed;
}
function asSentence(text: string): string {
  const trimmed = String(text || "").trim().replace(/[\s.;:,]+$/u, "");
  if (!trimmed) return "";
  return /[?!]$/u.test(trimmed) ? trimmed : `${trimmed}.`;
}
function priceSentence(tool: Tool, lang: "fr" | "en"): string {
  return `${tool.name} : ${getPrice(tool, lang)}`;
}

/* ─── Auto-generate fallback content from tool data ─────────────────────── */
function buildFallbackContent(toolA: Tool, toolB: Tool, lang: "fr" | "en"): CompareEditorialContent {
  const priceChoice = comparableCheaper(toolA, toolB);
  const aFerme = toolA.prescription_quality === "ferme";
  const bFerme = toolB.prescription_quality === "ferme";

  const keepsA = toolA.verdict?.keepIf || [];
  const keepsB = toolB.verdict?.keepIf || [];
  // Separate English-sourced arrays — verdictShortEn/finalRecommendationEn
  // used to read keepsA/keepsB (the French arrays) directly, so the English
  // version of a comparison page could show French text mid-sentence.
  const keepsAEn = toolA.verdictEn?.keepIf || keepsA;
  const keepsBEn = toolB.verdictEn?.keepIf || keepsB;

  // Mutual-exclusion: each tool's "primary reason" must not be a literal
  // duplicate of the other tool's, and must not be a generic placeholder
  // phrase ("Usage régulier" etc). Falls back to a data-derived asymmetric
  // reason (pricing model / automation focus) when nothing distinguishing
  // survives the filter.
  const idxA = pickDistinctIndex(keepsA, keepsB);
  const idxB = pickDistinctIndex(keepsB, keepsA);
  const primaryKeepA = idxA >= 0 ? keepsA[idxA] : undefined;
  const primaryKeepB = idxB >= 0 ? keepsB[idxB] : undefined;
  const primaryKeepAEn = idxA >= 0 ? (keepsAEn[idxA] || keepsA[idxA]) : undefined;
  const primaryKeepBEn = idxB >= 0 ? (keepsBEn[idxB] || keepsB[idxB]) : undefined;

  // Bare clause form — for embedding after "Choisis X si <clause>." / "X fits if <clause>".
  const effectiveKeepA = primaryKeepA || fallbackStrength(toolA, "fr");
  const effectiveKeepB = primaryKeepB || fallbackStrength(toolB, "fr");
  const effectiveKeepAEn = primaryKeepAEn || fallbackStrength(toolA, "en");
  const effectiveKeepBEn = primaryKeepBEn || fallbackStrength(toolB, "en");
  // Standalone sentence form — for table cells (decisiveCriteria, profiles)
  // shown on their own, not embedded after "si"/"if".
  const standaloneKeepA = primaryKeepA || `${toolA.name} convient si ${effectiveKeepA}.`;
  const standaloneKeepB = primaryKeepB || `${toolB.name} convient si ${effectiveKeepB}.`;
  const standaloneKeepAEn = primaryKeepAEn || `${toolA.name} fits if ${effectiveKeepAEn}.`;
  const standaloneKeepBEn = primaryKeepBEn || `${toolB.name} fits if ${effectiveKeepBEn}.`;

  // Same mutual-exclusion treatment for avoidIf ("Risque de surdimensionnement").
  const avoidsA = toolA.verdict?.avoidIf || [];
  const avoidsB = toolB.verdict?.avoidIf || [];
  const avoidsAEn = toolA.verdictEn?.avoidIf || avoidsA;
  const avoidsBEn = toolB.verdictEn?.avoidIf || avoidsB;
  const avoidIdxA = pickDistinctIndex(avoidsA, avoidsB);
  const avoidIdxB = pickDistinctIndex(avoidsB, avoidsA);
  const effectiveAvoidA = avoidIdxA >= 0 ? avoidsA[avoidIdxA] : `À éviter si tu n'utilises qu'une petite partie de ${toolA.name}.`;
  const effectiveAvoidB = avoidIdxB >= 0 ? avoidsB[avoidIdxB] : `À éviter si tu n'utilises qu'une petite partie de ${toolB.name}.`;
  const effectiveAvoidAEn = avoidIdxA >= 0 ? (avoidsAEn[avoidIdxA] || avoidsA[avoidIdxA]) : `Avoid if you only use a small part of ${toolA.name}.`;
  const effectiveAvoidBEn = avoidIdxB >= 0 ? (avoidsBEn[avoidIdxB] || avoidsB[avoidIdxB]) : `Avoid if you only use a small part of ${toolB.name}.`;

  const cheaper = priceChoice || toolA;
  const pricier = cheaper === toolA ? toolB : toolA;
  const aPerSeat = isPerSeatPricing(toolA);
  const bPerSeat = isPerSeatPricing(toolB);

  return {
    framing: `${toolA.name} et ${toolB.name} : deux approches différentes pour des besoins proches.`,
    framingEn: `${toolA.name} and ${toolB.name}: two different approaches for similar needs.`,
    verdictShort: `${toolA.name} si ${asClause(effectiveKeepA)}. ${toolB.name} si ${asClause(effectiveKeepB)}.`,
    verdictShortEn: `Choose ${toolA.name} if ${asClause(effectiveKeepAEn)}. Choose ${toolB.name} if ${asClause(effectiveKeepBEn)}.`,
    finalRecommendation: `ToolTrim recommande ${toolA.name} si ${asClause(effectiveKeepA)}. ${toolB.name} devient le meilleur choix si ${asClause(effectiveKeepB)}.`,
    finalRecommendationEn: `ToolTrim recommends ${toolA.name} if ${asClause(effectiveKeepAEn)}. ${toolB.name} becomes the better pick if ${asClause(effectiveKeepBEn)}.`,
    quickVerdictA: dedupeAgainst(keepsA, keepsB).slice(0, 2).map(asSentence).join(" ") || asSentence(effectiveKeepA),
    quickVerdictAEn: dedupeAgainst(keepsAEn, keepsBEn).slice(0, 2).map(asSentence).join(" ") || asSentence(effectiveKeepAEn),
    quickVerdictB: dedupeAgainst(keepsB, keepsA).slice(0, 2).map(asSentence).join(" ") || asSentence(effectiveKeepB),
    quickVerdictBEn: dedupeAgainst(keepsBEn, keepsAEn).slice(0, 2).map(asSentence).join(" ") || asSentence(effectiveKeepBEn),
    quickVerdictAvoid: `Les deux outils ont des limites : choisis selon ton usage, pas selon les fonctionnalités.`,
    quickVerdictAvoidEn: `Both tools have limits: choose on your use case, not on feature lists.`,

    toolADesc: toolA.shortDescription || `${toolA.name} est un outil conçu pour ${effectiveKeepA.toLowerCase()}.`,
    toolADescEn: toolA.shortDescriptionEn || `${toolA.name} is a tool designed for ${effectiveKeepAEn.toLowerCase()}.`,
    toolAUseCases: (toolA.useCases || toolA.covers || []).slice(0, 5).map(String),
    toolAUseCasesEn: (toolA.useCasesEn || toolA.useCases || toolA.covers || []).slice(0, 5).map(String),
    toolBDesc: toolB.shortDescription || `${toolB.name} est un outil conçu pour ${effectiveKeepB.toLowerCase()}.`,
    toolBDescEn: toolB.shortDescriptionEn || `${toolB.name} is a tool designed for ${effectiveKeepBEn.toLowerCase()}.`,
    toolBUseCases: (toolB.useCases || toolB.covers || []).slice(0, 5).map(String),
    toolBUseCasesEn: (toolB.useCasesEn || toolB.useCases || toolB.covers || []).slice(0, 5).map(String),

    tableRows: [
      { criterion: "Prise en main", criterionEn: "Ease of use",
        toolA: aFerme ? "Bonne" : "Correcte", toolAEn: aFerme ? "Good" : "Fair",
        toolB: bFerme ? "Bonne" : "Correcte", toolBEn: bFerme ? "Good" : "Fair",
        winner: aFerme && !bFerme ? "A" : bFerme && !aFerme ? "B" : "tie",
        verdictLabel: aFerme && !bFerme ? toolA.name : bFerme && !aFerme ? toolB.name : "Égalité",
        verdictLabelEn: aFerme && !bFerme ? toolA.name : bFerme && !aFerme ? toolB.name : "Tie" },
      { criterion: "Prix de départ", criterionEn: "Starting price",
        toolA: getPrice(toolA, "fr"),
        toolAEn: getPrice(toolA, "en"),
        toolB: getPrice(toolB, "fr"),
        toolBEn: getPrice(toolB, "en"),
        winner: priceChoice === toolA ? "A" : priceChoice === toolB ? "B" : "tie",
        verdictLabel: priceChoice?.name || "Comparer les plans",
        verdictLabelEn: priceChoice?.name || "Compare plans" },
    ],

    prosA: (toolA.pros || []).slice(0, 4).map(String),
    prosAEn: (toolA.prosEn || toolA.pros || []).slice(0, 4).map(String),
    limitsA: (toolA.cons || []).slice(0, 4).map(String),
    limitsAEn: (toolA.consEn || toolA.cons || []).slice(0, 4).map(String),
    prosB: (toolB.pros || []).slice(0, 4).map(String),
    prosBEn: (toolB.prosEn || toolB.pros || []).slice(0, 4).map(String),
    limitsB: (toolB.cons || []).slice(0, 4).map(String),
    limitsBEn: (toolB.consEn || toolB.cons || []).slice(0, 4).map(String),

    decisionRows: [
      {
        context: `Tu veux utiliser ${toolA.name} comme outil principal`,
        contextEn: `You want to use ${toolA.name} as your main tool`,
        choice: toolA.name, choiceEn: toolA.name,
      },
      {
        context: `Tu veux utiliser ${toolB.name} comme outil principal`,
        contextEn: `You want to use ${toolB.name} as your main tool`,
        choice: toolB.name, choiceEn: toolB.name,
      },
      {
        context: `Ton budget est limité`,
        contextEn: `Your budget is limited`,
        choice: priceChoice?.name || "Comparer les plans utiles",
        choiceEn: priceChoice?.name || "Compare the plans you need",
      },
    ],

    // No per-criterion advice here: the generic lines were identical on
    // every generated page and read as noise under each row.
    decisiveCriteria: [
      {
        title: "Usage principal",
        titleEn: "Primary use case",
        toolA: standaloneKeepA,
        toolAEn: standaloneKeepAEn,
        toolB: standaloneKeepB,
        toolBEn: standaloneKeepBEn,
        decision: "",
        decisionEn: "",
      },
      {
        title: "Coût réel",
        titleEn: "Real cost",
        toolA: priceSentence(toolA, "fr"),
        toolAEn: priceSentence(toolA, "en"),
        toolB: priceSentence(toolB, "fr"),
        toolBEn: priceSentence(toolB, "en"),
        decision: "",
        decisionEn: "",
      },
      {
        title: "À éviter si",
        titleEn: "Avoid if",
        toolA: effectiveAvoidA,
        toolAEn: effectiveAvoidAEn,
        toolB: effectiveAvoidB,
        toolBEn: effectiveAvoidBEn,
        decision: "",
        decisionEn: "",
      },
    ],

    // Built from the two tools' own "keep if" reasons, so the advice is about
    // this pair. The old generic line ("structure, collaboration, or
    // automation gains") and its four signals read the same on 62 pages.
    tippingPoint: {
      title: "Le seuil de bascule",
      titleEn: "The tipping point",
      defaultChoice: `Déjà sur ${cheaper.name}, et ${asClause(cheaper === toolA ? effectiveKeepA : effectiveKeepB)}.`,
      defaultChoiceEn: `You use ${cheaper.name} and ${asClause(cheaper === toolA ? effectiveKeepAEn : effectiveKeepBEn)}.`,
      switchWhen: `${capitalize(asClause(pricier === toolA ? effectiveKeepA : effectiveKeepB))} : ${pricier.name} est fait pour ça.`,
      switchWhenEn: `${capitalize(asClause(pricier === toolA ? effectiveKeepAEn : effectiveKeepBEn))}: ${pricier.name} is built for that.`,
      signals: [],
      signalsEn: [],
    },

    costReality: [
      {
        label: "Prix affiché",
        labelEn: "Listed price",
        toolA: priceSentence(toolA, "fr"),
        toolAEn: priceSentence(toolA, "en"),
        toolB: priceSentence(toolB, "fr"),
        toolBEn: priceSentence(toolB, "en"),
        recommendation: "Vérifier le prix selon sièges, volume et options réellement utilisées.",
        recommendationEn: "Check price by seats, volume, and options actually used.",
      },
      {
        label: "Quand payer",
        labelEn: "When to pay",
        toolA: whenToPayCopy(toolA, aPerSeat, "fr"),
        toolAEn: whenToPayCopy(toolA, aPerSeat, "en"),
        toolB: whenToPayCopy(toolB, bPerSeat, "fr"),
        toolBEn: whenToPayCopy(toolB, bPerSeat, "en"),
        recommendation: "Ne paie pas pour une fonctionnalité que tu n'utilises pas chaque semaine.",
        recommendationEn: "Do not pay for a feature you do not use weekly.",
      },
      {
        label: "Coût caché",
        labelEn: "Hidden cost",
        toolA: hiddenCostCopy(aPerSeat, "fr"),
        toolAEn: hiddenCostCopy(aPerSeat, "en"),
        toolB: hiddenCostCopy(bPerSeat, "fr"),
        toolBEn: hiddenCostCopy(bPerSeat, "en"),
        recommendation: "Le coût réel inclut le temps passé à maintenir l'outil.",
        recommendationEn: "Real cost includes time spent maintaining the tool.",
      },
    ],

    // No generic "mistakes to avoid" or one-profile "by role" block: both were
    // the same boilerplate on every generated page and repeated the verdict.
    tooltrimRisks: [],
    profiles: [],

    pricingFraming: `${toolA.name} et ${toolB.name} ont des modèles de prix différents. Vérifiez les plans officiels avant de décider.`,
    pricingFramingEn: `${toolA.name} and ${toolB.name} have different pricing models. Check official plans before deciding.`,
    pricingToolANotes: priceSentence(toolA, "fr"),
    pricingToolANotesEn: priceSentence(toolA, "en"),
    pricingToolBNotes: priceSentence(toolB, "fr"),
    pricingToolBNotesEn: priceSentence(toolB, "en"),
    pricingReco: `Comparer les plans payants selon vos besoins réels.`,
    pricingRecoEn: `Compare paid plans based on your actual needs.`,
    /* ── Structured verdict bullet lists (fallback: derive from keepsA/B,
       deduplicated against the other tool's list — see pickDistinctIndex) ── */
    chooseAIfList: (dedupeAgainst(keepsA, keepsB).length ? dedupeAgainst(keepsA, keepsB) : [capitalize(effectiveKeepA)]).slice(0, 3).map(String),
    chooseBIfList: (dedupeAgainst(keepsB, keepsA).length ? dedupeAgainst(keepsB, keepsA) : [capitalize(effectiveKeepB)]).slice(0, 3).map(String),
    avoidAIfList: (dedupeAgainst(avoidsA, avoidsB).length ? dedupeAgainst(avoidsA, avoidsB) : [effectiveAvoidA]).slice(0, 2).map(String),
    avoidBIfList: (dedupeAgainst(avoidsB, avoidsA).length ? dedupeAgainst(avoidsB, avoidsA) : [effectiveAvoidB]).slice(0, 2).map(String),
    avoidBothIfList: [],
    /* ── Hero signal overrides (none for fallback) ── */
    aglanceBestForA: undefined,
    aglanceBestForB: undefined,
    aglanceBudget: undefined,
    aglanceRisk: undefined,
    aglanceDefaultLabel: undefined,
    aglanceLevel: undefined,
    aglanceHeroPromise: undefined,
    aglancePositionA: undefined,
    aglancePositionB: undefined,
    aglanceContract: undefined,
    alternatives: [],
    faq: [
      { q: `${toolA.name} ou ${toolB.name} : lequel est le moins cher ?`,
        qEn: `${toolA.name} or ${toolB.name}: which is cheaper?`,
        a: `${priceSentence(toolA, "fr")} ; ${priceSentence(toolB, "fr")}.`,
        aEn: `${priceSentence(toolA, "en")}; ${priceSentence(toolB, "en")}.` },
      { q: `${toolA.name} ou ${toolB.name} : lequel choisir ?`,
        qEn: `${toolA.name} or ${toolB.name}: which should you choose?`,
        a: `${toolA.name} convient si ${asClause(effectiveKeepA)}. ${toolB.name} convient si ${asClause(effectiveKeepB)}.`,
        aEn: `Choose ${toolA.name} if ${asClause(effectiveKeepAEn)}. Choose ${toolB.name} if ${asClause(effectiveKeepBEn)}.` },
    ],
  };
}

/* ─── Main page ──────────────────────────────────────────────────────────── */
/* A pair retired in favour of its reverse order: redirect before any hook runs
   (vercel.json does the same with a 301 for crawlers and direct visits). */
export function resolveComparisonContent(slugPair: string, toolA: Tool, toolB: Tool, lang: "fr" | "en"): CompareEditorialContent {
  const battleData = slugPair && slugPair in BATTLE_COMPARISON_DATA
    ? BATTLE_COMPARISON_DATA[slugPair as BattleComparisonSlug] as BattleRawData
    : undefined;
  return battleData ? buildBattleEditorialContent(battleData)
    : EDITORIAL_CONTENT[slugPair] ?? buildFallbackContent(toolA, toolB, lang);
}

const ComparePage = () => {
  const { slugPair } = useParams<{ slugPair: string }>();
  const { prefix } = useLang();
  const target = slugPair ? COMPARISON_SLUG_REDIRECTS[slugPair] : undefined;
  if (target) return <Navigate to={`${prefix}/comparatif/${target}`} replace />;
  return <ComparePageContent />;
};

const ComparePageContent = () => {
  const { slugPair } = useParams<{ slugPair: string }>();
  const { lang, t, prefix } = useLang();
  const [staleLoading, setStaleLoading] = useState(false);

  const parsedPair = useMemo(() => {
    if (!slugPair) return null;
    const featured = COMPARISONS.find((c) => c.slugPair === slugPair);
    if (featured) return { idA: featured.toolA, idB: featured.toolB };
    const parts = slugPair.split("-vs-");
    if (parts.length === 2) return { idA: parts[0], idB: parts[1] };
    return null;
  }, [slugPair]);

  /* Any a-vs-b pair renders, but only featured ones are prerendered and listed
     in the sitemap. Leaving the rest indexable turns every tool combination
     into a canonical-less duplicate, so they render but stay out of the index. */
  const isFeaturedPair = useMemo(
    () => Boolean(slugPair && COMPARISONS.some((c) => c.slugPair === slugPair)),
    [slugPair],
  );

  const { toolA, toolB, loading } = useToolPair(parsedPair?.idA, parsedPair?.idB);

  // Resolved early (static JSON, no async) so SEO effects can read battle metadata.
  const battleDataForSeo = useMemo(() => {
    if (!slugPair || !(slugPair in BATTLE_COMPARISON_DATA)) return undefined;
    return BATTLE_COMPARISON_DATA[slugPair as BattleComparisonSlug] as BattleRawData;
  }, [slugPair]);

  // Network error detection: if still loading after 10s, show recovery state
  useEffect(() => {
    if (!loading) { setStaleLoading(false); return; }
    const timer = setTimeout(() => setStaleLoading(true), 10000);
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    if (loading || !toolA || !toolB) return;
    trackEvent("comparison_view", {
      tool_a: toolA.slug || toolA.id,
      tool_b: toolB.slug || toolB.id,
      is_featured: isFeaturedPair,
    });
  }, [loading, toolA, toolB, isFeaturedPair]);

  useEffect(() => {
    if (!toolA || !toolB) return;
    // Normalise une fois : le slug vient de l'URL, il sert aussi au balisage.
    const pairSlug = slugPair ?? "";
    const year = new Date().getFullYear();
    // Same rule as the prerendered title (vite.config.ts), which the client
    // used to overwrite on hydration with an em-dash variant.
    const title = lang === "fr"
      ? fitBrandedTitle(`${toolA.name} vs ${toolB.name} : comparatif ${year}`)
      : fitBrandedTitle(`${toolA.name} vs ${toolB.name}: comparison ${year}`);

    // Decision-framing description: verb-driven, no audience assumption, no hardcoded copy.
    const guide = affiliateComparisonGuides[slugPair || '']?.[lang] || pilotComparisonGuides[slugPair || '']?.[lang] || (slugPair === "chatgpt-vs-claude" ? chatgptClaudeGuides[lang] : slugPair === "activecampaign-vs-klaviyo" ? activeCampaignKlaviyoGuides[lang] : undefined);
    const decisionLine = guide?.intro ?? (battleDataForSeo
      ? (lang === "fr"
          ? (battleDataForSeo.comparison.decisionSummary || battleDataForSeo.comparison.mainDifference)
          : (battleDataForSeo.comparison.decisionSummary || battleDataForSeo.comparison.mainDifference))
      : (lang === "fr" ? "Deux logiques différentes, un seul bon choix selon ton usage." : "Two different logics, one right choice for your use case."));
    // Même phrase que le prérendu (vite.config.ts) pour les duels publiés : le
    // client ne réécrit plus à l'hydratation ce que Google a lu.
    const featuredPair = COMPARISONS.find(pair => pair.slugPair === pairSlug);
    const desc = featuredPair
      ? comparisonMetaDescription({
          lang,
          toolAName: toolA.name,
          toolBName: toolB.name,
          summary: lang === "fr" ? featuredPair.summary : featuredPair.summaryEn,
        })
      : lang === "fr"
      ? `${toolA.name} vs ${toolB.name} : ${decisionLine} Prix réels, verdict ToolTrim et critères de décision.`
      : `${toolA.name} vs ${toolB.name}: ${decisionLine} Real pricing, ToolTrim verdict and decision criteria.`;

    const url = `${SEO_BASE}/${lang}/comparatif/${pairSlug}`;
    setSeoTags({ title, description: desc, url, locale: lang === "fr" ? "fr_FR" : "en_US" });
    if (isFeaturedPair) removeNoindex();
    else setNoindex();
    setHreflang(`/${lang}/comparatif/${pairSlug}`);

    // Per-page AI summary for GEO/generative engines.
    const aiSummary = `${toolA.name} vs ${toolB.name}: ${decisionLine}`;
    setMeta("ai-summary", aiSummary);

    // Freshness signal for AI crawlers — use most specific date available.
    const verifiedDate = guide?.checkedAt || (battleDataForSeo
      ? (battleDataForSeo.lastUpdatedAt || battleDataForSeo.checkedAt || "")
      : "");
    if (verifiedDate) setMeta("data-verified-date", verifiedDate);

    // Balisage construit par src/lib/comparisonSchema.ts, partage avec le
    // prerendu : le client annoncait un Article que le prerendu n'emettait
    // pas, donc Googlebot ne le voyait pas.
    setJsonLd("compare-jsonld", comparisonJsonLd({
      base: SEO_BASE,
      lang,
      slugPair: pairSlug,
      title,
      description: desc,
      toolA,
      toolB,
    }));

    return () => {
      removeNoindex();
      cleanupSeo(["compare-jsonld", "compare-faq-jsonld"]);
    };
  }, [toolA, toolB, lang, slugPair, battleDataForSeo, isFeaturedPair]);

  /* When a slug doesn't resolve to a real tool the page renders a "not found"
     state, and the effect above bails out before setting any tag — which left
     these URLs indexable with no canonical at all. That is the case Search
     Console reported for /comparatif/canva-vs-photoshop-elements. */
  const pairNotFound = !loading && (!parsedPair || !toolA || !toolB);
  useEffect(() => {
    if (!pairNotFound) return;
    setNoindex();
    return () => removeNoindex();
  }, [pairNotFound]);

  if (loading && staleLoading) {
    return (
      <div className="cp-not-found">
        <div className="cp-not-found-inner">
          <span className="cp-eyebrow">{t("Problème de connexion", "Connection issue")}</span>
          <h1 className="cp-not-found-title">
            {t("Le serveur ne répond pas. Réessaye dans un instant.", "Server isn't responding. Try again in a moment.")}
          </h1>
          <p className="cp-not-found-body">
            {t(
              "Vérifie ta connexion internet et réessaie. Si le problème persiste, consulte la liste des comparatifs.",
              "Check your internet connection and try again. If it persists, browse all comparisons."
            )}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="tt-button-primary" onClick={() => window.location.reload()}>
              {t("Réessayer", "Try again")}
            </button>
            <Link to={`${prefix}/comparatifs`} className="tt-button-secondary">
              {t("Voir tous les comparatifs", "See all comparisons")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-label={t("Chargement en cours", "Loading")}>
        <div style={{ width: 32, height: 32, borderRadius: "var(--radius-circle)", border: "3px solid #DADAD4", borderTopColor: "#222222", animation: "spin 0.8s linear infinite" }} aria-hidden="true" />
        <span className="sr-only">{t("Chargement en cours…", "Loading…")}</span>
      </div>
    );
  }

  if (!parsedPair || !toolA || !toolB) {
    return (
      <div className="cp-not-found">
        <div className="cp-not-found-inner">
          <span className="cp-eyebrow">{t("Comparatif introuvable", "Comparison not found")}</span>
          <h1 className="cp-not-found-title">
            {t("Ce comparatif n'existe pas.", "This comparison doesn't exist.")}
          </h1>
          <p className="cp-not-found-body">
            {t(
              "Le duel que tu cherches n'est pas encore dans notre base. Consulte la liste des comparatifs disponibles.",
              "The matchup you're looking for isn't in our database yet. Browse the available comparisons."
            )}
          </p>
          <Link to={`${prefix}/comparatifs`} className="tt-button-primary">
            {t("Voir tous les comparatifs →", "See all comparisons →")}
          </Link>
        </div>
      </div>
    );
  }

  const content = resolveComparisonContent(slugPair || "", toolA, toolB, lang);

  return <ComparisonDecisionPage toolA={toolA} toolB={toolB} content={content} slugPair={slugPair || ""} />;
};

export default ComparePage;
