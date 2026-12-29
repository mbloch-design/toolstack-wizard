import type { TestProject } from "vitest/node";

// Prepare source compilation in Vite before the runtime test clocks start.
// This does not evaluate application modules, load private APIs, or install mocks.
// Cold module evaluation, vi.resetModules, providers and render assertions still
// happen inside the unchanged tests. Do not ignore a transformation failure.
export default async function setup(project: TestProject) {
  const started = performance.now();
  const environment = project.vite.environments.ssr;
  const queue = ["/src/entry-server.tsx", "/src/routes/detailPages.server.ts"];
  const seen = new Set<string>();
  while (queue.length) {
    const url = queue.shift()!;
    if (seen.has(url)) continue;
    seen.add(url);
    const result = await environment.transformRequest(url);
    if (!result) throw new Error(`SSR preparation missing ${url}`);
    for (const dep of result.deps || []) {
      if (dep.startsWith("/src/") && !seen.has(dep)) queue.push(dep);
    }
  }
  console.log(`SSR_TRANSFORM_PREPARED ${seen.size} modules in ${Math.round(performance.now()-started)}ms`);
}
