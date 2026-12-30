import type { Tool } from "@/data/types";
import { asLocalizedText } from "@/lib/toolFromJson";
import { applyAuditedToolUrls } from "@/lib/toolUrlCorrections.mjs";
import { DEPRECATED_TOOL_SLUGS } from "@/lib/toolVisibility";

export type ToolSummary = Pick<
  Tool,
  | "id"
  | "slug"
  | "name"
  | "categoryId"
  | "shortDescription"
  | "shortDescriptionEn"
  | "pricing"
  | "pricingEn"
  | "defaultMonthlyPrice"
  | "affiliateLink"
  | "websiteUrl"
  | "ogImageUrl"
  | "logo"
  | "covers"
  | "pros"
  | "prosEn"
  | "tool_type"
  | "host_app"
  | "bundle_parent"
  | "substitution_cluster_v2"
  | "functional_needs"
  | "verticals"
  | "prescription_quality"
  | "relevantFor"
  | "personas"
  | "freeAlternative"
  | "substitutable"
  | "betterAlternative"
> & {
  /** Editorial axes only; evidence remains on the full detail record. */
  toolTrimRating?: Omit<NonNullable<Tool["toolTrimRating"]>, "evidence" | "evidenceEn">;
  compareMonthlyPrice?: number | null;
  /** "Prix non public" sentinel: a 0 comparison price means unknown, not free. */
  priceUndisclosed?: boolean;
  /** Canonical price intent, present only after an explicitly authored status. */
  hasConfirmedFreePlan?: boolean;
  /** Attested compare-plan price in the vendor's currency (gen-tools-index.mjs). */
  nativePrices?: { amount: number; currency: string; period: "monthly" | "annual" | "once" | "usage"; unit?: string }[];
  /** Explicit catalogue alternatives (slugs), from the light index. */
  alternatives?: string[];
  // Date de publication, utilisée pour trier la section Nouveautés de l'accueil.
  // Absente des fiches statiques du bundle : optionnelle, les fiches sans date
  // sont reléguées en fin de tri plutôt que remontées par hasard.
  publishedAt?: string | null;
  // Modèle de rattachement : works_with alimente les pages hôtes et le filtre
  // « Fonctionne avec », form_factor décide de la famille de route.
  worksWith?: string[];
  formFactor?: string | null;
};

// Fiches doublons consolidées (301 → canonique dans vercel.json). On les retire
// des listings/cartes pour ne pas afficher plusieurs fiches du même produit.
// Canonique Adobe = adobe-creative-cloud.


export function normalizeCatalogSummaries(rows: readonly unknown[]): ToolSummary[] {
  return (rows as readonly any[]).map((t: any) => applyAuditedToolUrls({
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
}
