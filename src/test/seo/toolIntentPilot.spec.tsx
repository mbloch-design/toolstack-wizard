// @vitest-environment node
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { Tool } from "@/data/types";

vi.mock("@/routes/detailPages", () => import("@/routes/detailPages.server"));
const tools = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8")) as Tool[];
const localDms = JSON.parse(readFileSync("src/data/submitted-tools/localdms.json", "utf8")) as Tool;
describe("two-product intent pilot: actual public SSR", () => {
  for (const slug of ["figma", "localdms"]) for (const lang of ["fr", "en"]) {
    it(`${slug} ${lang}: pricing profiles and editorial evidence are distinct, member reviews are clearly distinguished`, async () => {
      const { renderToolPage } = await import("@/entry-server");
      const tool = slug === "localdms" ? localDms : tools.find(x => x.slug === slug)!;
      const path = `/${lang}/tool/${slug}`;
      const pricingPath = path + (lang === "en" ? "/pricing" : "/prix");
      const reviewPath = path + (lang === "en" ? "/reviews" : "/avis");
      const [overview, pricing, review] = await Promise.all([path, pricingPath, reviewPath].map(url => renderToolPage(url, tool, lang)));
      if (process.env.PILOT_HTML_DIR) for (const [kind, page] of Object.entries({overview,pricing,review})) {
        writeFileSync(`${process.env.PILOT_HTML_DIR}/${slug}-${lang}-${kind}.html`, page.html);
      }
      expect(overview.html).toContain(`href="${pricingPath}"`);
      expect(overview.html).toContain(`href="${reviewPath}"`);
      expect(pricing.html).toContain('data-intent-pilot="pricing"');
      expect(review.html).toContain('data-intent-pilot="review"');
      expect(overview.html).not.toContain('data-intent-pilot=');
      expect(pricing.html).not.toContain('data-intent-pilot="review"');
      expect(review.html).not.toContain('data-intent-pilot="pricing"');
      expect(review.html).toContain(lang === "fr" ? "Analyse documentaire de ToolTrim" : "documentation-based analysis");
      expect(review.html).toContain(slug === "figma" ? "https://help.figma.com/hc/en-us/articles/360025508373-Publish-a-library" : "https://localdms.com/usecase-contracts");
      expect(review.html).toContain(lang === "fr" ? "avis des membres" : "member reviews");
      expect(pricing.html).toMatch(slug === "figma" ? /432/ : /1[ ,\u00a0\u202f]050/);
      expect(pricing.html).toContain(slug === "figma" ? "https://help.figma.com/hc/en-us/articles/19813618057623-Dev-Mode-for-admins" : "https://localdms.com/pricing-saas");
      expect(review.html).not.toContain(lang === "fr" ? "Pour choisir en connaissance de cause" : "Decide whether it fits your workflow");
      expect(review.html).toContain(slug === "figma" ? (lang === "fr" ? "CMJN natif" : "native CMYK") : (lang === "fr" ? "signature contractuelle" : "binding signatures"));
      if (slug === "figma") {
        expect(pricing.html).toContain(lang === "fr" ? "facturées à l&#x27;année" : "annual billing for all paid seats");
        expect(pricing.html).toContain(lang === "fr" ? "facturée séparément au mois" : "billed separately each month");
      }
      expect(review.html).toContain(`href="${pricingPath}"`);
      if (slug === "figma") {
        expect(pricing.html).toContain(lang === "fr" ? "Faut-il payer Figma pour toute son équipe ?" : "Does everyone on your team need a paid Figma seat?");
        expect(pricing.html).toContain(lang === "fr" ? "Attention aux licences ajoutées en cours d&#x27;année" : "Watch out for seats added mid-year");
        expect(pricing.html).toContain("384");
        expect(pricing.html).toContain("816");
        expect(pricing.html).toContain("https://help.figma.com/hc/en-us/articles/13838684089751-Starter-plan-overview");
      } else {
        expect(pricing.html).toContain(lang === "fr" ? "Gratuit, même dans une entreprise de 25 personnes ?" : "Can a company with 25 employees use LocalDMS for free?");
        expect(pricing.html).toMatch(/4[ ,]200/);
        expect(review.html).toContain("https://localdms.com/why-localdms");
      }
    }, 35000);
  }
  it("does not alter another tool's pricing or verdict", async () => {
    const { renderToolPage } = await import("@/entry-server");
    const tool = tools.find(x => x.slug === "notion")!;
    for (const suffix of ["/pricing", "/reviews"]) {
      const page = await renderToolPage("/en/tool/notion"+suffix, tool, "en");
      expect(page.html).not.toContain('data-intent-pilot=');
    }
  }, 35000);
});

describe("pilot budget assumptions", () => {
  it("fails closed when the published Figma grid no longer has the assumed billing units", async () => {
    const { buildIntentPricing } = await import("@/components/tool/ToolIntentPilot");
    const figma = structuredClone(tools.find(x => x.slug === "figma")!);
    expect(buildIntentPricing(figma, "fr")).not.toBeNull();
    figma.pricing_v5!.plans!.find(x => x.planKey === "professional-full-seat")!.billingPeriod = "annual";
    expect(buildIntentPricing(figma, "fr")).toBeNull();
    figma.pricing_v5!.plans!.find(x => x.planKey === "professional-full-seat")!.billingPeriod = "monthly";
    figma.pricing_v5!.plans!.find(x => x.planKey === "professional-full-seat")!.billingCommitment = "monthly";
    expect(buildIntentPricing(figma, "fr")).toBeNull();
  });
  it("does not invent a LocalDMS price when a localized plan is removed", async () => {
    const { buildIntentPricing } = await import("@/components/tool/ToolIntentPilot");
    const tool = structuredClone(localDms);
    expect(buildIntentPricing(tool, "en")).not.toBeNull();
    tool.pricing_v5En!.plans = tool.pricing_v5En!.plans!.filter(x => x.planKey !== "professional");
    expect(buildIntentPricing(tool, "en")).toBeNull();
  });
});
