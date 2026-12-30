// Synchronous renderer/test implementation. The Vite client alias points to
// catalogRuntime.client.ts instead; this JSON never enters its entry graph.
import rows from "@/data/tools_index.json";
import { normalizeCatalogSummaries, type ToolSummary } from "@/lib/catalogSummaryMapper";
let summaries: ToolSummary[] | undefined;
export const readFullSummaries = (): ToolSummary[] => summaries ??= normalizeCatalogSummaries(rows);
export const preloadFullSummaries = async (): Promise<ToolSummary[]> => readFullSummaries();
