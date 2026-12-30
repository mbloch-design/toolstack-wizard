// @vitest-environment node
import { describe, expect, it } from "vitest";
import { build } from "vite";
import { resolve } from "node:path";
import { browserToolIndexProjection } from "../../scripts/lib/browser-tool-index";

// Real Rollup graph, not a source-text heuristic. This independent entry
// proves a future route bootstrap has no eager dependency on the index.
describe("catalogue route bootstrap foundation", () => {
  it("keeps SSR contexts and the lazy full-store entry free of eager tool index dependencies", async () => {
    const output = await build({
      configFile: false, logLevel: "silent", plugins: [browserToolIndexProjection()],
      resolve: { alias: { "@": resolve("src") } },
      build: { write: false, minify: false,
        rollupOptions: { input: { contexts: resolve("src/contexts/catalogSsrContexts.ts"), store: resolve("src/lib/catalogFullStore.ts") }, preserveEntrySignatures: "strict", external: ["react"] },
      },
    });
    if (Array.isArray(output) || !("output" in output)) throw new Error("Unexpected build output");
    const chunks = output.output.filter(chunk => chunk.type === "chunk");
    const entries = chunks.filter(chunk => chunk.isEntry);
    expect(entries).toHaveLength(2);
    const indexed = chunks.find(chunk => Object.keys(chunk.modules).some(id => id.includes("/src/data/tools_index.json")));
    expect(indexed).toBeDefined();
    const byName = new Map(chunks.map(chunk => [chunk.fileName, chunk]));
    for (const entry of entries) {
      const visited = new Set<string>();
      const visit = (name: string) => {
        if (visited.has(name)) return;
        visited.add(name);
        byName.get(name)?.imports.forEach(visit);
      };
      visit(entry.fileName);
      expect(visited.has(indexed!.fileName)).toBe(false);
      expect([...visited].flatMap(name => Object.keys(byName.get(name)?.modules ?? {}))).not.toContain(resolve("src/hooks/useSupabaseData.ts"));
    }
    expect(chunks.find(chunk => chunk.name === "store")?.dynamicImports).toContain(indexed!.fileName);
  });
});
