import { normalizeCatalogSummaries, type ToolSummary } from "@/lib/catalogSummaryMapper";

/** Complete, build-local catalogue only; never return a partial snapshot as full.
 * One promise per store, even with concurrent callers; retry after rejection.
 * A content-hashed bundle is immutable for its tab lifetime. Route-specific
 * snapshots (future) must validate their own revision before using this store.
 */
export function createCatalogFullStore(importRows: () => Promise<readonly unknown[]>): () => Promise<ToolSummary[]> {
  let pending: Promise<ToolSummary[]> | undefined;
  return () => {
    if (!pending) {
      pending = Promise.resolve().then(importRows).then(normalizeCatalogSummaries).catch((error: unknown) => {
        pending = undefined;
        throw error;
      });
    }
    return pending;
  };
}

// The fallback hook is still synchronous in this increment. This is the
// independent async entry used by forthcoming lazy route consumers.
export const loadFullSummaries = createCatalogFullStore(async () => (await import("@/data/tools_index.json")).default);
