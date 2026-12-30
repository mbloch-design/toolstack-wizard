/**
 * Promoted placements on the tools catalogue (/tools) and the homepage.
 *
 * One place to decide what the catalogue puts forward, editorial or paid:
 *   - placement "spotlight": the "Featured" band of large cards at the top;
 *   - placement "<categoryId>": pinned first in that category's shelf;
 *   - placement "need:<needId>" (ids in catalogNeeds.ts): first of the three
 *     top picks shown when a visitor opens that need, e.g. "need:design";
 *   - placement "home": the "Sponsored" row of the homepage, three at most. Paid
 *     entries or partners with a medal; without one the row does not exist.
 *
 * A paid placement MUST set `sponsored: true`: the page then labels it
 * "Sponsored" (advertising has to be identifiable as such, French and EU
 * consumer law). `until` (YYYY-MM-DD, inclusive) retires an entry on its
 * own, so an expired deal never lingers on the page.
 *
 * `medal: true` (homepage only) shows a partner's medal after the name instead
 * of the "Sponsored" tag. With `sponsored: true` the medal says it on hover,
 * and at all times on a touch screen. A medal without `sponsored` is for a place nobody paid for.
 *
 * Copy fields are optional: without them the card falls back to the tool's
 * category and short description.
 */
export interface CatalogPlacement {
  placement: "spotlight" | string;
  slug: string;
  sponsored?: boolean;
  medal?: boolean;
  until?: string;
  eyebrowFr?: string;
  eyebrowEn?: string;
  pitchFr?: string;
  pitchEn?: string;
}

export const CATALOG_PLACEMENTS: CatalogPlacement[] = [
  { placement: "spotlight", slug: "framer" },
  { placement: "spotlight", slug: "notion" },
  { placement: "spotlight", slug: "figma" },
];

/** Placements still running on `today` (YYYY-MM-DD). */
export function activePlacements(today: string): CatalogPlacement[] {
  return CATALOG_PLACEMENTS.filter((entry) => !entry.until || entry.until >= today);
}
