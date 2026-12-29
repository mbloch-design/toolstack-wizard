#!/usr/bin/env node

import { nativeSummaryPrices, nativeMonthlyAmount, selectNativeComparePlan, hasExplicitNonNumericPricing } from "../src/lib/nativeComparePlan.mjs";
import { readFile, writeFile } from "node:fs/promises";
import { agentAccessIndex } from "./lib/agent-access.mjs";

const sourcePath = "src/data/tools_v4.json";
const outputPath = "src/data/tools_index.json";

const tools = JSON.parse(await readFile(sourcePath, "utf8"));

if (!Array.isArray(tools)) {
  throw new Error(`${sourcePath} doit contenir un tableau d’outils.`);
}

const seen = new Set();
const summaries = tools.map((tool, index) => {
  const id = String(tool.id || tool.slug || "").trim();
  const slug = String(tool.slug || tool.id || "").trim();

  if (!id || !slug) {
    throw new Error(`Outil sans id/slug à l’index ${index}.`);
  }
  if (seen.has(slug)) {
    throw new Error(`Slug dupliqué dans ${sourcePath} : ${slug}`);
  }
  seen.add(slug);

  const plans = [...(tool.pricing_v5?.plans || []), ...(tool.pricing_v5En?.plans || [])];
  const explicit = plans.some(plan => plan.priceStatus != null);
  const compare = selectNativeComparePlan(plans, "EUR");
  const nonnumeric = hasExplicitNonNumericPricing(tool);
  // Foreign native prices remain native. Do not reuse stale normalized legacy values.
  const monthly = explicit ? (nonnumeric || !compare ? 0 : compare?.nativeCurrency === "EUR" ? nativeMonthlyAmount(compare.nativeAmount, compare.billingPeriod) : undefined) : tool.pricing_v5?.compare_price_monthly_eur;
  const pricing = tool.pricing || { free: "", paid: "" };
  const affiliateLink = tool.affiliateLink || "";
  const websiteUrl = tool.websiteUrl || affiliateLink;

  // Keep the browser index sparse. The client mapper restores these defaults,
  // so repeating empty arrays/nulls/default booleans for every tool only adds
  // transfer and parse cost without carrying information.
  return {
    id,
    slug,
    name: tool.name || id,
    // Cards use the same editorial score as the detail page. Keep the
    // numeric axes and freshness date, not the full evidence prose.
    ...(tool.toolTrimRating ? { toolTrimRating: Object.fromEntries(
      ["valeurAjoutee", "simplicite", "utilisation", "puissance", "reversibilite", "notedOn", "lastActivityVerifiedOn"]
        .filter((key) => tool.toolTrimRating[key] !== undefined)
        .map((key) => [key, tool.toolTrimRating[key]]),
    ) } : {}),
    categoryId: tool.category || tool.categoryId || "",
    shortDescription: tool.shortDescription || "",
    ...(tool.shortDescriptionEn && tool.shortDescriptionEn !== tool.shortDescription
      ? { shortDescriptionEn: tool.shortDescriptionEn }
      : {}),
    ...((typeof pricing === "string" && pricing) || pricing.free || pricing.paid ? { pricing } : {}),
    ...(tool.pricingEn ? { pricingEn: tool.pricingEn } : {}),
    ...(explicit ? { hasConfirmedFreePlan: plans.some(plan => plan.priceStatus === "free" || (plan.priceStatus == null && plan.isFree)) } : {}),
    ...(!explicit && tool.defaultMonthlyPrice ? { defaultMonthlyPrice: tool.defaultMonthlyPrice } : {}),
    ...(monthly != null
      ? { compareMonthlyPrice: monthly }
      : {}),
    // Attested entry price in the vendor's own currency (compare plan of
    // pricing_v5 / pricing_v5En): what light views (catalogue cards, My stack)
    // may show without reading prices out of editorial text or converting.
    ...(nativeSummaryPrices(tool).length ? { nativePrices: nativeSummaryPrices(tool) } : {}),
    // "Prix non public" sentinel: a 0 that means unknown, not free.
    ...(nonnumeric || /non public/i.test(tool.pricing_v5?.compare_plan_name || "") ? { priceUndisclosed: true } : {}),
    ...(affiliateLink ? { affiliateLink } : {}),
    ...(websiteUrl && websiteUrl !== affiliateLink ? { websiteUrl } : {}),
    ...(tool.ogImageUrl ? { ogImageUrl: tool.ogImageUrl } : {}),
    ...(tool.logo ? { logo: tool.logo } : {}),
    ...(tool.tool_type && tool.tool_type !== "satellite" ? { tool_type: tool.tool_type } : {}),
    ...(tool.host_app ? { host_app: tool.host_app } : {}),
    ...(tool.bundle_parent ? { bundle_parent: tool.bundle_parent } : {}),
    ...(tool.substitution_cluster_v2 ? { substitution_cluster_v2: tool.substitution_cluster_v2 } : {}),
    ...(tool.functional_needs?.length ? { functional_needs: tool.functional_needs } : {}),
    ...(tool.verticals?.length ? { verticals: tool.verticals } : {}),
    ...(tool.relevantFor?.length ? { relevantFor: tool.relevantFor } : {}),
    // Editorial strength of the recommendation: the catalogue shelves rank on it.
    ...(tool.prescription_quality ? { prescription_quality: tool.prescription_quality } : {}),
    // Les pages piliers persona filtrent sur ce champ. Sans lui dans l'index,
    // le filtre tourne a vide cote application, meme si tools_v4.json le porte.
    ...(tool.personas?.length ? { personas: tool.personas } : {}),
    // Explicit catalogue alternatives (slugs): My stack shows the same
    // potential overlaps on its cards as in its Focus panel.
    ...(Array.isArray(tool.alternatives) && tool.alternatives.length
      ? { alternatives: tool.alternatives.map((alt) => (typeof alt === "string" ? alt : alt?.slug || alt?.id || alt?.tool)).filter(Boolean) }
      : {}),
    ...(tool.freeAlternative ? { freeAlternative: tool.freeAlternative } : {}),
    ...(tool.substitutable === false ? { substitutable: false } : {}),
    ...(tool.betterAlternative ? { betterAlternative: tool.betterAlternative } : {}),
    // Reduced agent block (mcp, transport, access, verifiedOn): enough for a
    // future filter; the full block stays on the detail record.
    ...(agentAccessIndex(tool.agentAccess) ? { agentAccess: agentAccessIndex(tool.agentAccess) } : {}),
  };
});

// Rewritten only when it changed: a dev server watching this file reloads its open pages at every write.
const output = `${JSON.stringify(summaries, null, 2)}\n`;
if (await readFile(outputPath, "utf8").catch(() => null) !== output) await writeFile(outputPath, output);
console.log(`${outputPath} écrit : ${summaries.length} outils, 0 slug dupliqué`);
