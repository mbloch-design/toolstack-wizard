import { describe, expect, it } from "vitest";
import rows from "@/data/tools_index.json";
import { asLocalizedText } from "@/lib/toolFromJson";
import { applyAuditedToolUrls } from "@/lib/toolUrlCorrections.mjs";
import { DEPRECATED_TOOL_SLUGS } from "@/lib/toolVisibility";
import { normalizeCatalogSummaries } from "@/lib/catalogSummaryMapper";
import { createCatalogFullStore, loadFullSummaries } from "@/lib/catalogFullStore";
import * as contexts from "@/contexts/catalogSsrContexts";
import * as oldHooks from "@/hooks/useSupabaseData";

// Frozen pre-extraction semantics: keep this explicit during route-aware migration.
const reference = (rows: unknown[]) => (rows as any[]).map((t: any) => applyAuditedToolUrls({
  id: asLocalizedText(t.id || t.slug, ""),
  slug: asLocalizedText(t.slug || t.id, ""),
  name: asLocalizedText(t.name, asLocalizedText(t.id, ""), "fr"),
  ...(t.toolTrimRating ? { toolTrimRating: t.toolTrimRating } : {}),
  categoryId: asLocalizedText(t.categoryId || t.category, ""),
  shortDescription: asLocalizedText(t.shortDescription || t.short_description, "", "fr"),
  shortDescriptionEn: asLocalizedText(t.shortDescriptionEn || t.short_description_en || t.shortDescription || t.short_description, "", "en"),
  pricing: t.pricing || { free: "", paid: "" },
  pricingEn: t.pricingEn || t.pricing_en || null,
  defaultMonthlyPrice: Number(t.defaultMonthlyPrice ?? t.default_monthly_price ?? 0) || 0,
  affiliateLink: asLocalizedText(t.affiliateLink || t.affiliate_link, ""),
  websiteUrl: asLocalizedText(t.websiteUrl || t.website_url || t.affiliateLink || t.affiliate_link, ""),
  ogImageUrl: asLocalizedText(t.ogImageUrl || t.og_image_url, ""),
  logo: asLocalizedText(t.logo, ""),
  covers: t.covers || [],
  pros: t.pros || [],
  prosEn: t.prosEn || t.pros_en || null,
  tool_type: t.tool_type || "satellite",
  host_app: t.host_app || null,
  bundle_parent: t.bundle_parent || null,
  substitution_cluster_v2: t.substitution_cluster_v2 || null,
  functional_needs: t.functional_needs || [],
  verticals: t.verticals || [],
  prescription_quality: t.prescription_quality || null,
  relevantFor: t.relevantFor || t.relevant_for || [],
  personas: t.personas || [],
  freeAlternative: t.freeAlternative || t.free_alternative || null,
  substitutable: t.substitutable ?? true,
  betterAlternative: t.betterAlternative || t.better_alternative || null,
  compareMonthlyPrice: Number(t.compareMonthlyPrice ?? t.pricing_v5?.compare_price_monthly_eur) || null,
  priceUndisclosed: Boolean(t.priceUndisclosed || /non public/i.test(t.pricing_v5?.compare_plan_name || "")),
  ...(typeof t.hasConfirmedFreePlan === "boolean" ? { hasConfirmedFreePlan: t.hasConfirmedFreePlan } : {}),
  ...(t.nativePrices ? { nativePrices: t.nativePrices } : {}),
  ...(t.alternatives ? { alternatives: t.alternatives } : {}),
})).filter((t) => !DEPRECATED_TOOL_SLUGS.has(t.slug || t.id));

describe("route-aware catalogue foundation", () => {
  it("preserves every existing normalized row, property and order", () => {
    const expected = reference(rows);
    const actual = normalizeCatalogSummaries(rows);
    expect(actual).toEqual(expected);
    expect(JSON.stringify(actual)).toBe(JSON.stringify(expected));
  });
  it("preserves aliases, localized fallbacks, optional fields, and source rows", () => {
    const fixture = [
      { id: "sample", name: { en: "English", fr: "Français" }, short_description: { fr: "Texte", en: "Text" }, compareMonthlyPrice: 0, pricing_v5: {compare_plan_name: "Prix non public"}, hasConfirmedFreePlan: false, alternatives: ["other"] },
      { id: "adobe-cc", name: "Hidden alias" },
      { id: "visualcv", ogImageUrl: "https://tooltrim.com/og-screenshots/visualcv.jpg", nativePrices: [{ amount: 25, currency: "USD", period: "annual" }], prosEn: null },
    ];
    const original = JSON.stringify(fixture);
    const actual = normalizeCatalogSummaries(fixture);
    expect(actual).toEqual(reference(fixture));
    expect(actual.map((t) => t.id)).toEqual(["sample", "visualcv"]);
    expect(actual[0]).toMatchObject({name: "Français", shortDescription: "Texte", shortDescriptionEn: "Text", priceUndisclosed: true, compareMonthlyPrice: null, hasConfirmedFreePlan: false});
    expect(actual[1]).not.toHaveProperty("hasConfirmedFreePlan");
    expect(actual[1].ogImageUrl).toBeNull();
    expect(JSON.stringify(fixture)).toBe(original);
  });
  it("exports exactly the same SSR contexts for old and new consumers", () => {
    for (const key of ["SsrToolContext", "SsrRelatedPostsContext", "SsrComparePairContext", "SsrPostContext"] as const) {
      expect(contexts[key]).toBe(oldHooks[key]);
    }
  });
  it("shares the full-catalogue promise across concurrent and later callers", async () => {
    let loads = 0;
    const source = [{id: "one"}, {id: "adobe-cc"}, {id: "two"}];
    const load = createCatalogFullStore(async () => { loads++; return source; });
    const first = load();
    expect(load()).toBe(first);
    const result = await first;
    expect(result).toEqual(reference(source));
    expect(load()).toBe(first);
    expect(loads).toBe(1);
  });
  it("retries a rejected import, including a synchronous importer failure", async () => {
    let loads = 0;
    const load = createCatalogFullStore(() => {
      if (++loads === 1) throw new Error("offline");
      if (loads === 2) return Promise.reject(new Error("offline"));
      return Promise.resolve([{id: "one"}]);
    });
    await expect(load()).rejects.toThrow("offline");
    await expect(load()).rejects.toThrow("offline");
    await expect(load()).resolves.toEqual(reference([{id: "one"}]));
    expect(loads).toBe(3);
  });
  it("loads the entire production index without changing normalized values", async () => {
    expect(await loadFullSummaries()).toEqual(reference(rows));
  });
});
