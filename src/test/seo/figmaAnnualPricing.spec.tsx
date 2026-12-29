// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { Tool } from "@/data/types";
import { toolSeoDescription, toolSeoTitle } from "@/lib/toolSeo";
import { toolDisplayPrice, toolFaqPageSchema, toolSoftwareApplicationSchema } from "@/lib/toolSchema";

vi.mock("@/routes/detailPages", () => import("@/routes/detailPages.server"));
const figma = (JSON.parse(readFileSync("src/data/tools_v4.json", "utf8")) as Tool[]).find(x => x.slug === "figma")!;
describe("Figma Professional annual reference rate", () => {
  for (const lang of ["fr", "en"]) {
    it(`${lang}: annual cycle in catalogue, cards, metadata and visible FAQ schema`, async () => {
      const term = lang === "fr" ? /annuel|année/i : /annual/i;
      const pricing = lang === "fr" ? figma.pricing_v5! : figma.pricing_v5En!;
      for (const [planKey, amount] of [["professional-full-seat", 16], ["professional-dev-seat", 12]] as const) {
        expect(pricing.plans!.find(p => p.planKey === planKey)).toMatchObject({
          billingPeriod: "monthly", billingCommitment: "annual_prepaid", pricingUnit: "seat", nativeCurrency: "USD", nativeAmount: amount,
        });
      }
      expect(toolSeoTitle(figma, "prix", lang, 2026)).toMatch(term);
      expect(toolSeoDescription(figma, "prix", lang, 2026)).toMatch(term);
      expect(toolSeoDescription(figma, "presentation", lang, 2026)).toMatch(term);
      const base = `https://tooltrim.com/${lang}/tool/figma`;
      const schema = toolSoftwareApplicationSchema({tool:figma,lang,canonicalUrl:base});
      expect(schema.description).toMatch(term);
      expect(schema.offers).toMatchObject({highPrice:"16", lowPrice:"0", priceCurrency:"USD", description:expect.stringMatching(term)});
      const faq = toolFaqPageSchema({tool:figma,lang,displayPrice:toolDisplayPrice(figma,lang),verifiedOn:pricing.verified_on!,alternatives:[]});
      expect((faq.mainEntity as any[])[1].acceptedAnswer.text).toMatch(term);
      const {renderToolPage} = await import("@/entry-server");
      const page = await renderToolPage(`/${lang}/tool/figma/${lang==="fr"?"prix":"pricing"}`,figma,lang);
      expect(page.html).toMatch(new RegExp("Professional \\(Full seat\\)[\\s\\S]{0,800}"+(lang==="fr"?"Facturé à l’année":"Billed annually")));
      expect(page.html).toMatch(new RegExp("Professional \\(Dev seat\\)[\\s\\S]{0,800}"+(lang==="fr"?"Facturé à l’année":"Billed annually")));
    }, 35000);
  }
});
