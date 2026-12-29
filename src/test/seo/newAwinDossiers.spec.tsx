// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ToolPricingSection from "@/components/tool/ToolPricingSection";
import ToolBillingTrapsBlock from "@/components/tool/ToolBillingTrapsBlock";
import { mapToolFromJson } from "@/lib/toolFromJson";
import { toolPriceFacts, toolSeoTitle, toolSeoDescription } from "@/lib/toolSeo";
import { operatingSystemFor, toolSoftwareApplicationSchema, toolFaqPageSchema } from "@/lib/toolSchema";
import { hasConfirmedFreeTier, isPriceUndisclosed } from "@/lib/pricing";
import { isAffiliateDestination, relPourLienOutil } from "@/lib/externalLink";
import { resolveAwinPlacement, awinPlacementStatus } from "@/lib/awinPlacement";
const slugs = ["movavi-video-editor", "magix-video-deluxe", "videoscribe"] as const;
const tools = Object.fromEntries(slugs.map(slug => [
  slug, JSON.parse(readFileSync(`src/data/submitted-tools/${slug}.json`, "utf8"))
]));
describe("new Awin editorial dossiers (no tracked destinations)", () => {
  it("preserves platform fallback when explicit operating systems are absent", () => {
    for (const [raw,expected] of [
      [{id:"legacy",slug:"legacy",name:"Legacy"}, "Web"],
      [{id:"legacy",slug:"legacy",name:"Legacy",host_app:"macos"}, "macOS"],
      [{id:"legacy",slug:"legacy",name:"Legacy",host_app:"after-effects"}, undefined]
    ] as const) {
      expect(operatingSystemFor(raw)).toBe(expected);
      expect(operatingSystemFor(mapToolFromJson(raw))).toBe(expected);
    }
  });
  it("only calls confirmed free alternatives free, even when unknown or paid models default to zero", () => {
    const alternatives = slugs.map(slug => mapToolFromJson(tools[slug]));
    const catalogue = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8"));
    const resolve = mapToolFromJson(catalogue.find((t: any) => t.slug === "davinci-resolve"));
    const premiere = mapToolFromJson(catalogue.find((t: any) => t.slug === "adobe-premiere-pro"));
    expect(hasConfirmedFreeTier(resolve)).toBe(true);
    expect(hasConfirmedFreeTier(premiere)).toBe(false);
    for (const lang of ["fr", "en"] as const) {
      const faq = toolFaqPageSchema({tool:premiere, lang, displayPrice:22.99, verifiedOn:null,alternatives:[...alternatives,resolve]});
      const answer = (faq.mainEntity as any[]).find(item => /meilleures alternatives|best alternatives/i.test(item.name)).acceptedAnswer.text as string;
      expect(answer).toContain("Movavi Video Editor");
      expect(answer).toContain("MAGIX Video deluxe");
      expect(answer).toContain("VideoScribe");
      expect(answer).toMatch(/Alternatives gratuites : DaVinci Resolve|Free alternatives: DaVinci Resolve/);
      expect(answer.split(lang === "fr" ? "Alternatives gratuites :" : "Free alternatives:")[1]).not.toMatch(/Movavi|MAGIX|VideoScribe/);
    }
  });
  for (const slug of slugs) for (const lang of ["fr", "en"] as const) {
    it(`${slug} ${lang}: correct price, supported OS, official source and license caveats`, () => {
      const raw = tools[slug];
      const tool = mapToolFromJson(raw);
      const currency = lang === "fr" ? "EUR" : "USD";
      const t = (fr:string, en:string) => lang === "fr" ? fr : en;
      const price = toolPriceFacts(tool,currency);
      const html = renderToStaticMarkup(<>
        <ToolPricingSection tool={tool} displayPrice={price.price} lang={lang} t={t} controlledCurrency={currency} enablePlacementLinks/>
        <ToolBillingTrapsBlock tool={tool} lang={lang} t={t}/>
      </>);
      const schema = toolSoftwareApplicationSchema({tool:raw,lang,canonicalUrl:`https://tooltrim.com/${lang}/tool/${slug}`});
      const mappedSchema = toolSoftwareApplicationSchema({tool,lang,canonicalUrl:`https://tooltrim.com/${lang}/tool/${slug}`});
      expect(schema.operatingSystem).toBe(raw.operatingSystems.join(", "));
      expect(mappedSchema.operatingSystem).toBe(schema.operatingSystem);
      expect(hasConfirmedFreeTier(tool)).toBe(false);
      expect(raw.affiliateLink).toBe("");
      expect(awinPlacementStatus[slug]).toBe("hold-prospective");
      expect(resolveAwinPlacement({slug,lang,context:"fiche",fallback:tool.websiteUrl})).toBe(tool.websiteUrl);
      expect(isAffiliateDestination(tool.websiteUrl,tool.affiliateLink,tool.websiteUrl)).toBe(false);
      expect(html).not.toMatch(/awin1\.com|tidd\.ly|lien affilié|affiliate link/i);
      const official = lang === "fr" ? raw.pricing_v5.official_source_url : raw.pricing_v5En.official_source_url;
      expect(html).toContain(official);
      expect(toolSeoTitle(tool,"prix",lang,2026)).toContain(raw.name.split(" ")[0]);
      expect(toolSeoDescription(tool,"prix",lang,2026)).not.toMatch(/\{price\}|\{rating\}/);
      const faq = toolFaqPageSchema({tool, lang,displayPrice:price.price, verifiedOn: "2026-12-29", alternatives:[]});
      const response = (faq.mainEntity as any[])[1].acceptedAnswer.text as string;
      if (slug === "movavi-video-editor") {
        expect(price.hasPrice).toBe(false);
        expect(isPriceUndisclosed(tool)).toBe(true);
        expect(schema.offers).toBeUndefined();
        expect(response).not.toMatch(/19[.,]95|0[€$]/);
        expect(html).toMatch(/Business/);
        expect(html).toMatch(/94[.,]95/);
        expect(relPourLienOutil(tool.websiteUrl,tool.affiliateLink,tool.websiteUrl)).toContain("nofollow");
      } else if (slug === "magix-video-deluxe") {
        expect(price.oneTime).toBe(true);
        expect(price.price).toBe(44.99);
        expect(schema.offers).toMatchObject({price:"44.99",priceCurrency:currency});
        expect(schema.description).toMatch(/achat unique|one-time/);
        expect(response).toMatch(/licence à vie|achat unique|one-time purchase|lifetime license/);
        expect(response).toMatch(/promotion/i);
        expect(html).toMatch(/promotion/i);
        expect(html).not.toMatch(/\/mois|\/mo</);
      } else {
        expect(price.price).toBe(12.5);
        expect(price.oneTime).toBe(false);
        expect(schema.offers).toMatchObject({price:"12.5",priceCurrency:"USD"});
        expect(schema.description).toMatch(/facturé à l.année|billed annually/);
        expect(response).toMatch(/320/);
        expect(response).toMatch(/annuel|annual/i);
        expect(html).toMatch(/320/);
        expect(html).toMatch(/revente|reseller/i);
        expect(html).toMatch(/Facturé à l’année|Billed annually/);
      }
    });
  }
});
