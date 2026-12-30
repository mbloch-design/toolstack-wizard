import type { ToolSummary } from "@/lib/catalogSummaryMapper";
import type { Tool } from "@/data/types";

declare const __TOOL_SNAPSHOT_REVISION__: string;
const REVISION = typeof __TOOL_SNAPSHOT_REVISION__ === "string" ? __TOOL_SNAPSHOT_REVISION__ : "test-tool-catalog";

/** Deliberately small cold-entry pilot; not a new catalogue source. */
export const TOOL_SNAPSHOT_PILOT = new Set([
  "fredo6-bundle", "ae-animation-composer", "aescripts-flow", "joint-push-pull", "ae-red-giant",
  "getresponse", "shade", "unbounce", "deel", "leadpages", "pdf-agile", "figma",
]);

export interface ToolPageSnapshot {
  version: 1;
  revision: string;
  route: string;
  input: string;
  rowIds: [string, string][];
  checksum: string;
  rows: ToolSummary[];
}

function pilotRoute(path: string, tool: Tool | undefined) {
  const route=path.replace(/\/+$/, "");
  const match=route.match(/^\/(fr|en)\/tool\/([^/]+)(?:\/(prix|pricing|alternatives|avis|reviews))?$/);
  if (!tool || !match || !TOOL_SNAPSHOT_PILOT.has(match[2]) || (tool.slug || tool.id)!==match[2]) return undefined;
  if (match[1]==="en" && (match[3]==="prix" || match[3]==="avis")) return undefined;
  if (match[1]==="fr" && (match[3]==="pricing" || match[3]==="reviews")) return undefined;
  return route;
}

/** All tool-local fields used by the projection selector. Independent of
 * stripped translations and unrelated editorial fields in the SSR bootstrap. */
function inputKey(tool: Tool) {
  const t=tool as any;
  const ai=t.aiAngle || t.seo?.aiAngle;
  return JSON.stringify([t.id,t.slug || t.id,t.categoryId,t.covers ?? [],t.alternatives ?? [],
    t.substitution_cluster_v2,t.functional_needs ?? [],t.verticals ?? [],t.host_app,t.bundle_parent,
    Array.isArray(ai?.aiTools) ? ai.aiTools : []]);
}

// Accidental payload truncation/alteration detector, not a security guarantee.
// The build revision separately binds the catalogue and all selector inputs.
function checksum(rows: ToolSummary[]) {
  const text=JSON.stringify(rows);
  let hash=2166136261;
  for(let i=0;i<text.length;i++) hash=Math.imul(hash ^ text.charCodeAt(i),16777619);
  return (hash >>> 0).toString(16);
}

export function createToolPageSnapshot(path: string, tool: Tool, rows: ToolSummary[]): ToolPageSnapshot | undefined {
  const route=pilotRoute(path,tool);
  if(!route || !rows.length) return undefined;
  return {version:1,revision:REVISION,route,input:inputKey(tool),
    rowIds:rows.map(row=>[row.id,row.slug || row.id]),checksum:checksum(rows),rows};
}

export function matchingToolPageSnapshot(candidate: unknown,path:string,tool:Tool | undefined,remoteReads=false): ToolSummary[] | undefined {
  if(remoteReads || !tool || !candidate || typeof candidate!=="object") return undefined;
  const route=pilotRoute(path,tool),s=candidate as Partial<ToolPageSnapshot>;
  if(!route || s.version!==1 || s.revision!==REVISION || s.route!==route || s.input!==inputKey(tool) ||
    !Array.isArray(s.rows) || s.rows.length===0 || !Array.isArray(s.rowIds) || s.rowIds.length!==s.rows.length) return undefined;
  if(!s.rows.every((row,i)=>{
    const identity=s.rowIds![i];
    return !!row && typeof row.id==="string" && typeof row.slug==="string" && typeof row.name==="string" &&
      typeof row.shortDescription==="string" && typeof row.shortDescriptionEn==="string" &&
      !!row.pricing && (typeof row.pricing==="object" || typeof row.pricing==="string") &&
      Array.isArray(identity) && identity.length===2 && row.id===identity[0] && (row.slug || row.id)===identity[1];
  })) return undefined;
  return s.checksum===checksum(s.rows) ? s.rows : undefined;
}
