import { expect, test } from "@playwright/test";

/**
 * A stack saved in the first format (version 2, grouped by needs) still opens in today's « Ma stack », and stays.
 * The eight journeys that stood here (needs, « À ranger », the needs manager) tested a screen that no longer exists;
 * today's journeys are in ma-stack-hero, mon-stack-v1, stack-budget, stack-usage and pricing-audit-regressions.
 */
const entry = (toolSlug: string, needIds: string[]) => ({ toolSlug, needIds, assignmentMode: "manual", addedAt: "2026-01-01T00:00:00.000Z" });
const old = {
  version: 2,
  needs: [{ id: "ia", labelFr: "Travailler avec l'IA", labelEn: "Work with AI", order: 10, source: "suggested" }],
  toolEntries: [entry("chatgpt", ["ia"]), entry("notion", [])],
  pinnedToolSlugs: ["chatgpt", "notion"],
};

for (const lang of ["fr", "en"]) test(`${lang}: a stack saved in the first format keeps its tools`, async ({ page }) => {
  await page.route("**/*supabase.co/**", (route) => route.abort());
  await page.addInitScript((state) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem("tooltrim-analytics-consent", "refused");
    localStorage.setItem("tooltrim-ma-stack-mvp-v2", JSON.stringify(state));
  }, old);
  await page.goto(`/${lang}/ma-stack`, { waitUntil: "domcontentloaded" });
  const tools = page.locator("#ms-all-grid [data-tool-id]");
  for (let visit = 0; visit < 2; visit += 1) {
    await expect(tools).toHaveCount(2);
    await expect(tools.filter({ hasText: "ChatGPT" })).toHaveCount(1);
    await expect(tools.filter({ hasText: "Notion" })).toHaveCount(1);
    await page.reload({ waitUntil: "domcontentloaded" });
  }
});
