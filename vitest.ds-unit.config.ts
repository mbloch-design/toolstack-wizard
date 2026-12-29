import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { playwright } from "@vitest/browser-playwright";

// The app's DS invariants and component helpers must pass even without Storybook.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  test: {
    name: "ds-unit",
    include: ["src/ds/**/*.browser.test.ts"],
    browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: "chromium" as const }] },
  },
});
