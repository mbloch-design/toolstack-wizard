/**
 * Sheets merged into another one: their record left the catalogue, or is hidden
 * from every list (toolVisibility.ts).
 * A saved Ma stack may still hold the old slug: it is read as the kept sheet,
 * otherwise the tool would silently disappear from the person's stack.
 * The public address redirects separately, in vercel.json.
 */
export const MERGED_TOOL_SLUGS: Readonly<Record<string, string>> = {
  // Left the catalogue in August 2026.
  "are-na": "arena",
  sendinblue: "brevo",
  // 26/12/2026 (Michael's decision): duplicates hidden by this release.
  greensock: "gsap",
  "rank-math": "rankmath",
  "surfer-ai": "surferseo",
  // 29/12/2026 (Michael's decision): one monday.com sheet.
  monday: "monday-com",
};

export function currentToolSlug(slug: string): string {
  return Object.prototype.hasOwnProperty.call(MERGED_TOOL_SLUGS, slug) ? MERGED_TOOL_SLUGS[slug] : slug;
}

/** Answers keyed by tool slug. An answer already given on the kept sheet wins. */
export function withCurrentToolKeys<T>(record: Record<string, T>): Record<string, T> {
  const result: Record<string, T> = {};
  for (const [slug, value] of Object.entries(record)) {
    const current = currentToolSlug(slug);
    if (current === slug || !Object.prototype.hasOwnProperty.call(record, current)) result[current] = value;
  }
  return result;
}
