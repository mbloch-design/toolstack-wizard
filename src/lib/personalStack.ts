import { normalizeToolCartState, type ToolCartState, type StackNeed } from "./stackState.js";
import type { PlanChoice } from "./stackPlanChoice.js";
import { normalizeStackDecisions, type StackDecision } from "./stackDecisions.js";
import { isCurrency } from "./currencyRates.js";
import { isRenewal, type Renewal } from "./stackRenewals.js";
import { currentToolSlug, withCurrentToolKeys } from "./mergedTools.js";

export type PersonalStackV4 = {
  version: 4;
  selection: ToolCartState;
  billing: { paid: string[]; reviewed: string[]; choices: Record<string, PlanChoice> };
  decisions: Record<string, StackDecision>;
  /** How much the person uses each paid tool, 1 (asleep) to 5 (flat out). */
  usage: Record<string, UsageLevel>;
  /** The person's trade, chosen during the signed-in onboarding; null until then. */
  trade: Trade | null;
  /** The person's daily rate, from the onboarding: it prices their time in recommendations. */
  dailyRate: DailyRate | null;
  /** Renewal or trial-end date of a tool, written by the person. Left out while empty: older snapshots stay identical. */
  renewals?: Record<string, Renewal>;
};

export type DailyRate = { amount: number; currency: "EUR" | "USD" | "GBP" };
export function isDailyRate(value: unknown): value is DailyRate {
  return isRecord(value) && typeof value.amount === "number" && Number.isFinite(value.amount) && value.amount >= 1 && value.amount <= 100000
    && (value.currency === "EUR" || value.currency === "USD" || value.currency === "GBP");
}

export const TRADES = ["dev", "designer", "consultant", "content", "ops", "solo"] as const;
export type Trade = typeof TRADES[number];
export function isTrade(value: unknown): value is Trade {
  return typeof value === "string" && (TRADES as readonly string[]).includes(value);
}

export type UsageLevel = 1 | 2 | 3 | 4 | 5;

export type PersonalStackRecord = {
  state: PersonalStackV4;
  revision: number;
  updatedAt: string;
};

export class PersonalStackValidationError extends Error {
  readonly code = "INVALID_PERSONAL_STACK";
  constructor(readonly path: string) {
    super(`Invalid personal stack: ${path}`);
    this.name = "PersonalStackValidationError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter(isString))] : [];
}

function toolSlugs(value: unknown): string[] {
  return [...new Set(strings(value).map(currentToolSlug))];
}

/** Decisions name two tools, in their key and in kept/removed. */
function currentDecisions(decisions: Record<string, StackDecision>): Record<string, StackDecision> {
  return Object.fromEntries(Object.entries(decisions).flatMap(([key, decision]) => {
    const pair = key.split("|");
    const current = pair.map(currentToolSlug);
    if (pair.every((slug, index) => slug === current[index])
      && currentToolSlug(decision.kept) === decision.kept
      && (decision.removed === undefined || currentToolSlug(decision.removed) === decision.removed)) return [[key, decision]];
    const kept = currentToolSlug(decision.kept);
    const removed = decision.removed === undefined ? undefined : currentToolSlug(decision.removed);
    // Choosing between the two old sheets of one tool no longer means anything.
    if (kept === removed || new Set(current).size < current.length) return [];
    const nextKey = current.length > 1 ? [...current].sort().join("|") : current[0];
    if (nextKey !== key && Object.prototype.hasOwnProperty.call(decisions, nextKey)) return [];
    return [[nextKey, { ...decision, kept, ...(removed !== undefined ? { removed } : {}) }]];
  }));
}

function isPlanChoice(value: unknown): value is PlanChoice {
  return isRecord(value)
    && (value.source === "plan" || value.source === "custom")
    && (value.label === undefined || typeof value.label === "string")
    && typeof value.amount === "number" && Number.isFinite(value.amount) && value.amount >= 0
    && isCurrency(value.currency)
    && (value.period === "monthly" || value.period === "annual")
    && (value.seats === undefined || (typeof value.seats === "number" && Number.isSafeInteger(value.seats) && value.seats > 0))
    && (value.perSeat === undefined || typeof value.perSeat === "boolean");
}

export function isUsageLevel(value: unknown): value is UsageLevel {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

/** Earlier local builds stored three words; they are read as the matching level. */
const LEGACY_USAGE: Record<string, UsageLevel> = { light: 1, normal: 3, full: 5 };

function usageLevels(value: unknown): Record<string, UsageLevel> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([slug, level]) => {
    const known = typeof level === "string" ? LEGACY_USAGE[level] : level;
    return isString(slug) && isUsageLevel(known) ? [[slug, known]] : [];
  }));
}

