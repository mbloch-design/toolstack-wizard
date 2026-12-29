/**
 * Price changes the publisher itself announces (29/12/2026), for the e-mail alert. Written by hand after reading the
 * official page: a difference between two catalogue readings is not enough, it can be our own correction (WeTransfer
 * Ultimate went from 19 to 30.42 € in the catalogue because a third-party source was replaced by the official page).
 * `recordedOn` is the day the line was added: only people who asked for alerts by then hear about it.
 */
export type PriceChange = {
  slug: string; plan: string; before: number; after: number; currency: "EUR" | "USD" | "GBP"; period: "monthly" | "annual";
  effectiveOn: string; recordedOn: string; market?: { fr: string; en: string }; source: string;
};

const xero = { slug: "xero", currency: "USD", period: "monthly", effectiveOn: "2026-10-01", recordedOn: "2026-12-29", market: { fr: "États-Unis", en: "United States" }, source: "https://www.xero.com/us/pricing-plans/update/" } as const;

export const PRICE_CHANGES: readonly PriceChange[] = [
  { ...xero, plan: "Early", before: 25, after: 27 },
  { ...xero, plan: "Growing", before: 55, after: 59 },
  { ...xero, plan: "Established", before: 90, after: 97 },
];
