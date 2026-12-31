import { describe, expect, it } from "vitest";
import fullRows from "@/data/tools_v4.json";
import indexRows from "@/data/tools_index.json";
import { FEATURED_COMPARISONS } from "@/data/comparisons";
import { mapToolFromJson } from "@/lib/toolFromJson";
import { normalizeCatalogSummaries } from "@/lib/catalogSummaryMapper";
import { resolveComparisonContent } from "@/pages/ComparePage";
import { comparisonAlternativeKeys, resolveComparisonAlternatives } from "@/lib/comparisonSnapshot";
import { createComparisonSnapshot, matchingComparisonSnapshot } from "@/lib/comparisonSnapshot";

const full = normalizeCatalogSummaries(indexRows);
const bySlug = new Map((fullRows as unknown[]).map(mapToolFromJson).map(t=>[t.slug,t]));
const find = (rows: typeof full, id:string) => rows.find(t=>t.id===id || t.slug===id);

describe("exact public comparison summary snapshots", () => {
  it("keeps first-match results, optional values and source order for every published featured pair in both locales", () => {
    let checked=0;
    for (const pair of FEATURED_COMPARISONS) for (const lang of ["fr","en"] as const) {
      const a=bySlug.get(pair.toolA), b=bySlug.get(pair.toolB);
      if(!a||!b) continue;
      const content=resolveComparisonContent(pair.slugPair,a,b,lang);
      const alternatives=resolveComparisonAlternatives(pair.slugPair,content,lang);
      const keys=comparisonAlternativeKeys(a,b,alternatives);
      const snapshot=createComparisonSnapshot(pair.slugPair,lang,keys,full);
      expect(matchingComparisonSnapshot(snapshot,pair.slugPair,lang,keys)).toBe(snapshot.rows);
      for(const key of keys) expect(find(snapshot.rows,key)).toEqual(find(full,key));
      expect(snapshot.rows).toEqual(full.filter(row=>keys.includes(row.id)||keys.includes(row.slug ?? "")));
      expect(snapshot.rows.length).toBeLessThan(30);
      checked++;
    }
    expect(checked).toBeGreaterThan(80);
  });
  it("never reuses a stale snapshot across locale, pair, revision, or different required alternatives", () => {
    const keys=["notion","figma"];
    const s=createComparisonSnapshot("notion-vs-figma","fr",keys,full);
    expect(matchingComparisonSnapshot(s,"notion-vs-figma","en",keys)).toBeUndefined();
    expect(matchingComparisonSnapshot(s,"figma-vs-notion","fr",keys)).toBeUndefined();
    expect(matchingComparisonSnapshot({...s,revision:"old"},"notion-vs-figma","fr",keys)).toBeUndefined();
    expect(matchingComparisonSnapshot(s,"notion-vs-figma","fr",["notion","asana"])).toBeUndefined();
    expect(matchingComparisonSnapshot({...s,rows:[null]},"notion-vs-figma","fr",keys)).toBeUndefined();
    expect(s.rows.length).toBeGreaterThan(0);
    expect(matchingComparisonSnapshot({...s,rows:[]},"notion-vs-figma","fr",keys)).toBeUndefined();
    expect(matchingComparisonSnapshot({...s,rows:s.rows.slice(1)},"notion-vs-figma","fr",keys)).toBeUndefined();
  });
});
