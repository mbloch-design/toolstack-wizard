import { defineConfig } from "playwright/test";
import base from "./playwright.config";

// The agents section's audit (R4, lot 14): structure, axe and the references of the 7 pages at 390, 900 and 1280, in FR and EN.
// On the generated HTML (needs `npm run build`), or on any running site: PLAYWRIGHT_BASE_URL=http://localhost:5335.
export default defineConfig({
  ...base,
  testMatch: ["**/rubrique.spec.ts"],
  testIgnore: [],
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  // The references come from Playwright's Linux image (RUBRIQUE_CAPTURES=1). Elsewhere the captures are not compared.
  snapshotPathTemplate: "{testDir}/../visual/rubrique/__screenshots__/{arg}{ext}",
  ignoreSnapshots: !process.env.RUBRIQUE_CAPTURES,
  expect: { ...base.expect, toHaveScreenshot: { animations: "disabled", maxDiffPixels: 0 } },
  use: { ...base.use, reducedMotion: "reduce", baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:8087" },
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: "node scripts/serve-generated-html.mjs",
    url: "http://127.0.0.1:8087/en/tool/notion",
    reuseExistingServer: !process.env.CI,
  },
});
