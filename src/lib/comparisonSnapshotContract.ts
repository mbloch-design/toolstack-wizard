import type { ToolSummary } from "@/lib/catalogSummaryMapper";

declare const __CATALOG_REVISION__: string;
const REVISION = typeof __CATALOG_REVISION__ === "string" ? __CATALOG_REVISION__ : "test-catalog";
export interface ComparisonSnapshot {
  version: 1;
  revision: string;
  pair: string;
  lang: "fr" | "en";
  keys: string[];
  rows: ToolSummary[];
}
export function isComparisonSnapshotCompatible(candidate: unknown, pair: string, lang: "fr" | "en"): candidate is ComparisonSnapshot {
  if (!candidate || typeof candidate !== "object") return false;
  const s = candidate as Partial<ComparisonSnapshot>;
  return s.version === 1 && s.revision === REVISION && s.pair === pair && s.lang === lang
    && Array.isArray(s.keys) && s.keys.every(key => typeof key === "string")
    && Array.isArray(s.rows) && s.rows.every(row => row && typeof row.id === "string" && typeof row.slug === "string" && typeof row.name === "string");
}
/** Include every matching row in original catalogue order, not one row per key.
 * This preserves ambiguous slug/id first-match behavior in both consumers. */
export function createComparisonSnapshot(pair: string, lang: "fr" | "en", keys: string[], rows: readonly ToolSummary[]): ComparisonSnapshot {
  const wanted = new Set(keys);
  return {version: 1, revision: REVISION, pair, lang, keys, rows: rows.filter(row => wanted.has(row.slug ?? "") || wanted.has(row.id))};
}
export function matchingComparisonSnapshot(candidate: unknown, pair: string, lang: "fr" | "en", keys: readonly string[]): ToolSummary[] | undefined {
  if (!isComparisonSnapshotCompatible(candidate,pair,lang)) return undefined;
  if (candidate.keys.length !== keys.length || candidate.keys.some((key,index)=>key!==keys[index])) return undefined;
  const wanted = new Set(keys);
  if(candidate.rows.some(row=>!wanted.has(row.slug ?? "") && !wanted.has(row.id))) return undefined;
  return candidate.rows;
}