function renewalDates(value: unknown): Record<string, Renewal> {
  if (!isRecord(value)) return {};
  return withCurrentToolKeys(Object.fromEntries(Object.entries(value).flatMap(([slug, renewal]) =>
    isString(slug) && isRenewal(renewal) ? [[slug, { date: renewal.date, repeat: renewal.repeat }]] : [])));
}

function copyChoice(choice: PlanChoice): PlanChoice {
  return {
    source: choice.source, amount: choice.amount, currency: choice.currency, period: choice.period,
    ...(choice.label !== undefined ? { label: choice.label } : {}),
    ...(choice.seats !== undefined ? { seats: choice.seats } : {}),
    ...(choice.perSeat !== undefined ? { perSeat: choice.perSeat } : {}),
  };
}

function isStoredSelection(input: unknown, complete: boolean): boolean {
  if (!isRecord(input) || (input.version !== undefined && input.version !== 3)) return false;
  if (complete) {
    return input.version === 3 && Array.isArray(input.needs)
      && Array.isArray(input.toolEntries) && Array.isArray(input.pinnedToolSlugs);
  }
  // Older server snapshots may contain only the pinned references or entries.
  // A version marker alone cannot establish that a selection was saved.
  return (Array.isArray(input.pinnedToolSlugs) || Array.isArray(input.toolEntries))
    && (input.needs === undefined || Array.isArray(input.needs))
    && (input.pinnedToolSlugs === undefined || Array.isArray(input.pinnedToolSlugs))
    && (input.toolEntries === undefined || Array.isArray(input.toolEntries));
}

/**
 * Recognize a persisted server snapshot before tolerant member recovery.
 * Local recovery deliberately accepts more damaged input; a server response
 * must not invent an empty selection from an unrecognizable stored object.
 * Source failures are plain errors, distinct from client write-validation errors.
 */
export function normalizeStoredPersonalStack(input: unknown): PersonalStackV4 {
  if (!isRecord(input)) throw new Error("Invalid stored personal stack");
  if (input.version === 4) {
    const billing = input.billing;
    if (!isStoredSelection(input.selection, true) || !isRecord(billing)
      || !Array.isArray(billing.paid) || !Array.isArray(billing.reviewed)
      || !isRecord(billing.choices) || !isRecord(input.decisions)) {
      throw new Error("Invalid stored personal stack");
    }
  } else if ("selection" in input || !isStoredSelection(input, false)) {
    throw new Error("Invalid stored personal stack");
  }
  return normalizePersonalStack(input);
}

/** Pure recovery: never reads localStorage or resolves tool slugs against a catalogue. */
export function normalizePersonalStack(input: unknown): PersonalStackV4 {
  const envelope = isRecord(input) && (input.version === 4 || "selection" in input) ? input : null;
  const billing = envelope && isRecord(envelope.billing) ? envelope.billing : {};
  const choices = isRecord(billing.choices) ? billing.choices : {};
  const decisions = currentDecisions(normalizeStackDecisions(envelope?.decisions));
  const renewals = renewalDates(envelope?.renewals);
  return {
    version: 4,
    selection: normalizeToolCartState(envelope ? envelope.selection : input),
    billing: {
      paid: toolSlugs(billing.paid),
      reviewed: toolSlugs(billing.reviewed),
      choices: withCurrentToolKeys(Object.fromEntries(Object.entries(choices).filter(([slug, value]) => isString(slug) && isPlanChoice(value))
        .map(([slug, value]) => [slug, copyChoice(value as PlanChoice)]))),
    },
    // Keep missing currencies missing: consumers must treat those savings as historical.
    decisions: Object.fromEntries(Object.entries(decisions).map(([key, decision]) => [key, {
      kind: decision.kind, kept: decision.kept, saving: decision.saving, at: decision.at,
      ...(decision.removed !== undefined ? { removed: decision.removed } : {}),
      ...(decision.savingCurrency !== undefined ? { savingCurrency: decision.savingCurrency } : {}),
    }])),
    // Absent in snapshots saved before usage existed: an empty record, never an error.
    usage: withCurrentToolKeys(usageLevels(envelope?.usage)),
    trade: isTrade(envelope?.trade) ? envelope.trade : null,
    dailyRate: isDailyRate(envelope?.dailyRate) ? { amount: envelope.dailyRate.amount, currency: envelope.dailyRate.currency } : null,
    ...(Object.keys(renewals).length > 0 ? { renewals } : {}),
  };
}

