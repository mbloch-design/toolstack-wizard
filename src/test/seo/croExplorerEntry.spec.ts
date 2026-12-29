// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
vi.mock("@/routes/detailPages", () => import("@/routes/detailPages.server"));
const slugs = ["notion", "figma", "canva"];
describe("CRO: localized initial Explorer routes and homepage navigation", () => {
  for (const lang of ["fr", "en"] as const) {
    it(`${lang}: homepage points to actual catalogue and source picker; SSR picker links to real seeded routes`, async () => {
      const { renderHomePage, renderExplorerLandingPage } = await import("@/entry-server");
      const home = await renderHomePage(`/${lang}`);
      const entry = await renderExplorerLandingPage(`/${lang}/explorer`);
      // The hero keeps two buttons (29/12/2026): the catalogue is linked from the rest of the page.
      expect(home).toContain(`href="/${lang}/tools"`);
      expect(home).toMatch(new RegExp(`href="/${lang}/explorer"[^>]*>${lang === "fr" ? "Associer des outils" : "Find related tools"}`));
      expect(entry).toContain(lang === "fr" ? "Pars d’un outil que tu utilises." : "Start with a tool you use.");
      expect(entry).toContain(lang === "fr" ? "Exemples pour commencer" : "Examples to get started");
      expect(entry).not.toContain(lang === "fr" ? "Cette source n’est plus disponible" : "This source is no longer available");
      const catalogue = JSON.parse(readFileSync("src/data/tools_v4.json","utf8"));
      for (const slug of slugs) {
        expect(catalogue.some((r: any) => r.slug === slug)).toBe(true);
        expect(entry).toContain(`href="/${lang}/explorer/around/${slug}"`);
      }
      expect(entry).toContain(`href="/${lang}/tools"`);
      const invalid = await renderExplorerLandingPage(`/${lang}/explorer?type=outil&source=not-a-real-tool`);
      expect(invalid).toContain(lang === "fr" ? "Cette source n’est plus disponible" : "This source is no longer available");
      expect(invalid).not.toContain('id="ex-entry-title"');
      const emptyStack = await renderExplorerLandingPage(`/${lang}/explorer?type=stack&source=ma-stack`);
      expect(emptyStack).toContain(lang === "fr" ? "Ajoute un outil pour explorer" : "Add a tool to start exploring");
      expect(emptyStack).not.toContain('id="ex-entry-title"');
    }, 35000);
  }
  it("keeps the existing Explorer indexing and generated route contracts", () => {
    const source = readFileSync("src/pages/ExplorerPage.tsx", "utf8");
    expect(source).toContain('hasNonCanonicalSearchParams(searchParams) || source?.type === "objectif" || source?.type === "stack" || source?.type === "outil"');
    expect(readFileSync("src/entry-server.tsx","utf8")).toContain('<Route path="explorer" element={<ExplorerPage />}');
  });
});
