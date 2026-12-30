import { describe, expect, it } from "vitest";
import fullRows from "@/data/tools_v4.json";
import indexRows from "@/data/tools_index.json";
import { mapToolFromJson } from "@/lib/toolFromJson";
import { normalizeCatalogSummaries } from "@/lib/catalogSummaryMapper";
import { collectToolPageRows, toolPageSelections } from "@/lib/toolPageSnapshot";
import { createToolPageSnapshot, matchingToolPageSnapshot, TOOL_SNAPSHOT_PILOT } from "@/lib/toolPageSnapshotContract";

const full = normalizeCatalogSummaries(indexRows);
const details = new Map((fullRows as unknown[]).map(mapToolFromJson).map(t => [t.slug, t]));
const exploreShards = import.meta.glob<{ default: Record<string, {w: string[]}> }>("../data/toolExplore/*.json", { eager: true });
const exploreKeys = (slug: string) => exploreShards[`../data/toolExplore/${/^[a-z]/.test(slug) ? slug[0] : "0"}.json`]?.default[slug]?.w ?? [];

describe("limited tool page catalogue snapshot", () => {
  // Partition the exhaustive catalogue check into bounded work units; each
  // retains the default test timeout and all assertions.
  const batches=Array.from({length:Math.ceil(full.length/64)},(_,i)=>full.slice(i*64,(i+1)*64));
  it("checks the whole published summary catalogue",()=>expect(full.filter(row=>details.has(row.slug)).length).toBeGreaterThan(1200));
  it.each(batches.map((rows,i)=>({rows,batch:i+1})))("preserves the current selections, absent references and order (batch $batch)",({rows}) => {
    for (const summary of rows) {
      const tool = details.get(summary.slug)!;
      expect(tool).toBeDefined();
      const keys = exploreKeys(summary.slug!);
      const subset = collectToolPageRows(tool, full, keys);
      expect(toolPageSelections(tool, subset, keys)).toEqual(toolPageSelections(tool, full, keys));
      expect(subset).toEqual(full.filter(row => subset.includes(row)));
      expect(subset.length).toBeLessThan(full.length);
    }
  });
  it("retains a candidate tied at the localized neighborhood cut-off", () => {
    const tool = {...details.get("figma")!, id:"target", slug:"target", categoryId:"x", covers:[], alternatives:[], substitution_cluster_v2:null, functional_needs:["design"], verticals:[]};
    const candidates = Array.from({length:8},(_,i)=>({...full[0],id:`row-${i}`,slug:`row-${i}`,name:`Name ${i}`,categoryId:"x",functional_needs:["design"],verticals:[],host_app:null,bundle_parent:null}));
    expect(collectToolPageRows(tool,candidates,[])).toHaveLength(8);
  });
  it("preserves first/last alias resolution and includes every bundle member, exact/fuzzy hosts, and dynamically loaded Explorer references", () => {
    const tool = {...details.get("figma")!, id:"target", slug:"target", categoryId:"x", covers:[], alternatives:["explicit"], substitution_cluster_v2:null, functional_needs:[], verticals:[], host_app:"host", bundle_parent:"suite"};
    const row=(id: string, slug=id, extra={})=>({...full[0],id,slug,categoryId:"other",host_app:null,bundle_parent:null,...extra});
    const rows=[row("first","explicit"),row("second","explicit"),row("fuzzy","vendor-host"),row("exact","host"),row("member1","member1",{bundle_parent:"suite"}),row("member2","member2",{bundle_parent:"suite"}),row("suite"),row("related-first","related"),row("related-last","related"),row("irrelevant")];
    const actual=collectToolPageRows(tool,rows,["unknown","related"]);
    expect(actual.map(x=>x.id)).toEqual(rows.slice(0,-1).map(x=>x.id));
    expect(toolPageSelections(tool,actual,["unknown","related"])).toEqual(toolPageSelections(tool,rows,["unknown","related"]));
  });
  it.each([...TOOL_SNAPSHOT_PILOT])("only emits a valid direct-route snapshot with bounded rows for %s", slug => {
    const tool=details.get(slug)!;
    expect(tool).toBeDefined();
    for(const lang of ["fr","en"] as const) {
      const path=`/${lang}/tool/${slug}/${lang==="fr"?"prix":"pricing"}`;
      const rows=collectToolPageRows(tool,full,exploreKeys(slug));
      const snapshot=createToolPageSnapshot(path,tool,rows)!;
      expect(matchingToolPageSnapshot(snapshot,path,tool)).toBe(rows);
      expect(rows.length).toBeLessThan(30);
      expect(matchingToolPageSnapshot({...snapshot,rows:rows.slice(1)},path,tool)).toBeUndefined();
      expect(matchingToolPageSnapshot({...snapshot,rows:rows.map((r,i)=>i===0?{...r,name:"changed"}:r)},path,tool)).toBeUndefined();
      expect(matchingToolPageSnapshot({...snapshot,revision:"old"},path,tool)).toBeUndefined();
      expect(matchingToolPageSnapshot(snapshot,path.replace(/\/pricing$|\/prix$/,""),tool)).toBeUndefined();
      expect(matchingToolPageSnapshot(snapshot,path,{...tool,alternatives:["changed"]})).toBeUndefined();
      expect(matchingToolPageSnapshot(snapshot,path,{...tool,slug:"other"})).toBeUndefined();
      expect(matchingToolPageSnapshot(snapshot,path,tool,true)).toBeUndefined();
      expect(matchingToolPageSnapshot(snapshot,path.replace(/^\/(fr|en)/,lang==="fr"?"/en":"/fr"),tool)).toBeUndefined();
    }
  });
  it("rejects out-of-pilot, legacy, malformed and empty snapshots",()=>{
    const tool=details.get("figma")!;
    expect(createToolPageSnapshot("/en/tool/notion",details.get("notion")!,full)).toBeUndefined();
    expect(createToolPageSnapshot("/en/tool/figma/prix",tool,full)).toBeUndefined();
    expect(createToolPageSnapshot("/fr/tool/figma/faq",tool,full)).toBeUndefined();
    expect(createToolPageSnapshot("/fr/tool/figma",tool,[])).toBeUndefined();
    for(const bad of [null,{},[],{rows:[null]}]) expect(matchingToolPageSnapshot(bad,"/fr/tool/figma",tool)).toBeUndefined();
  });
});