function requireValid(condition: unknown, path: string): asserts condition {
  if (!condition) throw new PersonalStackValidationError(path);
}

/** Server writes reject bad records before the tolerant normalizer can discard them. */
export function validatePersonalStack(input: unknown): PersonalStackV4 {
  requireValid(isRecord(input) && input.version === 4, "version");
  const selection = input.selection;
  requireValid(isRecord(selection) && selection.version === 3, "selection");
  requireValid(Array.isArray(selection.needs), "selection.needs");
  for (const need of selection.needs) {
    requireValid(isRecord(need) && isString(need.id) && isString(need.labelFr) && isString(need.labelEn)
      && typeof need.order === "number" && Number.isFinite(need.order)
      && (need.source === "custom" || need.source === "suggested"), "selection.needs");
  }
  requireValid(isStringArray(selection.pinnedToolSlugs), "selection.pinnedToolSlugs");
  requireValid(Array.isArray(selection.toolEntries), "selection.toolEntries");
  const knownNeeds = new Set(normalizeToolCartState(selection).needs.map(need => need.id));
  for (const entry of selection.toolEntries) {
    requireValid(isRecord(entry) && isString(entry.toolSlug) && isStringArray(entry.needIds)
      && entry.needIds.every(id => knownNeeds.has(id))
      && typeof entry.addedAt === "string" && Number.isFinite(Date.parse(entry.addedAt))
      && (entry.assignmentMode === "pending" || entry.assignmentMode === "auto" || entry.assignmentMode === "manual")
      && (entry.intent === "stack" || entry.intent === "wishlist"), "selection.toolEntries");
  }
  const billing = input.billing;
  requireValid(isRecord(billing), "billing");
  requireValid(isStringArray(billing.paid), "billing.paid");
  requireValid(isStringArray(billing.reviewed), "billing.reviewed");
  requireValid(isRecord(billing.choices), "billing.choices");
  for (const [slug, value] of Object.entries(billing.choices)) {
    requireValid(isString(slug) && isPlanChoice(value), `billing.choices.${slug}`);
  }
  requireValid(isRecord(input.decisions), "decisions");
  const decisions = normalizeStackDecisions(input.decisions);
  for (const key of Object.keys(input.decisions)) {
    requireValid(isString(key) && Object.prototype.hasOwnProperty.call(decisions, key), `decisions.${key}`);
  }
  // Optional for older clients; when sent, every level must be an integer from 1 to 5.
  if (input.usage !== undefined) {
    requireValid(isRecord(input.usage), "usage");
    for (const [slug, level] of Object.entries(input.usage)) requireValid(isString(slug) && isUsageLevel(level), `usage.${slug}`);
  }
  // Optional too; when sent, null or one of the known trades.
  if (input.trade !== undefined) requireValid(input.trade === null || isTrade(input.trade), "trade");
  if (input.dailyRate !== undefined) requireValid(input.dailyRate === null || isDailyRate(input.dailyRate), "dailyRate");
  if (input.renewals !== undefined) {
    requireValid(isRecord(input.renewals), "renewals");
    for (const [slug, renewal] of Object.entries(input.renewals)) requireValid(isString(slug) && isRenewal(renewal), `renewals.${slug}`);
  }
  return normalizePersonalStack(input);
}

function sameNeed(a: StackNeed, b: StackNeed): boolean {
  return a.source === b.source && a.labelFr === b.labelFr && a.labelEn === b.labelEn;
}

function decisionPair(key: string, decision: StackDecision): string {
  return (decision.removed ? [decision.kept, decision.removed] : key.split("|")).sort().join("|");
}

