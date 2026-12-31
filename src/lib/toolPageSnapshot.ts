import type { Tool } from "@/data/types";
import type { ToolSummary } from "@/lib/catalogSummaryMapper";
import { FEATURED_COMPARISONS } from "@/data/comparisons";
import { functionalAffinity } from "@/lib/alternativesSimilarity";
import { resolveToolPageRelations, toolHostSlugMatches } from "@/lib/toolPageRelations";

function derive(tool:Tool, rows:ToolSummary[], exploreKeys:readonly string[]) {
  const self=tool.slug || tool.id, bundle=tool.bundle_parent || self;
  const relations=resolveToolPageRelations(tool,rows);
  const host=tool.host_app ? rows.find(r=>toolHostSlugMatches(r.slug || r.id,tool.host_app!)) : undefined;
  const exactHost=tool.host_app ? rows.find(r=>r.slug===tool.host_app) : undefined;
  const children=rows.filter(r=>r.host_app && r.tool_type==="plugin" && toolHostSlugMatches(self,r.host_app)).slice(0,8);
  const members=rows.filter(r=>r.bundle_parent===bundle && r.slug!==bundle).sort((a,b)=>a.name.localeCompare(b.name));
  const parent=rows.find(r=>r.slug===bundle || r.id===bundle);
  const ai=(tool as any).aiAngle || (tool as any).seo?.aiAngle;
  const aiKeys:string[]=Array.isArray(ai?.aiTools)?ai.aiTools:[];
  const aiRows=aiKeys.flatMap(key=>rows.find(r=>r.slug===key || r.id===key) ?? []);
  const compKeys=FEATURED_COMPARISONS.filter(c=>c.toolA===self || c.toolB===self).map(c=>c.toolA===self?c.toolB:c.toolA);
  const compRows=compKeys.flatMap(key=>rows.find(r=>r.slug===key || r.id===key) ?? []);
  const bySlug=new Map(rows.map(r=>[r.slug || r.id,r]));
  const together=exploreKeys.flatMap(key=>bySlug.get(key) ?? []).slice(0,3);
  return { ...relations,host,exactHost,children,members,parent,aiRows,compRows,together,compKeys,aiKeys };
}

/** For full-vs-projected tests; compare ordered selected row identities. */
export function toolPageSelections(tool: Tool, rows: ToolSummary[], exploreKeys: readonly string[]) {
  const r=derive(tool,rows,exploreKeys);
  return {
    alternatives:r.alternatives.map(t=>t.id), cluster:r.clusterTools.map(t=>t.id), neighbors:r.sameCategoryTools.map(t=>t.id),
    host:r.host?.id,exactHost:r.exactHost?.id,children:r.children.map(t=>t.id),members:r.members.map(t=>t.id),
    parent:r.parent?.id,ai:r.aiRows.map(t=>t.id),comparisons:r.compRows.map(t=>t.id),together:r.together.map(t=>t.id),
  };
}

/** Full catalogue stays in the server. Keep source order, every actual display
 * dependency and boundary ties for locale-sensitive name ordering. */
export function collectToolPageRows(tool: Tool, rows: ToolSummary[], exploreKeys: readonly string[]): ToolSummary[] {
  const r=derive(tool,rows,exploreKeys);
  const selected=new Set<ToolSummary>([...r.alternatives,...r.clusterTools,...r.sameCategoryTools,
    ...r.children,...r.members,...r.aiRows,...r.compRows,...r.together]);
  for(const row of [r.host,r.exactHost,r.parent]) if(row) selected.add(row);
  if(r.sameCategoryTools.length===6) {
    const cutoff=functionalAffinity(tool,r.sameCategoryTools[5]),top=functionalAffinity(tool,r.sameCategoryTools[0]);
    for(const row of rows) if(row.categoryId===tool.categoryId && row.id!==tool.id) {
      const score=functionalAffinity(tool,row);
      if(score>=cutoff && score>=0.25 && score>=top*0.5) selected.add(row);
    }
  }
  // Existing consumers mix find(first matching id/slug) and Map(last slug).
  const keys=new Set([...r.compKeys,...r.aiKeys,...exploreKeys,...(tool.alternatives || []),
    tool.host_app,tool.bundle_parent || tool.slug || tool.id].filter(Boolean));
  for(const row of rows) if(keys.has(row.slug) || keys.has(row.id)) selected.add(row);
  return rows.filter(row=>selected.has(row));
}
