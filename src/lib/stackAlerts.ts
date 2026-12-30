import type { PersonalStackV4 } from "./personalStack.js";
import type { PriceChange } from "./priceChanges.js";
import { daysBetween, nextRenewalDate, REMINDER_DAYS, type RenewalRepeat } from "./stackRenewals.js";

/**
 * The alert e-mail of Ma stack (29/12/2026): what deserves a message today, and nothing else. Two reasons only: a date
 * the person wrote is a week away or less, or a publisher announced a new price for a tool they pay for.
 * Pure: no network, no clock. Each item has a key, claimed once in the database, so nobody gets the same line twice.
 */
export type AlertItem =
  | { kind: "renewal"; key: string; slug: string; date: string; days: number; repeat: RenewalRepeat }
  | { kind: "price"; key: string; slug: string; change: PriceChange };

const plain = (value: string) => value.trim().toLowerCase();

export function stackAlerts({ state, today, since, changes }: { state: PersonalStackV4; today: string; since: string; changes: readonly PriceChange[] }): AlertItem[] {
  const inStack = new Set(state.selection.toolEntries.filter((entry) => entry.intent === "stack").map((entry) => entry.toolSlug));
  const renewals = Object.entries(state.renewals ?? {}).flatMap(([slug, renewal]): AlertItem[] => {
    if (!inStack.has(slug)) return [];
    const date = nextRenewalDate(renewal, today), days = daysBetween(today, date);
    return days < 0 || days > REMINDER_DAYS ? [] : [{ kind: "renewal", key: `renewal:${slug}:${date}`, slug, date, days, repeat: renewal.repeat }];
  }).sort((a, b) => (a.kind === "renewal" && b.kind === "renewal" ? a.days - b.days : 0));
  const prices = changes.flatMap((change): AlertItem[] => {
    if (change.recordedOn < since || !inStack.has(change.slug) || !state.billing.paid.includes(change.slug)) return [];
    // The plan the person chose decides; without a known plan, every changed plan is worth telling.
    const choice = state.billing.choices[change.slug];
    if (choice?.source === "custom" || (choice?.label && plain(choice.label) !== plain(change.plan))) return [];
    return [{ kind: "price", key: `price:${change.slug}:${plain(change.plan).replace(/[^a-z0-9]+/g, "-")}:${change.effectiveOn}`, slug: change.slug, change }];
  });
  return [...renewals, ...prices];
}
