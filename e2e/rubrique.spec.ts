import AxeBuilder from "@axe-core/playwright";
import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "playwright/test";
import { RUBRIQUE_PATHS, RUBRIQUE_WIDTHS, inspectStructure } from "../scripts/audit-rubrique-structure.mjs";

// The agents section (R4, lot 14): the 7 pages of the rubrique, at 390, 900 and 1280, in French and English.
// 1. structure: the headings' hierarchy, duplicates, overflow, hidden content, truncated text;
// 2. axe: no serious or critical violation;
// 3. the reference captures, compared on CI's Linux only, and only once the references exist (visual/rubrique/__screenshots__).
const hasReferences = existsSync("visual/rubrique/__screenshots__") && readdirSync("visual/rubrique/__screenshots__").length > 0;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("tooltrim-analytics-consent", JSON.stringify({ version: 1, choice: "refused", decidedAt: Date.now(), expiresAt: Date.now() + 3600000 }));
  });
});

for (const lang of ["fr", "en"] as const) {
  for (const path of RUBRIQUE_PATHS) {
    for (const width of RUBRIQUE_WIDTHS) {
      const name = `/${lang}${path} @${width}`;
      const open = async (page: import("playwright/test").Page) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${lang}${path}`);
        await expect(page.locator("main h1")).toHaveCount(1);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(600); // the page's entrance has settled
      };

      test(`${name}: structure`, async ({ page }) => {
        await open(page);
        const result = await page.evaluate(inspectStructure);
        expect(result.issues, result.issues.join("\n")).toEqual([]);
      });

      test(`${name}: axe`, async ({ page }) => {
        await open(page);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const serious = violations.filter(({ impact }) => impact === "critical" || impact === "serious");
        expect(serious, serious.map(({ id, impact, help, nodes }) => `${impact}: ${id} — ${help} (${nodes.length})`).join("\n")).toEqual([]);
      });

      test(`${name}: capture`, async ({ page }) => {
        test.skip(!process.env.RUBRIQUE_CAPTURES || !hasReferences, "References are compared in Playwright's Linux image only (RUBRIQUE_CAPTURES=1), once validated.");
        await open(page);
        await expect(page).toHaveScreenshot(`${lang}${path.replace(/\//g, "-")}-${width}.png`, { fullPage: true });
      });
    }
  }
}
