import { toolRole } from "@/data/toolRoles";
import Split from "@/ds/Split/Split";
import { CURRENCY_RATE_DATE } from "@/lib/currencyRates";
import { toolTagline } from "@/data/toolTaglines";
import { getPersonalStackScope, getPersonalStackScopeEpoch } from "@/lib/personalStackStore";
import StackDiscovery from "@/components/stack/StackDiscovery";
import { buildStackDiscovery } from "@/lib/stackDiscovery";
import StackArrival from "@/components/stack/StackArrival";
import { useStackAccount } from "@/hooks/useStackAccount";
import { useAccountExperience } from "@/components/account/AccountExperienceProvider";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { normalizeToolCartState } from "@/lib/stackState";
import { Link } from "@/lib/routerLinks";
import { Plus, Check, Pencil, LayoutGrid, List, Compass } from "@/lib/icons";
import { toast } from "sonner";
import { UndoToast } from "@/ds/Toast/Toast";
import ToolLogo from "@/components/ToolLogo";
import Breadcrumb from "@/components/Breadcrumb";
import { AREA_COLORS, AREA_OTHER } from "@/lib/stackAreas";
import { scoreOverlapPairs } from "@/lib/stackOverlap";
import StackToolSheet from "@/components/stack/StackToolSheet";
import StackFindings, { type Finding } from "@/components/stack/StackFindings";
import ToolCard, { ToolCards, ToolGroups } from "@/ds/ToolCard/ToolCard";
import { fallDuration } from "@/ds/Gesture/Gesture";
import Button, { buttonAttrs, ClipboardButton, linkClass, TextButton } from "@/ds/Button/Button";
import ToolSearch, { SearchField } from "@/ds/ToolSearch/ToolSearch";
import Page from "@/ds/Page/Page";
import { DecisionLog } from "@/ds/Decision/Decision";
import { Notice, NoticeRows, NoticeText, StatusLine } from "@/ds/Notice/Notice";
import Toolbar, { FilterChips, IconSwitch, Section, SectionHead, SortSelect, ToolbarTools } from "@/ds/Toolbar/Toolbar";
import { comparisonPath } from "@/lib/comparisonLinks";
import { decisionSavingInCurrency, latestRemovedStackDecisions } from "@/lib/stackDecisions";
import { useLang } from "@/hooks/useLang";
import { useStackPins } from "@/hooks/useStackPins";
import { isFreshFromOnboarding, markOnboarded, TRADE_LABELS, useStackWelcome } from "@/components/stack/StackPersonalWelcome";
import StackWelcomeToast from "@/components/stack/StackWelcomeToast";
import StackWelcome from "@/components/stack/StackWelcome";
import StackOnboarding from "@/components/stack/StackOnboarding";
import { writeStarterDraft } from "@/components/stack/StackStarter";
import { useStackUsage } from "@/hooks/useStackUsage";
import { useStackTrade } from "@/hooks/useStackTrade";
import { isUsageLevel } from "@/lib/personalStack";
import StackAccountPanel from "@/components/stack/StackAccountPanel";
import { useAddToStack } from "@/hooks/useAddToStack";
import { useCategories, useToolSummaries, useToolBySlug, type ToolSummary } from "@/hooks/useSupabaseData";
import { stackCatalogPrice, toolKey } from "@/lib/stackView";
import { stackDisplayLabel, stackPlacement, stackMapTerritories } from "@/lib/stackUsage";
import { useCurrency } from "@/hooks/useCurrency";
import { useStackPaidPlans, type PlanChoice } from "@/hooks/useStackPaidPlans";
import { usablePlans } from "@/components/stack/StackCostEditor";
import { stackMonthlyCost, toolMonthlyCost } from "@/lib/stackCost";
import { stackForAssistant } from "@/lib/stackExport";
import ConnectAssistantButton from "@/components/agents/ConnectAssistantButton";
import { convertAmount, formatAmount } from "@/lib/currencyRates";
import { pairKey, useStackDecisions } from "@/hooks/useStackDecisions";
import { trackEvent, whenAnalyticsReady } from "@/lib/analytics";
import { useStackRenewals } from "@/hooks/useStackRenewals";
import { getExplorerHref } from "@/lib/toolExploration";
import { SEO_BASE, setHreflang, setNoindex, setSeoTags } from "@/lib/seo";

const normalizeSearch = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** What the page knows about one tool's cost. */
type MapToolInfo = { cost: string; share: number; kind: "paid" | "free" | "unknown"; pending: boolean };


