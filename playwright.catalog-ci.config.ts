import { defineConfig } from "@playwright/test";
import hydration from "./playwright.hydration.config";

// Standalone scope: existing hydration and app suites stay unchanged.
// Force the generated local server even if a generic external base URL was configured.
export default defineConfig({
  ...hydration,
  testDir: "./scripts/ci",
  testMatch: ["**/catalog-smoke.spec.ts"],
  testIgnore: [],
  use: { ...hydration.use, baseURL: "http://127.0.0.1:8087" },
  webServer: {
    command: "node scripts/serve-generated-html.mjs",
    url: "http://127.0.0.1:8087/en/tool/notion",
    reuseExistingServer: false,
  },
});
