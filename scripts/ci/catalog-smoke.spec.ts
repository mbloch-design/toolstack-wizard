import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const slugs: unknown = JSON.parse(process.env.CI_CATALOG_SLUGS || "null");
if (!Array.isArray(slugs) || !slugs.length || new Set(slugs).size !== slugs.length || slugs.some(slug => typeof slug !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(slug))) {
  throw new Error("Missing or invalid proven catalogue scope; refuse to run zero tests");
}

for (const slug of slugs as string[]) for (const lang of ["fr", "en"] as const) {
  test(`${lang}/${slug} changed tool has complete canonical routes and hydrates`, async ({ page, context, baseURL }) => {
    const record = JSON.parse(readFileSync(`src/data/submitted-tools/${slug}.json`, "utf8"));
    expect(record.slug).toBe(slug);
    expect(typeof record.name).toBe("string");
    const base = `/${lang}/tool/${slug}`;
    const pricing = `${base}/${lang === "fr" ? "prix" : "pricing"}`;
    const routes = [base, pricing, `${base}/alternatives`, `${base}/${lang === "fr" ? "avis" : "reviews"}`];
    // Build already validates the whole sitemap; also assert every specific changed page exists.
    for (const route of routes) expect(readFileSync(resolve("dist", `.${route}`, "index.html"), "utf8"), route).toContain(`rel="canonical" href="https://tooltrim.com${route}"`);
    await page.setViewportSize({ width: lang === "fr" ? 390 : 1440, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error" && /hydrat|server HTML|Minified React error/.test(message.text())) errors.push(message.text());
    });
    // Synthetic tests cannot trigger third-party requests/affiliate attribution.
    await context.route("**/*", route => new URL(route.request().url()).origin === new URL(baseURL!).origin ? route.continue() : route.abort());
    await context.addInitScript(() => localStorage.setItem("tooltrim-analytics-consent", JSON.stringify({ version: 1, choice: "refused", decidedAt: Date.now(), expiresAt: Date.now() + 3600000 })));
    await page.goto(base);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("h1")).toContainText(record.name);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://tooltrim.com${base}`);
    await expect(page.locator(".td-tool-subnav")).toHaveClass(/td-reveal/);
    for (const route of routes.slice(1)) {
      await page.locator(`.td-tool-subnav a[href="${route}"]`).click();
      await expect(page).toHaveURL(new URL(route, baseURL).href);
      await expect(page.locator(`.td-tool-subnav a[href="${route}"]`)).toHaveAttribute("aria-current", "page");
      await expect(page.locator("h1")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}