/** The review stacks (?demo=stack9 | unchecked2 | mixed2, development only): every assistant status for Claude, none looked at, a mix. */
const DEMO_STACKS: Record<string, string[]> = {
  stack9: ["notion", "stripe", "figma", "slack", "google-analytics", "canva", "hotjar", "milanote", "trello"],
  // Step 8d: no tool looked at yet (the assistant tile leaves), and a mix (its verdict names the one not looked at).
  unchecked2: ["google-sheets", "asana"],
  mixed2: ["notion", "asana"],
};
export default function CartPage() {
  const { t, lang, prefix } = useLang();
  const account = useStackAccount();
  const accountProfile = useAccountExperience();
  const arrival = useRef({ owner: account.user?.id, settled: false });
  if (arrival.current.owner !== account.user?.id) arrival.current = { owner: account.user?.id, settled: false };
  if (account.user && ["synced", "syncing", "unsaved"].includes(account.syncStatus)) arrival.current.settled = true;
  const { tools, loading } = useToolSummaries();
  const { categories } = useCategories();
  const { state, persistenceStatus, pinTool, unpinTool, restoreTool, requiresAccount, replaceState } = useStackPins();
  const { dailyRate, trade } = useStackTrade();
  const inventoryHeadingRef = useRef<HTMLHeadingElement>(null);
  const { addToStack: sharedAddToStack, flyingSlug } = useAddToStack();
  const addToStack = (slug: string, name: string, options: Parameters<typeof sharedAddToStack>[2] = {}) => {
    const wasEmpty = state.pinnedToolSlugs.length === 0;
    return sharedAddToStack(slug, name, { ...options, onAdded: () => {
      options.onAdded?.();
      if (wasEmpty) requestAnimationFrame(() => inventoryHeadingRef.current?.focus({ preventScroll: true }));
    } });
  };
  const [params, setParams] = useSearchParams();
  // Development only (18/11/2026): ?demo=stack9 loads a stack of nine tools with every assistant status (one click,
  // to set up, not documented, no official server, not checked) through the stack's own state, for reviews.
  useEffect(() => {
    const demo = DEMO_STACKS[params.get("demo") ?? ""];
    if (!import.meta.env.DEV || !demo) return;
    replaceState(normalizeToolCartState({ pinnedToolSlugs: demo }));
    const next = new URLSearchParams(params); next.delete("demo"); setParams(next, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // From the hub's stack line (step 8, 18/11/2026): /ma-stack#assistant lands on the « Votre assistant IA » tile once
  // it is drawn (the findings render after the stack loads; a few frames at most).
  useEffect(() => {
    if (window.location.hash !== "#assistant") return;
    let frames = 0, id = 0;
    const land = () => {
      const tile = document.querySelector<HTMLElement>('[data-card="assistant"]');
      if (tile) { tile.scrollIntoView({ block: "center" }); return; }
      if (++frames < 120) id = requestAnimationFrame(land);
    };
    id = requestAnimationFrame(land);
    return () => cancelAnimationFrame(id);
  }, []);
  const { renewals } = useStackRenewals();
  const [renewalSlug, setRenewalSlug] = useState<string | null>(null);
  // Back from a reminder (?rappel=agenda or email): counted once, then the address is clean again.
  useEffect(() => {
    const from = params.get("rappel");
    if (from !== "agenda" && from !== "email") return;
    const next = new URLSearchParams(params); next.delete("rappel"); setParams(next, { replace: true });
    return whenAnalyticsReady(() => trackEvent("stack_reminder_return", { source: from }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [domainFilter, setDomainFilter] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const lastToolButton = useRef<HTMLButtonElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [costEditorRequest, setCostEditorRequest] = useState<{slug:string;sequence:number;scope:string;epoch:number}|null>(null);
  const selectedSlug = params.get("outil");
  const lookup = useMemo(() => new Map(tools.flatMap((tool) => [[tool.id, tool], [toolKey(tool), tool]] as [string, ToolSummary][])), [tools]);
  const selectedTools = useMemo(() => Array.from(new Map(state.pinnedToolSlugs.flatMap((slug) => {
    const tool = lookup.get(slug);
    return tool ? [[tool.id, tool] as const] : [];
  })).values()), [state.pinnedToolSlugs, lookup]);
  const missing = state.pinnedToolSlugs.filter((slug) => !lookup.has(slug));
  const mapTerritories = useMemo(() => stackMapTerritories(selectedTools, categories, lang), [selectedTools, categories, lang]);
  const activeFilter = mapTerritories.some((territory) => territory.id === domainFilter) ? domainFilter : "all";
  const visibleMap = activeFilter === "all" ? mapTerritories : mapTerritories.filter((territory) => territory.id === activeFilter);
  const visibleIds = new Set(visibleMap.flatMap((territory) => territory.tools.map((tool) => tool.id)));
  const selected = selectedTools.find((tool) => toolKey(tool) === selectedSlug || tool.id === selectedSlug);
  const { tool: detail } = useToolBySlug(selected ? toolKey(selected) : undefined);
  // The hook can retain the preceding detail while a new selection loads.
  const resolved = selected && detail?.id === selected.id ? detail : selected;
  // Potential overlaps per tool, with the same rule as the Focus panel
  // (explicit catalogue alternative or shared catalogue uses), so the cards,
  // the summary and the panel always say the same thing. No score, no advice
  // to remove: the person decides.
  // Pairs kept on purpose (a decision) are no longer flagged anywhere.
  const { currency } = useCurrency();
  const hourly = dailyRate ? convertAmount(dailyRate.amount, dailyRate.currency, currency) / 7 : null;
  const { decisions, decide } = useStackDecisions(t, (amount) => `${formatAmount(amount, currency, lang)}${t("/mois", "/mo")}`, currency);
  const reviewScope = getPersonalStackScope();
  const reviewEpoch = getPersonalStackScopeEpoch(reviewScope);
  const [pairReview, setPairReview] = useState<{scope:string;epoch:number;key:string}|null>(null);
  const pairReviewTrigger = useRef<HTMLButtonElement | null>(null);
  const requestedReviewKey = pairReview?.scope === reviewScope && pairReview.epoch === reviewEpoch ? pairReview.key : null;
  const reviewKey = requestedReviewKey && decisions[requestedReviewKey]?.kind === "keep-both" && requestedReviewKey.split("|").every(slug => selectedTools.some(tool => toolKey(tool) === slug)) ? requestedReviewKey : null;
  const closePairReview = () => { setPairReview(null); requestAnimationFrame(() => { const target = pairReviewTrigger.current?.isConnected ? pairReviewTrigger.current : document.querySelector<HTMLElement>("[data-decision-entry] button") ?? document.getElementById("ms-all-title"); target?.focus({ preventScroll: true }); }); };
  // Monthly cost with the same rules as By use: freemium at 0 unless declared
  // paid, total converted at the site's dated rate (Michael, 7 Oct 2026).
  const plans = useStackPaidPlans();
  const monthlyOf = (tool: ToolSummary) => { const cost = toolMonthlyCost(tool, plans.isPaid, lang); return cost.kind === "paid" ? convertAmount(cost.monthly, cost.currency, currency) : 0; };
  const stackCost = stackMonthlyCost(selectedTools, plans.isPaid, currency, lang);
  // Area colours of the budget ring, stable across the whole stack. Area colours stay those of the whole stack.
  const colorOf = (id: string) => AREA_COLORS[Math.max(0, mapTerritories.findIndex((territory) => territory.id === id))] || AREA_OTHER;
  // Hero micro-bars (Screen Time style): tools and cost split by area, in the
  // budget ring's colours, and the share of the estimated cost to review.
  const areaCosts = useMemo(() => mapTerritories.map((territory) => ({ id: territory.id, label: territory.label, tools: territory.tools.length, cost: stackMonthlyCost(territory.tools, plans.isPaid, currency, lang).total })), [mapTerritories, plans.paid, plans.choices, currency, lang]);
  // Freemium question (Michael, 7 Oct 2026): asked once per tool, at the start
  // of the story, because it sets both the budget and the estimated cost to review.
  const freemiumTools = selectedTools.filter((tool) => stackCatalogPrice(tool, lang) === "Freemium");
  const unreviewed = freemiumTools.filter((tool) => !plans.isReviewed(toolKey(tool)));
  // Hero and Overlaps section share one computation: same pairs, same amount.
  const overlapScore = useMemo(() => scoreOverlapPairs(selectedTools, categories, plans.isPaid, currency, lang, decisions), [selectedTools, categories, plans.paid, plans.choices, currency, lang, decisions]);
  const reviewingPair = reviewKey ? (() => {
    const { [reviewKey]: _previous, ...otherChoices } = decisions;
    const scored = scoreOverlapPairs(selectedTools, categories, plans.isPaid, currency, lang, otherChoices).pairs.find(({a,b}) => pairKey(toolKey(a),toolKey(b)) === reviewKey);
    if (scored) return scored;
    const [a,b] = reviewKey.split("|").map(slug => lookup.get(slug));
    return a && b ? { a, b, shared: [], explicit: false, double: Math.min(monthlyOf(a),monthlyOf(b)) } : undefined;
  })() : undefined;
  const decisionPairs = reviewingPair && !overlapScore.pairs.some(({a,b}) => pairKey(toolKey(a),toolKey(b)) === reviewKey) ? [...overlapScore.pairs, reviewingPair] : overlapScore.pairs;
  // The map marks only tools still in an unsettled pair (pairs kept on purpose
  // and decided pairs no longer come out of scoreOverlapPairs).
  const pairedById = useMemo(() => {
    const map = new Map<string, ToolSummary[]>();
    for (const { a, b } of overlapScore.pairs) { map.set(a.id, [...(map.get(a.id) || []), b]); map.set(b.id, [...(map.get(b.id) || []), a]); }
    return map;
  }, [overlapScore]);
  const recos = useMemo(() => {
    const related = buildStackDiscovery({
      getCategoryLabel: (tool: ToolSummary) => stackDisplayLabel(stackPlacement(tool, categories, lang).label, lang),
      sourceTools: selectedTools, stackEntries: state.toolEntries, tools,
    });
    // M01 (14/11/2026): an everyday job the stack does not cover comes first, each idea saying the gap it fills.
    if (selectedTools.length < 2 || selectedTools.some((tool) => stackPlacement(tool, categories, lang).id === "finance")) return related;
    const inStack = new Set(selectedTools.map((tool) => tool.id));
    const preferred = ["tiime", "indy", "pennylane", "qonto", "freebe", "stripe"];
    const finance = tools.filter((tool) => !inStack.has(tool.id) && stackPlacement(tool, categories, lang).id === "finance" && toolRole(toolKey(tool), lang))
      .sort((a, b) => (preferred.indexOf(toolKey(a)) + 1 || 99) - (preferred.indexOf(toolKey(b)) + 1 || 99)).slice(0, 3);
    const gap = finance.map((tool) => ({
      tool, categoryLabel: t("Facturer", "Invoicing"), direction: "adjacent" as const, relatedSource: { id: selectedTools[0].id, slug: selectedTools[0].slug, name: selectedTools[0].name }, score: 1, stackState: "new" as const,
      reasonFr: toolRole(toolKey(tool), "fr") ?? "", reasonEn: toolRole(toolKey(tool), "en") ?? "",
    }));
    return [...gap, ...related.filter((candidate) => !finance.some((tool) => tool.id === candidate.tool.id))];
  }, [selectedTools, categories, lang, state.toolEntries, tools]); // eslint-disable-line react-hooks/exhaustive-deps
  const unknownTools = selectedTools.filter((tool) => toolMonthlyCost(tool, plans.isPaid, lang).kind === "unknown");
  // One page logic (Oct 2026): the stack is shown once, at the centre, and
  // read through lenses; every open question is a card in one deck; a tool is
  // "checked" once nothing about it waits for an answer, and the ring says
  // how much of the stack is checked.
  const money = (value: number) => `${formatAmount(value, currency, lang)}${t("/mois", "/mo")}`;
  // All my tools: one grid of cards, sorted by the tab the person picks.
  // How much the person uses each paid tool: the one thing the catalogue cannot know.
  // Five levels (1 asleep to 5 flat out), kept in the personal stack: they follow the account.
  const { usage, setUsage: saveUsage } = useStackUsage();
  const setUsage = (slug: string, value: number | null) => saveUsage(slug, value !== null && isUsageLevel(value) ? value : null);
  // Grouping by area is a way to sort: one menu, four orders.
  const [sortBy, setSortBy] = useState<"area" | "cost" | "name" | "recent">("area");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const groupBy = sortBy === "area" ? "area" : "none";
  const [statusFilter, setStatusFilter] = useState<"all" | "review" | "overlap">("all");
  const addedAt = new Map(state.toolEntries.map((entry) => [entry.toolSlug, entry.addedAt || ""]));
  const listTools = selectedTools.filter((tool) => visibleIds.has(tool.id)).sort((a, b) => {
    const byName = a.name.localeCompare(b.name, lang);
    if (sortBy === "cost" || sortBy === "area") return monthlyOf(b) - monthlyOf(a) || byName;
    if (sortBy === "recent") return String(addedAt.get(toolKey(b)) || "").localeCompare(String(addedAt.get(toolKey(a)) || "")) || byName;
    return byName;
  });
  const pendingIds = new Set([...unreviewed, ...unknownTools].map((tool) => tool.id).concat([...pairedById.keys()]));
  const maxMonthly = Math.max(0, ...selectedTools.map(monthlyOf));
  const infoOf = (tool: ToolSummary): MapToolInfo => {
    const cost = toolMonthlyCost(tool, plans.isPaid, lang);
    const pending = pendingIds.has(tool.id);
    if (cost.kind === "paid") { const monthly = convertAmount(cost.monthly, cost.currency, currency); return { cost: `${formatAmount(monthly, currency, lang)}`, share: maxMonthly > 0 ? monthly / maxMonthly : 0, kind: "paid", pending }; }
    if (cost.kind === "unknown") return { cost: t("Prix ?", "Price?"), share: 0, kind: "unknown", pending };
    return { cost: cost.kind === "freemium-free" && !plans.isReviewed(toolKey(tool)) ? "Freemium" : t("Gratuit", "Free"), share: 0, kind: "free", pending };
  };
  // The deck: freemium plans first (they set the cost and the overlaps), then
  // the pairs, then the prices nobody has entered.
  const why = (shared: string[], explicit: boolean) => shared.length > 0
    ? t(`Usage commun : ${stackDisplayLabel(shared[0], lang).toLowerCase()}.`, `Shared use: ${shared[0].toLowerCase()}.`)
    : explicit ? t("Ces outils peuvent se remplacer selon vos besoins.", "These tools can replace each other depending on your needs.") : t("Ils font peut-être le même travail.", "They may do the same job.");
  const deckItems: Finding[] = [
    ...unreviewed.map((tool): Finding => ({
      key: `freemium:${tool.id}`, kind: "freemium", tools: [tool],
      title: t(`Quelle formule de ${tool.name} avez-vous\u00a0?`, `Which ${tool.name} plan do you have?`),
      detail: t("Gratuite ou payante, on ne juge pas. Ça complète juste votre budget.", "Free or paid, no judgement. It just completes your budget."),
      options: (() => { const paid = toolMonthlyCost(tool, () => true, lang); return paid.kind === "paid" ? [{ label: t("Version gratuite", "Free plan"), amount: 0 }, { label: t("Plan payant", "Paid plan"), amount: convertAmount(paid.monthly, paid.currency, currency) }] : undefined; })(),
      actions: [
        { label: t("Non, version gratuite", "No, free version"), onClick: () => { plans.choosePlan(toolKey(tool), null); trackEvent("stack_freemium_answer", { freemium: 1, paid: 0 }); } },
        { label: t("Oui, payant", "Yes, paid"), primary: true, onClick: () => { plans.setPaid(toolKey(tool), true); plans.markReviewed([toolKey(tool)]); trackEvent("stack_freemium_answer", { freemium: 1, paid: 1 }); } },
      ],
      bulk: unreviewed.length > 1 ? { label: t(`Aucun n’est payant (${unreviewed.length})`, `None is paid (${unreviewed.length})`), onClick: () => { unreviewed.forEach(tool => plans.choosePlan(toolKey(tool), null)); trackEvent("stack_freemium_answer", { freemium: unreviewed.length, paid: 0, quick: true }); } } : undefined,
    })),
    ...decisionPairs.map(({ a, b, shared, explicit, double }): Finding => ({
      key: `pair:${pairKey(toolKey(a), toolKey(b))}`, kind: "pair", tools: [a, b],
      title: t(`${a.name} et ${b.name} font le même travail.`, `${a.name} and ${b.name} do the same job.`),
      detail: `${why(shared, explicit)} ${t("Lequel garder\u00a0?", "Which one stays?")}`, costs: [monthlyOf(a), monthlyOf(b)], stake: double,
      actions: [
        ...[[a, b], [b, a]].map(([keep, drop]) => ({ label: t(`Garder ${keep.name}`, `Keep ${keep.name}`), ariaLabel: t(`Garder ${keep.name}, retirer ${drop.name}`, `Keep ${keep.name}, remove ${drop.name}`),
          onClick: () => decide("keep-one", { slug: toolKey(keep), name: keep.name }, { slug: toolKey(drop), name: drop.name }, monthlyOf(drop), "stack") })),
        { label: t("Garder les deux", "Keep both"), onClick: () => decide("keep-both", { slug: toolKey(a), name: a.name }, { slug: toolKey(b), name: b.name }, 0, "stack") },
      ],
      link: { label: t("Comparer en détail", "Compare in detail"), to: comparisonPath(prefix, toolKey(a), toolKey(b)), onClick: () => trackEvent("stack_compare_click", { source: "deck", a: toolKey(a), b: toolKey(b) }) },
    })),
    ...unknownTools.map((tool): Finding => ({
      key: `price:${tool.id}`, kind: "price", tools: [tool],
      title: t(`Quelle formule de ${tool.name} avez-vous\u00a0?`, `Which ${tool.name} plan do you have?`),
      detail: t("Ce prix manque : l’outil reste exclu du budget renseigné.", "This price is missing: the tool is excluded from the recorded budget."),
      savePrice: (amount, invoiceCurrency) => { plans.setChoice(toolKey(tool), { source: "custom", amount, currency: invoiceCurrency, period: "monthly" }); trackEvent("stack_price_saved", { tool_slug: toolKey(tool), source: "card" }); },
      actions: [{ label: t("Ajouter le prix", "Add the price"), primary: true, ariaLabel: t(`Ajouter le prix de ${tool.name}`, `Add the price of ${tool.name}`), onClick: () => { lastToolButton.current = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null; selectTool(toolKey(tool), true); } }],
    })),
  ];
  const reviewingFinding = reviewKey ? deckItems.find(item => item.key === `pair:${reviewKey}`) : null;
  if (reviewingFinding) {
    reviewingFinding.detail = t("Votre choix actuel : garder les deux. Il reste conservé tant que vous ne confirmez pas une autre réponse.", "Your current choice is to keep both. It stays saved until you confirm another answer.");
    reviewingFinding.actions = reviewingFinding.actions.map(action => ({ ...action, onClick: () => { action.onClick(); closePairReview(); } }));
    reviewingFinding.cancelReview = { label: t("Annuler la révision", "Cancel review"), onClick: closePairReview };
  }
  // The first plan or price question gets the tool's catalogue plans, one tap
  // each: most of the time the price is known, the plan is what is missing.
  const usagePending = selectedTools.length > 1 ? selectedTools.filter(tool => monthlyOf(tool) > 0 && !usage[toolKey(tool)]).length : 0;
  const planItem = deckItems.find((item) => item.kind === "freemium" || item.kind === "price");
  const planTool = planItem?.tools[0];
  const { tool: planDetail } = useToolBySlug(planTool ? toolKey(planTool) : undefined);
  if (planItem && planTool && planDetail && planDetail.id === planTool.id) {
    const slug = toolKey(planTool);
    const SEATS = /seat|utilisateur|membre|collaborateur|per user/i;
    const answer = (choice: PlanChoice | null, label: string, monthly: number) => {
      const undo = plans.choosePlan(slug, choice, planItem.kind === "freemium");
      trackEvent("stack_plan_pick", { tool_slug: slug, plan: label, source: "card" });
      toast(t(`Noté : ${planTool.name} ${label}${monthly > 0 ? `, ${money(monthly)}` : ""}.`, `Noted: ${planTool.name} ${label}${monthly > 0 ? `, ${money(monthly)}` : ""}.`), {
        duration: 5000, action: { label: t("Annuler", "Undo"), onClick: undo },
      });
    };
    const options = usablePlans(planDetail, lang).map((plan) => {
      const monthly = convertAmount(plan.billingPeriod === "annual" ? plan.nativeAmount! / 12 : plan.nativeAmount!, plan.nativeCurrency as never, currency);
      const perSeat = !!plan.pricingUnit && SEATS.test(plan.pricingUnit);
      return { key: plan.planKey, label: plan.displayName, monthly, perSeat, note: perSeat ? t("par utilisateur", "per user") : plan.billingPeriod === "annual" ? t("facturé à l’année", "billed yearly") : undefined,
        pick: (seats = 1) => answer({ source: "plan", label: plan.displayName, amount: plan.nativeAmount!, currency: plan.nativeCurrency as never, period: plan.billingPeriod as "monthly" | "annual", perSeat, seats: perSeat ? seats : undefined }, perSeat && seats > 1 ? `${plan.displayName} × ${seats}` : plan.displayName, monthly * (perSeat ? seats : 1)) };
    });
    options.sort((x, y) => x.monthly - y.monthly).splice(planItem.kind === "freemium" ? 3 : 4);
    if (options.length) planItem.plans = [...(planItem.kind === "freemium" ? [{ key: "free", label: t("Version gratuite", "Free plan"), monthly: 0, pick: () => answer(null, t("gratuit", "free"), 0) }] : []), ...options];
  }
  // What was already decided: estimated savings and pairs kept on purpose.
  const pinnedKeys = new Set(selectedTools.map(toolKey));
  const keptBoth = Object.entries(decisions).filter(([key, d]) => d.kind === "keep-both" && key.split("|").every((slug) => pinnedKeys.has(slug))).map(([key]) => key);
  const pastSavings = latestRemovedStackDecisions(decisions, pinnedKeys);
  const saved = pastSavings.reduce((sum, d) => sum + (decisionSavingInCurrency(d, currency) ?? 0), 0);
  const unknownSavings = pastSavings.some((d) => d.saving > 0 && decisionSavingInCurrency(d, currency) === null);
  // Reviewing a saved decision never deletes it; replacement happens only on confirmation.
  const history = (keptBoth.length > 0 || unknownSavings) && <DecisionLog
    note={unknownSavings ? t("Baisse estimée : devise inconnue.", "Estimated reduction: currency unknown.") : undefined}
    entries={keptBoth.flatMap(key => {
      const [a,b] = key.split("|").map(slug => lookup.get(slug));
      if (!a || !b) return [];
      return [{ id: key, text: t(`${a.name} et ${b.name} : vous gardez les deux.`, `${a.name} and ${b.name}: you keep both.`),
        action: <TextButton onClick={event => { pairReviewTrigger.current = event.currentTarget; setPairReview({scope:reviewScope,epoch:reviewEpoch,key}); requestAnimationFrame(() => {document.querySelector('[data-card="decision"]')?.scrollIntoView({block:"center"});document.querySelector<HTMLElement>('[data-card="decision"] h3')?.focus({preventScroll:true});}); }}>{t("Revoir ce choix", "Review this choice")}</TextButton> }];
    })} />;
  const empty = state.pinnedToolSlugs.length === 0;
  const showSearch = empty || searchOpen;
  const existingIds = new Set(selectedTools.map((tool) => tool.id));
  const searchResults = useMemo(() => {
    const term = normalizeSearch(query);
    if (!term) return [];
    return tools.filter((tool) => normalizeSearch(`${tool.name} ${toolKey(tool)}`).includes(term))
      .sort((a, b) => {
        const rank = (tool: ToolSummary) => normalizeSearch(tool.name) === term ? 0 : normalizeSearch(tool.name).startsWith(term) ? 1 : 2;
        return rank(a) - rank(b) || a.name.localeCompare(b.name, lang);
      }).slice(0, 12);
  }, [query, tools, lang]);

  // Same title and description as the prerendered page, also after a
  // client-side navigation (the tab kept the previous page's title).
  useEffect(() => {
    setSeoTags({
      title: t("Ma stack — ToolTrim", "My stack — ToolTrim"),
      description: t("Composez et suivez votre stack d'outils SaaS avec ToolTrim.", "Build and track your SaaS tool stack with ToolTrim."),
      url: `${SEO_BASE}/${lang}/ma-stack`,
      locale: lang === "fr" ? "fr_FR" : "en_US",
    });
    setHreflang(`/${lang}/ma-stack`);
    // setSeoTags removes any noindex: the personal stack stays out of the index.
    setNoindex();
  }, [lang, t]);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);
  useEffect(() => {
    if (selectedSlug && !selected && !missing.includes(selectedSlug)) {
      const next = new URLSearchParams(params);
      next.delete("outil");
      setParams(next, { replace: true });
    }
  }, [selectedSlug, selected, state.pinnedToolSlugs, params, setParams]);

  function selectTool(slug: string, editCost = false, renewal = false) {
    setRenewalSlug(renewal ? slug : null);
    setCostEditorRequest(previous => editCost ? {slug, sequence:(previous?.sequence ?? 0) + 1, scope:reviewScope, epoch:reviewEpoch} : null);
    const target = lookup.get(slug);
    if (target && !visibleIds.has(target.id)) setDomainFilter("all");
    const next = new URLSearchParams(params);
    next.set("outil", slug);
    setParams(next, { state: { skipScrollReset: true }, preventScrollReset: true });
    trackEvent("stack_tool_open", { tool_slug: slug });
  }
  function closeInspector() {
    setCostEditorRequest(null);
    setRenewalSlug(null);
    const selectedId = selected?.id;
    if (!lastToolButton.current?.isConnected && selectedId) {
      lastToolButton.current = document.querySelector<HTMLButtonElement>(`[data-tool-id="${CSS.escape(selectedId)}"]`);
    }
    const next = new URLSearchParams(params);
    next.delete("outil");
    setParams(next, { replace: true, state: { skipScrollReset: true }, preventScrollReset: true });
    requestAnimationFrame(() => {
      const button = lastToolButton.current?.isConnected ? lastToolButton.current
        : selectedId ? document.querySelector<HTMLButtonElement>(`[data-tool-id="${CSS.escape(selectedId)}"]`) : null;
      button?.focus({ preventScroll: true });
    });
  }
  function removeTool(slug: string, name: string) {
    const index = state.toolEntries.findIndex((entry) => entry.toolSlug === slug);
    const entry = state.toolEntries[index];
    if (!entry) return;
    // The trim (planche, « Huit gestes »): the card falls, then the tool leaves the stack.
    const id = lookup.get(slug)?.id;
    const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // The card falls only where it is seen (edit mode); from the sheet, which covers it, the tool leaves at once so
    // nothing is lost to a reload during the fall.
    if (id && !still && editing) { setLeaving((ids) => [...ids, id]); window.setTimeout(() => { unpinTool(slug); setLeaving((ids) => ids.filter((other) => other !== id)); }, fallDuration); }
    else unpinTool(slug);
    trackEvent("stack_remove", { tool_slug: slug, source: editing ? "edit" : "sheet" });
    closeInspector();
    requestAnimationFrame(() => addRef.current?.focus({ preventScroll: true }));
    // Planche « Retrait avec annulation »: an ink pill with « Annuler », no countdown drawn.
    const undoMs = 6000;
    toast.custom((id) => <UndoToast message={t(`${name} retiré de ma stack.`, `${name} removed from your stack.`)} undoLabel={t("Annuler", "Undo")}
      // Système ToolTrim, le sourire : poli, une fois par geste.
      onUndo={() => { toast.dismiss(id); restoreTool(entry, index); toast(t(`${name} est de retour. On ne juge pas.`, `${name} is back. No judgement.`), { duration: 2500 }); }} />, { duration: undoMs });
  }
  // Filter motion (FLIP): cards leaving the filter fade out first, the ones
  // that stay glide to their new place, the ones arriving fade in, staggered.
  // Motion explains the change instead of a jump. Off for reduced motion.
  const gridRef = useRef<HTMLDivElement>(null);
  const flipFrom = useRef<Map<string, DOMRect> | null>(null);
  const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function cardsById() {
    return new Map([...(gridRef.current?.querySelectorAll<HTMLElement>("[data-flip-id]") || [])].map((el) => [el.dataset.flipId as string, el]));
  }
  function sortTo(next: "area" | "cost" | "name" | "recent") {
    if (next === sortBy) return;
    if (!reducedMotion()) flipFrom.current = new Map([...cardsById()].map(([cardId, el]) => [cardId, el.getBoundingClientRect()]));
    setSortBy(next);
    trackEvent("stack_sort", { sort: next });
  }
  useLayoutEffect(() => {
    const from = flipFrom.current;
    flipFrom.current = null;
    if (!from || reducedMotion()) return;
    let arriving = 0;
    cardsById().forEach((el, cardId) => {
      const before = from.get(cardId);
      const now = el.getBoundingClientRect();
      if (before) {
        const dx = before.left - now.left, dy = before.top - now.top;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2, .8, .2, 1)" });
      } else {
        el.animate([{ opacity: 0, transform: "translateY(10px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: Math.min(arriving++ * 35, 280), easing: "cubic-bezier(.2, .8, .2, 1)", fill: "backwards" });
      }
    });
  }, [activeFilter, sortBy, groupBy, layout, statusFilter]);

  // One card per tool, the same in every view: logo, name, area, what the
  // person pays and one status. The views only change the arrangement.
  const statusOf = (tool: ToolSummary): "ok" | "review" | "overlap" => pairedById.has(tool.id) ? "overlap"
    : unreviewed.some((item) => item.id === tool.id) || unknownTools.some((item) => item.id === tool.id) ? "review" : "ok";
  function renderTool(tool: ToolSummary) {
    const active = selected?.id === tool.id;
    const area = mapTerritories.find((territory) => territory.tools.some((member) => member.id === tool.id));
    const slug = state.pinnedToolSlugs.find((pinned) => lookup.get(pinned)?.id === tool.id) || toolKey(tool);
    const info = infoOf(tool);
    const areaLabel = area ? (area.id === "assist" ? t("IA", "AI") : area.label) : "";
    // One card per tool (src/ds/ToolCard), the same in every view; the area joins the status only when the list is not grouped by area.
    return <ToolCard key={tool.id} lang={lang} tool={tool} role={toolRole(toolKey(tool), lang) ?? (toolTagline(toolKey(tool), lang) || undefined)} amount={info.kind === "unknown" || info.cost === "Freemium" ? "" : info.cost} pending={info.kind === "unknown" || info.cost === "Freemium"} monthly={info.kind === "paid"}
      status={statusOf(tool)} area={groupBy !== "area" ? areaLabel || undefined : undefined} areaColor={area ? colorOf(area.id) : undefined} selected={active} editing={editing}
      onOpen={(button) => { lastToolButton.current = button; if (active) closeInspector(); else selectTool(toolKey(tool)); }}
      onRemove={() => removeTool(slug, tool.name)} leaving={leaving.includes(tool.id)} />;
  }



  // Add search: on top for an empty stack, in My tools otherwise (the add
  // action is a quiet button there, not a hero CTA).
  const welcome = useStackWelcome({ empty: false, pending: deckItems.length, cards: usagePending });
  const closeSearch = () => { setSearchOpen(false); addRef.current?.focus(); };
  const searchPanel = showSearch && <ToolSearch id="ms-search" label={t("Ajouter un outil", "Add a tool")}
    field={<SearchField inputRef={searchRef} id={empty ? "ms-first-tool" : undefined} value={query} onChange={setQuery}
      placeholder={t("Rechercher par nom…", "Search by name…")} label={t("Ajouter un outil à ma stack", "Add a tool to my stack")}
      onClose={empty ? undefined : closeSearch} closeLabel={t("Fermer la recherche", "Close search")} />}
    status={query.trim() ? (searchResults.length === 0 ? t("Aucun outil trouvé.", "No tools found.") : t("Résultats du catalogue", "Catalogue results")) : undefined}
    results={query.trim() ? searchResults.map((tool) => {
      const present = existingIds.has(tool.id);
      return { id: tool.id, tool, present,
        addLabel: present ? t(`${tool.name} est dans votre stack`, `${tool.name} is in your stack`) : t(`Ajouter ${tool.name}`, `Add ${tool.name}`),
        renderLink: (className: string, content: ReactNode) => <Link className={className} to={`${prefix}/tool/${toolKey(tool)}`}>{content}</Link>,
        onAdd: (row: HTMLElement | null) => addToStack(toolKey(tool), tool.name, { origin: row }) };
    }) : undefined} />;

  const awaitingInitialStack = account.enabled && (!account.authInitialized ||
    (!!account.user && loading && !empty && selectedTools.length === 0) ||
    (!!account.user && empty && (account.syncStatus === "connecting" || accountProfile.status === "loading")));
  if (awaitingInitialStack) return <StackArrival />;
  if (account.enabled && account.user && empty && !arrival.current.settled &&
      (account.pendingDraftChoice || account.conflict || account.syncStatus === "error")) {
    return <StackArrival pending={false}><StackAccountPanel empty /></StackArrival>;
  }
  if (requiresAccount) return <StackWelcome />;

  // First tool: one question, a search and four one-click suggestions (accounts branch, 23/10).
  // Signed in with an empty stack: a short setup in the person's own space; the picks become the stack at the end.
  if (empty) return <div className="ms-page ms-page--start">
    <Breadcrumb items={[{ label: t("Ma stack", "My stack") }]} includeSchema={false} />
    <StackOnboarding onOpen={(slugs, welcome) => {
      const added = slugs.filter((slug) => pinTool(slug));
      if (added.length) {
        writeStarterDraft([]); markOnboarded();
        requestAnimationFrame(() => inventoryHeadingRef.current?.focus({ preventScroll: true }));
        const placed = added.map((slug) => lookup.get(slug)).filter((tool): tool is ToolSummary => !!tool).slice(0, 3);
        toast.custom(() => <StackWelcomeToast title={welcome} tools={placed}
          detail={t(`${added.length} outil${added.length > 1 ? "s" : ""} bien rangé${added.length > 1 ? "s" : ""}. La suite se passe juste en dessous.`, `${added.length} tool${added.length > 1 ? "s" : ""} neatly in place. What’s next is right below.`)} />, { duration: 6000 });
      }
    }} />
    <StackAccountPanel empty />
    {persistenceStatus.state === "degraded" && <Notice name="storage" role="status"><NoticeText>{persistenceStatus.issue === "current-corrupt" || persistenceStatus.issue === "backup-corrupt" ? t("La sauvegarde locale est illisible. Vous pouvez constituer une nouvelle stack.", "The local snapshot cannot be read. You can build a new stack.") : t("Le navigateur ne permet pas l’enregistrement local. Votre stack reste disponible pour cette session.", "Your browser cannot save locally. Your stack remains available for this session.")}</NoticeText></Notice>}
    {persistenceStatus.state === "recovered" && <Notice name="storage" role="status"><NoticeText>{t("Votre stack a été récupérée depuis la sauvegarde locale.", "Your stack was recovered from the local backup.")}</NoticeText></Notice>}
  </div>;

  return <Page>
    {/* Topbar breadcrumb like every other page ("Home / My stack"); a personal
        page, so no structured data. */}
    <Breadcrumb items={[{ label: t("Ma stack", "My stack") }]} includeSchema={false} />
    {/* Ma Stack (Oct 2026): a title with the verdict and how much of the stack
        is checked, then the stack itself at the centre, read through lenses,
        and the next decision beside it. On a phone the deck comes first. */}
    {/* En-tête de page du système (src/ds/PageHead) : salut, surtitre, grand titre, chiffres, une phrase, les faits ; l'action rare à droite. */}
    {persistenceStatus.state === "degraded" && <Notice name="storage" role="status"><NoticeText>{persistenceStatus.issue === "current-corrupt" || persistenceStatus.issue === "backup-corrupt"
      ? t("La sauvegarde locale est illisible. Vous pouvez constituer une nouvelle stack.", "The local snapshot cannot be read. You can build a new stack.")
      : t("Le navigateur ne permet pas l’enregistrement local. Votre stack reste disponible pour cette session.", "Your browser cannot save locally. Your stack remains available for this session.")}</NoticeText></Notice>}
    {persistenceStatus.state === "recovered" && <Notice name="storage" role="status"><NoticeText>{t("Votre stack a été récupéré depuis la sauvegarde locale.", "Your stack was recovered from the local backup.")}</NoticeText></Notice>}



    {!empty && <>
      {/* The findings module: the price first, then one decision at a time,
          then the summary once everything is settled. */}
      {(() => {
        const fmt = (amount: number) => formatAmount(amount, currency, lang);
        const resolved = Object.entries(decisions).flatMap(([key, decision]) => {
          const [x, y] = key.split("|").map((slug) => lookup.get(slug));
          if (!x || !y) return [];
          if (decision.kind === "keep-both" && !(pinnedKeys.has(toolKey(x)) && pinnedKeys.has(toolKey(y)))) return [];
          return [{ key, a: x, b: y, kind: decision.kind === "keep-both" ? "keep-both" as const : "keep-one" as const, kept: lookup.get(decision.kept)?.name, removed: decision.removed ? lookup.get(decision.removed)?.name : undefined, at: decision.at }];
        }).sort((x, y) => String(y.at).localeCompare(String(x.at)));
        return <StackFindings welcome={{ ...welcome, titleRef: inventoryHeadingRef, action: deckItems.length > 0 || usagePending > 0 ? <Button variant="primary" size="lg" onClick={() => {
          const target = document.querySelector<HTMLElement>(deckItems.length > 0 ? '[data-card="decision"]' : '[data-card="usage-tile"]');
          target?.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
          target?.querySelector<HTMLElement>("h3, button")?.focus({ preventScroll: true });
        }}>{deckItems.length > 0 ? t("Répondre à la première", "Answer the first one") : t("Jouer la première carte", "Play the first card")}</Button> : undefined, secondary: state.toolEntries.some(entry => entry.intent === "stack" && lookup.has(entry.toolSlug)) ? <Link
          {...buttonAttrs("raised")} to={getExplorerHref(prefix, { type: "stack" })}
          state={{ explorerCanGoBack: true, explorerReturnTo: `${prefix}/ma-stack`,
            explorerStackSources: state.toolEntries.filter(entry => entry.intent === "stack").flatMap(entry => { const tool = lookup.get(entry.toolSlug); return tool ? [toolKey(tool)] : []; }) }}
          onClick={() => trackEvent("stack_explorer_click", { source: "whole_stack" })}>
          <Compass aria-hidden />{t("Explorer autour de ma stack", "Explore around my stack")}
        </Link> : undefined }} currency={currency} converted={selectedTools.some(tool => { const cost = toolMonthlyCost(tool, plans.isPaid, lang); return cost.kind === "paid" && cost.currency !== currency; })} guide={isFreshFromOnboarding()} hourly={hourly} freeTools={selectedTools.filter(tool => monthlyOf(tool) === 0 && !unreviewed.some(item => item.id === tool.id) && !unknownTools.some(item => item.id === tool.id))} lang={lang} total={stackCost.total} format={fmt} toolCount={selectedTools.length}
          fit={selectedTools.filter((tool) => monthlyOf(tool) > 0).sort((x, y) => monthlyOf(y) - monthlyOf(x)).map((tool) => ({
            tool, cost: monthlyOf(tool), usage: usage[toolKey(tool)], setUsage: (value: number | null) => setUsage(toolKey(tool), value), detailHref: `${prefix}/tool/${toolKey(tool)}`,
          }))}
          onReviewTools={() => { document.getElementById("ms-all-title")?.scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" }); document.getElementById("ms-all-title")?.focus({ preventScroll: true }); }}
          areas={areaCosts.map((area) => ({ id: area.id, label: area.id === "assist" ? t("IA", "AI") : area.label, amount: area.cost, color: colorOf(area.id), tools: (mapTerritories.find((territory) => territory.id === area.id)?.tools || []).map((tool) => ({ tool, amount: monthlyOf(tool) })).filter((row) => row.amount > 0).sort((x, y) => y.amount - x.amount) }))}
          spend={selectedTools.filter((tool) => monthlyOf(tool) > 0).map((tool) => ({ tool, amount: monthlyOf(tool) })).sort((x, y) => y.amount - x.amount)}
          renewals={selectedTools.map((tool) => ({ tool, renewal: renewals[toolKey(tool)] }))}
          onRenewal={(tool) => { lastToolButton.current = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null; selectTool(toolKey(tool), false, true); }}
          items={deckItems} reviewFindingKey={reviewingFinding?.key} saved={saved} toReview={overlapScore.doubleTotal} resolved={resolved} history={history}
          onAddTool={() => { setEditing(false); setSearchOpen(true); requestAnimationFrame(() => document.getElementById("ms-search")?.scrollIntoView({ block: "center" })); }}
          trades={mapTerritories.filter((territory) => territory.tools.length > 0).length}
          covered={mapTerritories.filter((territory) => territory.tools.length > 0).map((territory) => territory.id)}
          territories={mapTerritories.map((territory) => ({ id: territory.id, tools: territory.tools }))}
          gaps={selectedTools.some((tool) => stackPlacement(tool, categories, lang).id === "finance") ? [] : [{ id: "finance", label: t("facturer", "invoice"), href: `${prefix}/category/finance-facturation` }]}
          exploreHref={state.toolEntries.some((entry) => entry.intent === "stack" && lookup.has(entry.toolSlug)) ? getExplorerHref(prefix, { type: "stack" }) : undefined}
          agentsHref={`${prefix}/agents`} />;
      })()}
      {/* Where the stack is saved: this browser, or the account. */}
      <StackAccountPanel empty={false} placement="notice" />
      <Page group>
        {/* 1. The stack itself, one box to see it: by area, as cards or as a list, sorted from a menu. Add and edit live here. */}
        <Section labelledBy="ms-all-title">
          <SectionHead title={t("Mes outils", "My tools")} titleId="ms-all-title" beside={<StackAccountPanel placement="inline" />}
            note={t("Rangés par domaine, du plus cher au moins cher.", "By area, most expensive first.")}
            action={<Button ref={addRef} variant="secondary" icon={<Plus />} onClick={() => { setEditing(false); setSearchOpen((open) => !open); }} aria-expanded={searchOpen} aria-controls="ms-search">{t("Ajouter un outil", "Add a tool")}</Button>} />
          {searchPanel}
          {(() => {
            const counts = { all: listTools.length, review: listTools.filter((tool) => statusOf(tool) === "review").length, overlap: listTools.filter((tool) => statusOf(tool) === "overlap").length };
            const shown = statusFilter === "all" ? listTools : listTools.filter((tool) => statusOf(tool) === statusFilter);
            const groups = groupBy === "area"
              ? mapTerritories.map((territory) => ({ id: territory.id, label: territory.id === "assist" ? t("IA", "AI") : territory.label, tools: shown.filter((tool) => territory.tools.some((member) => member.id === tool.id)) }))
                .filter((group) => group.tools.length > 0)
                .map((group) => ({ ...group, subtotal: group.tools.reduce((sum, tool) => sum + monthlyOf(tool), 0) }))
                .sort((x, y) => y.subtotal - x.subtotal)
              : [{ id: "all", label: "", tools: shown, subtotal: 0 }];
            return <>
              {/* Three controls, three affordances (src/ds/Toolbar): filter chips for what needs me, a menu to sort, icons for the layout. */}
              {/* The standard of web tools (18/11): what changes the content on the left (the sort), what changes the view or
                  the mode on the right (grid or list, then « Modifier », « Terminé » once on). */}
              <Toolbar>
                <SortSelect label={t("Trier mes outils", "Sort my tools")} caption={t("Trier :", "Sort:")} value={sortBy} onChange={sortTo} options={[
                  { value: "area", label: t("Domaine", "Area") }, { value: "cost", label: t("Coût", "Cost") }, { value: "name", label: t("Nom", "Name") }, { value: "recent", label: t("Ajout récent", "Recently added") }]} />
                <ToolbarTools>
                  <IconSwitch label={t("Affichage", "Layout")} value={layout} onChange={setLayout} options={[
                    { value: "grid", label: t("Grille", "Grid"), icon: <LayoutGrid aria-hidden /> }, { value: "list", label: t("Liste", "List"), icon: <List aria-hidden /> }]} />
                  <Button pressed={editing} icon={editing ? <Check /> : <Pencil />} onClick={() => { setSearchOpen(false); setEditing((value) => !value); }}>{editing ? t("Terminé", "Done") : t("Modifier", "Edit")}</Button>
                </ToolbarTools>
              </Toolbar>
              <ToolGroups id="ms-all-grid" ref={gridRef} label={t("Mes outils", "My tools")} layout={layout} grouped={false} editing={editing}
                empty={shown.length === 0 ? t("Rien ici. Tout est à jour.", "Nothing here. All up to date.") : undefined}>
                {/* One continuous grid (DESIGN_DECISIONS, 11/11, « Grille d'inventaire continue, pastille de domaine sur chaque
                    carte »): the cards in the areas' order, one after the other, the area's dot on each card. */}
                <ToolCards layout={layout}>{groups.flatMap((group) => group.tools).map(renderTool)}</ToolCards>
                              </ToolGroups>
            </>;
          })()}
          {/* The stack as words for any assistant, with no account (29/12/2026). It says what leaves, before the click. */}
          <Notice name="copy-for-assistant" title={t("Ma stack, pour mon assistant IA", "My stack, for my AI assistant")} actions={<>
            <ConnectAssistantButton place="ma-stack" />
            <ClipboardButton label={t("Copier ma stack", "Copy my stack")} done={t("Copié", "Copied")} onCopied={() => trackEvent("stack_copy_for_assistant", { tools: selectedTools.length })}
              value={async () => stackForAssistant({ lang, currency, total: stackCost.total, trade: trade ? t(...TRADE_LABELS[trade]) : undefined, date: new Date(),
                overlaps: overlapScore.pairs.map((pair) => [pair.a.name, pair.b.name]),
                tools: [...selectedTools].sort((x, y) => monthlyOf(y) - monthlyOf(x)).map((tool) => { const level = usage[toolKey(tool)]; return { tool, area: mapTerritories.find((territory) => territory.tools.some((member) => member.id === tool.id))?.label,
                  cost: toolMonthlyCost(tool, plans.isPaid, lang), usage: isUsageLevel(level) ? level : undefined }; }) })} /></>}>
            <NoticeText>{t("Demandez-lui où économiser. Connectez-le à ToolTrim, ou copiez votre stack pour la coller dans la conversation. Le tarif journalier n'est pas copié.", "Ask it where to save money. Connect it to ToolTrim, or copy your stack to paste into the chat. The day rate is not copied.")}</NoticeText>
          </Notice>
        </Section>

        <StackDiscovery key={`${reviewScope}:${reviewEpoch}`} candidates={recos} lang={lang} prefix={prefix}
          note={recos[0]?.categoryLabel === t("Facturer", "Invoicing") ? t("Votre stack ne facture pas encore. Voici de quoi combler ce manque.", "Your stack doesn't invoice yet. Here's how to fill the gap.") : undefined}
          sourceIds={selectedTools.map(tool => tool.id)} selectedIds={selectedTools.map(tool => tool.id)} pendingSlug={flyingSlug}
          explorerSources={state.toolEntries.filter(entry => entry.intent === "stack").flatMap(entry => { const tool = lookup.get(entry.toolSlug); return tool ? [toolKey(tool)] : []; })}
          onAdd={(tool, origin) => addToStack(toolKey(tool), tool.name, { origin, onAdded: () => trackEvent("stack_reco_add", { tool: toolKey(tool) }) })} />
      </Page>

      <StackToolSheet key={`${reviewScope}:${reviewEpoch}`} openRenewal={!!selected && renewalSlug === toolKey(selected)} editCostRequest={costEditorRequest?.scope === reviewScope && costEditorRequest.epoch === reviewEpoch ? costEditorRequest : null} tool={selected || null} detail={resolved} pairs={overlapScore.pairs} categories={categories} paid={plans} currency={currency} prefix={prefix} lang={lang}
        catalog={tools} stackIds={existingIds}
        onClose={closeInspector} onReturnFocus={() => { if (lastToolButton.current?.isConnected) lastToolButton.current.focus({ preventScroll: true }); }} onSelect={selectTool}
        onRemove={() => selected && removeTool(state.pinnedToolSlugs.find((slug) => lookup.get(slug)?.id === selected.id) || toolKey(selected), selected.name)} />
      {missing.length > 0 && <Notice name="unavailable" title={t("Outils indisponibles", "Unavailable tools")}>
        <NoticeText>{t("Ces références ne sont plus disponibles dans le catalogue actuel. Votre sélection est conservée.", "These references are unavailable in the current catalogue. Your selection is retained.")}</NoticeText>
        <NoticeRows rows={missing.map((slug) => ({ id: slug, label: slug, action: <TextButton tone="danger" onClick={() => removeTool(slug, slug)}>{t("Retirer de ma stack", "Remove from stack")}</TextButton> }))} />
        {loading && <StatusLine icon={null} live>{t("Actualisation du catalogue…", "Refreshing catalogue…")}</StatusLine>}
      </Notice>}
    </>}
  </Page>;
}
