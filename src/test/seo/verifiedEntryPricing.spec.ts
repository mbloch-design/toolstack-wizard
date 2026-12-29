import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { toolPriceFacts, toolSeoDescription } from "../../lib/toolSeo";
import { toolSoftwareApplicationSchema } from "../../lib/toolSchema";

const catalog = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8"));
const cases = [
  {slug: "videos-social", amount: 10, oneTime: true, free: false},
  {slug: "backlinkgenie", amount: 99, oneTime: false, free: false},
  {slug: "unorouter", amount: 10, oneTime: false, free: true},
];

describe("verified entry pricing, not credits, promotional rates or free trials", () => {
  it.each(cases)("preserves price and purchase model for $slug in both locales", ({slug, amount, oneTime, free}) => {
    const tool = catalog.find((row: {slug: string}) => row.slug === slug);
    expect(toolPriceFacts(tool)).toMatchObject({price: amount, oneTime, free});
    for (const pricing of [tool.pricing_v5, tool.pricing_v5En]) {
      expect(pricing.plans.filter((plan: {isComparePlan: boolean}) => plan.isComparePlan)).toEqual([
        expect.objectContaining({nativeAmount: amount, nativeCurrency: "USD", billingPeriod: oneTime ? "one_time" : "monthly"}),
      ]);
    }
    for (const lang of ["fr", "en"]) {
      const description = toolSeoDescription(tool, "prix", lang, 2026);
      expect(description).toContain(String(amount));
      expect(description).not.toMatch(/\$\s?(15|27|40|80|100|249|400|499|990)\b|\b(15|27|40|80|100|249|400|499|990)\s?\$/);
      const schema = toolSoftwareApplicationSchema({tool, lang, canonicalUrl: `https://tooltrim.com/${lang}/tool/${slug}`});
      expect(schema.offers).toMatchObject(free
        ? {"@type": "AggregateOffer", lowPrice: "0", highPrice: String(amount), priceCurrency: "USD"}
        : {"@type": "Offer", price: String(amount), priceCurrency: "USD"});
    }
  });
});
