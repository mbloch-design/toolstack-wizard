import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hasConfirmedFreeTier } from "../../lib/pricing";

const catalog = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8"));
const tool = catalog.find((row: {slug: string}) => row.slug === "fredo6-bundle");

describe("Fredo6 Bundle product identity and price", () => {
  it("represents eight perpetual licenses, not the free creator catalogue", () => {
    expect(tool.websiteUrl).toBe("https://sketchucation.com/shop/bundles/fredo6-bundle-2022");
    expect(tool.defaultMonthlyPrice).toBe(0);
    expect(hasConfirmedFreeTier(tool)).toBe(false);
    for (const pricing of [tool.pricing_v5, tool.pricing_v5En]) {
      expect(pricing.compare_plan_kind).toBe("one_time");
      expect(pricing.compare_price_monthly_eur).toBe(0);
      expect(pricing.plans.filter((p: {isComparePlan: boolean}) => p.isComparePlan)).toEqual([
        expect.objectContaining({nativeAmount: 50, nativeCurrency: "USD", pricingUnit: "one_time", isFree: false}),
      ]);
    }
    expect(JSON.stringify(tool.seo)).not.toMatch(/40\+|mostly free|presque tous|renforts gratuits/i);
  });
});

import { toolPriceFacts, toolSeoTitle, toolSeoDescription } from "../../lib/toolSeo";
import { toolDisplayPrice, toolSoftwareApplicationSchema, toolFaqPageSchema } from "../../lib/toolSchema";
const linked = catalog.find((row: {slug: string}) => row.slug === "joint-push-pull");

describe("Fredo6 pricing in shared SSR/hydration outputs", () => {
  it.each([[tool, 50], [linked, 15]])("publishes paid one-time price for %s", (record, amount) => {
    for (const lang of ["fr", "en"]) {
      expect(toolPriceFacts(record)).toMatchObject({ price: amount, oneTime: true, free: false });
      const schema = toolSoftwareApplicationSchema({tool: record, lang, canonicalUrl: `https://tooltrim.com/${lang}/tool/${record.slug}`});
      expect(schema.offers).toMatchObject({"@type": "Offer",price: String(amount),priceCurrency:"USD",url:record.websiteUrl});
      const displayPrice = toolDisplayPrice(record,lang);
      const faq = toolFaqPageSchema({tool:record,lang,displayPrice,verifiedOn:"2026-12-29",alternatives:[]});
      const serialized = JSON.stringify(faq);
      expect(serialized).toContain(String(amount));
      expect(serialized).not.toMatch(/0€ \(gratuit\)|\$0 \(free\)/);
      const title = toolSeoTitle(record,"presentation",lang,2026);
      const description = toolSeoDescription(record,"prix",lang,2026);
      expect(title).not.toMatch(/40\+|mostly free|presque tous/i);
      expect(description).toContain(String(amount));
    }
  });
});
