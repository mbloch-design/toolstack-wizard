import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import EarthStudioAlternativeGuide from "@/components/tool/EarthStudioAlternativeGuide";
import { toolSeoTitle, toolSeoDescription } from "@/lib/toolSeo";
import { buildToolOffersFor, resolveToolAlternatives } from "@/lib/toolSchema";
const tools = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8"));
const get = (slug: string) => tools.find((t: any) => t.slug === slug);
describe("creative next priority fiches", () => {
  it.each(["fr", "en"] as const)("Earth Studio alternatives answer map intent in %s", lang => {
    const t = get("google-earth-studio");
    const html = renderToStaticMarkup(<StaticRouter location={'/'}><EarthStudioAlternativeGuide lang={lang}/></StaticRouter>);
    expect(html).toContain(`/${lang}/tool/blender`);
    expect(html).toContain(`/${lang}/tool/mapbox`);
    expect(html).toContain("geo-guidelines");
    expect(html).toContain("attribution");
    expect(html).toMatch(/monétisés|monetized/);
    expect(html).toMatch(/publicités|advertising/);
    expect(toolSeoTitle(t, "alternatives", lang, 2026)).toMatch(/Earth Studio/);
    expect(toolSeoDescription(t, "alternatives", lang, 2026)).toMatch(/Blender.*Mapbox/);
    expect(resolveToolAlternatives(t, tools).slice(0, 2).map((a: any) => a.slug)).toEqual(["blender", "mapbox"]);
  });
  it.each(["pricing_v5", "pricing_v5En"])("Red Giant differentiates billing modes in %s", field => {
    const t = get("ae-red-giant");
    const p = t[field].plans;
    expect(p.map((q: any) => [q.nativeAmount, q.nativeCurrency, q.billingCommitment, q.observedMarket])).toEqual([[59.9,"EUR","annual_prepaid","FR"],[94.8,"EUR","monthly","FR"]]);
    expect(p[0].isComparePlan).toBe(true);
    expect(p[1].isComparePlan).toBe(false);
    expect(p.every((q: any) => q.taxInclusion === "ttc")).toBe(true);
    expect(t.alternatives).not.toContain("magic-bullet");
    expect(buildToolOffersFor(t, 59.9, t.websiteUrl, "EUR")).toMatchObject({ price: "59.9", priceCurrency: "EUR" });
    expect(buildToolOffersFor(t, 59.9, t.websiteUrl, "USD")).toMatchObject({ price: "59.9", priceCurrency: "EUR" });
  });
  it.each(["fr", "en"] as const)("Newton is paid once, not a free plan, in %s", lang => {
    const t = get("ae-newton4");
    expect(t.pricing_v5.plans).toHaveLength(1);
    expect(t.pricing_v5.plans[0]).toMatchObject({nativeAmount: 249.99, pricingUnit: "one_time", isFree: false});
    expect(buildToolOffersFor(t, 0, t.websiteUrl, "USD")).toMatchObject({price: "249.99", priceCurrency: "USD"});
    expect(toolSeoTitle(t, "presentation", lang, 2026)).toContain("Newton 4");
    expect(toolSeoDescription(t, "presentation", lang, 2026)).toMatch(/25/);
  });
  it.each(["fr", "en"] as const)("Looks is an included plugin, never a standalone Offer in %s", lang => {
    const t = get("red-giant-magicbullet-looks");
    expect(t.pricing_v5.compare_plan_kind).toBe("included");
    expect(t.pricing_v5.plans).toEqual([]);
    expect(buildToolOffersFor(t, null, t.websiteUrl, lang === "en" ? "USD" : "EUR")).toBeUndefined();
    expect(toolSeoDescription(t,"presentation",lang,2026)).toContain("Red Giant");
  });
});