/** Explicit addition after account recovery. Existing tool declarations always win. */
export function mergeAnonymousDraft(saved: PersonalStackV4, draft: PersonalStackV4): PersonalStackV4 {
  const retained = normalizePersonalStack(saved);
  const incoming = normalizePersonalStack(draft);
  const savedSlugs = new Set(retained.selection.pinnedToolSlugs);
  const additions = incoming.selection.toolEntries.filter(entry => !savedSlugs.has(entry.toolSlug));
  const newSlugs = new Set(additions.map(entry => entry.toolSlug));
  const unspecifiedBilling = (slug: string) => newSlugs.has(slug) || (savedSlugs.has(slug)
    && !retained.billing.paid.includes(slug) && !retained.billing.reviewed.includes(slug)
    && !Object.prototype.hasOwnProperty.call(retained.billing.choices, slug));
  const importChoice = (slug: string) => newSlugs.has(slug) || (savedSlugs.has(slug)
    && !Object.prototype.hasOwnProperty.call(retained.billing.choices, slug)
    // An explicit free answer wins, as does a paid answer over a conflicting free draft.
    && (!retained.billing.reviewed.includes(slug) || retained.billing.paid.includes(slug))
    && !(retained.billing.paid.includes(slug) && incoming.billing.reviewed.includes(slug) && !incoming.billing.paid.includes(slug)));
  const needs = [...retained.selection.needs];
  // Reserve draft IDs too so remapping cannot steal a later incoming need's identity.
  const reserved = new Set([...needs, ...incoming.selection.needs].map(need => need.id));
  const needIds = new Map<string, string>();
  for (const need of incoming.selection.needs) {
    const existing = needs.find(item => item.id === need.id);
    if (!existing) {
      needs.push(need);
      needIds.set(need.id, need.id);
    } else if (sameNeed(existing, need) || need.source !== "custom") {
      needIds.set(need.id, existing.id);
    } else {
      // Reuse an earlier import on retries instead of duplicating the renamed need.
      const imported = needs.find(item => item.id.startsWith(`${need.id}-`) && sameNeed(item, need));
      let id = imported?.id;
      if (!id) {
        let suffix = 2;
        while (reserved.has(`${need.id}-${suffix}`)) suffix++;
        id = `${need.id}-${suffix}`;
        reserved.add(id);
        needs.push({ ...need, id });
      }
      needIds.set(need.id, id);
    }
  }
  const toolEntries = [...retained.selection.toolEntries, ...additions.map(entry => ({
    ...entry, needIds: entry.needIds.map(id => needIds.get(id) ?? id),
  }))];
  const selected = new Set(toolEntries.map(entry => entry.toolSlug));
  const decisions = { ...retained.decisions };
  const savedPairs = new Set(Object.entries(decisions).map(([key, decision]) => decisionPair(key, decision)));
  for (const [key, decision] of Object.entries(incoming.decisions).sort(([a], [b]) => a.localeCompare(b))) {
    const pair = decisionPair(key, decision);
    const consistent = decision.kind === "keep-both"
      ? pair.split("|").every(slug => selected.has(slug))
      : selected.has(decision.kept) && !selected.has(decision.removed!);
    if (Object.prototype.hasOwnProperty.call(decisions, key) || savedPairs.has(pair) || !consistent) continue;
    decisions[key] = decision;
    savedPairs.add(pair);
  }
  return normalizePersonalStack({
    version: 4,
    selection: { ...retained.selection, needs, toolEntries, pinnedToolSlugs: [...selected] },
    billing: {
      paid: [...retained.billing.paid, ...incoming.billing.paid.filter(unspecifiedBilling)],
      reviewed: [...retained.billing.reviewed, ...incoming.billing.reviewed.filter(unspecifiedBilling)],
      choices: Object.fromEntries([
        ...Object.entries(incoming.billing.choices).filter(([slug]) => importChoice(slug)),
        ...Object.entries(retained.billing.choices),
      ]),
    },
    decisions,
    // A saved answer wins; the draft adds answers only for tools the account did not rate.
    usage: { ...Object.fromEntries(Object.entries(incoming.usage).filter(([slug]) => selected.has(slug))), ...retained.usage },
    // Same rule: the account's trade wins, the draft fills it in when the account has none.
    trade: retained.trade ?? incoming.trade,
    dailyRate: retained.dailyRate ?? incoming.dailyRate,
    renewals: { ...Object.fromEntries(Object.entries(incoming.renewals ?? {}).filter(([slug]) => selected.has(slug))), ...retained.renewals },
  });
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (isRecord(value)) return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}

/** Canonical serialized value, deliberately not a security hash. Tool order remains meaningful. */
export function personalStackFingerprint(state: PersonalStackV4): string {
  const normalized = normalizePersonalStack(state);
  normalized.billing.paid.sort();
  normalized.billing.reviewed.sort();
  normalized.selection.toolEntries.forEach(entry => entry.needIds.sort());
  return JSON.stringify(canonical(normalized));
}
