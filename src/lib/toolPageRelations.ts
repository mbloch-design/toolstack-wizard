import type { Tool } from "@/data/types";
import type { ToolSummary } from "@/lib/catalogSummaryMapper";
import { findSimilarTools, functionalAffinity } from "@/lib/alternativesSimilarity";
import { resolveToolAlternatives } from "@/lib/toolSchema";

/** Identical selectors for the public fiche and its projection builder. */
export function resolveToolPageRelations(tool: Tool, tools: ToolSummary[]) {
  const alternatives = resolveToolAlternatives(tool, tools) as ToolSummary[];
  const clusterTools = tool.substitution_cluster_v2
    ? findSimilarTools(tool, tools.filter(ct => ct.substitution_cluster_v2 === tool.substitution_cluster_v2 && ct.id !== tool.id)).slice(0, 6)
    : [];
  // Category neighborhood is not a claim of substitutability. In the
  // catalogue many tools lack a substitution cluster or verticals; Jaccard
  // similarity is intentionally strict. Only if direct alternatives and
  // similar cluster candidates are absent, keep a functionally overlapping
  // category neighbor. Do not rank the broad category by score alone.
  const sameCategoryTools = alternatives.length > 0 || clusterTools.length > 0
    ? []
    : tools.filter(ct => ct.categoryId && ct.categoryId === tool.categoryId && ct.id !== tool.id)
      .map(ct => ({ ct, affinity: functionalAffinity(tool, ct) }))
      .filter(x => x.affinity > 0)
      .sort((a,b) => b.affinity-a.affinity || String(a.ct.name).localeCompare(String(b.ct.name)))
      // Keep within half of the best affinity, avoiding one generic shared tag.
      .filter((x,_i,ranked) => x.affinity >= 0.25 && x.affinity >= ranked[0].affinity * 0.5)
      .slice(0,6)
      .map(x=>x.ct);
  return { alternatives, clusterTools, sameCategoryTools };
}

export function toolHostSlugMatches(slug: string, host: string): boolean {
  return slug === host || slug.endsWith(`-${host}`) || slug.replace(/^[^-]+-/, "") === host;
}
