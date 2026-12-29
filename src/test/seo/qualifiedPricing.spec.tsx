// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { Tool } from "../../data/types";
import { toolPriceFacts, toolSeoDescription } from "../../lib/toolSeo";
import { toolDisplayPrice, toolFaqPageSchema, toolSoftwareApplicationSchema } from "../../lib/toolSchema";
import { computeToolTrimScore } from "../../lib/toolTrimScore";
vi.mock("@/routes/detailPages", () => import("@/routes/detailPages.server"));
const catalog = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8")) as Tool[];
const get = (slug: string) => catalog.find(t => t.slug === slug)!;
const examples = [
 { slug:"typeform", amount:28, free:true, score:3.6, affiliate:"https://typeform.com", factsFr:/10 réponses/, factsEn:/10 responses/, conditionFr:/factur.{0,3} à l’année|facturation annuelle/i, conditionEn:/billed annually|annual billing/i },
 { slug:"sanity", amount:15, free:true, score:4.4, affiliate:"", factsFr:/Viewer/, factsEn:/Viewer/, conditionFr:/15.{0,14}par.{0,25}utilisateur|15.{0,20}siège/i, conditionEn:/\$15.{0,25}(?:seat|user)/i },
 { slug:"moosend", amount:9, free:false, score:3.7, affiliate:"https://moosend.com", factsFr:/30 jours/, factsEn:/30-day|30 days/, conditionFr:/500 contacts/, conditionEn:/500 contacts|500 subscribers/ },
];
describe("qualified search: verified buying decisions", () => {
 for (const c of examples) {
   it.each(["fr", "en"])(c.slug+" %s: metadata, verified plans and FAQ agree", (lang) => {
     const tool = get(c.slug);
     const facts = lang === "fr" ? c.factsFr : c.factsEn;
     const condition = lang === "fr" ? c.conditionFr : c.conditionEn;
     expect(toolPriceFacts(tool)).toMatchObject({ price:c.amount, free:c.free });
     expect(tool.affiliateLink).toBe(c.affiliate);
     expect(computeToolTrimScore(tool).score).toBe(c.score);
     expect(toolSeoDescription(tool,"prix",lang,2026)).toMatch(facts);
     const plans = (lang === "fr" ? tool.pricing_v5 : tool.pricing_v5En)?.plans;
     expect(plans?.filter(p=>p.isComparePlan)).toEqual([expect.objectContaining({nativeAmount:c.amount,nativeCurrency:"USD"})]);
     expect(plans?.some(p=>p.isFree)).toBe(c.free);
     const faq = toolFaqPageSchema({tool,lang,displayPrice:toolDisplayPrice(tool,lang),verifiedOn:tool.pricing_v5!.verified_on!,alternatives:[]});
     const answer=(faq.mainEntity as any[])[1].acceptedAnswer.text;
     expect(answer).toMatch(facts); expect(answer).toMatch(condition);
     const schema=toolSoftwareApplicationSchema({tool,lang,canonicalUrl:`https://tooltrim.com/${lang}/tool/${c.slug}`});
     expect(schema.offers).toMatchObject(c.free ? {highPrice:String(c.amount),lowPrice:"0",priceCurrency:"USD"} : {price:String(c.amount),priceCurrency:"USD"});
     expect((schema.offers as any).description).toMatch(condition);
   });
 }
 it("Typeform Basic includes 100, max 750 only with extras; paid tiers are account prices",()=>{
   const t=get("typeform");
   for(const p of [t.pricing_v5!,t.pricing_v5En!]){
     expect(p.compare_plan_kind).toBe("account");
     expect(p.showCostTable).toBe(false);
     expect(p.plans!.find(x=>x.planKey==="basic")).toMatchObject({pricingUnit:"account",billingCommitment:"annual_prepaid"});
     expect(p.plans!.find(x=>x.planKey==="free")?.featureHighlights?.join(" ")).toMatch(/10 (?:monthly )?(réponses|responses)/);
   }
   expect(t.longDescription).not.toMatch(/gratuite couvre jusqu'à 100/);
   expect(t.longDescriptionEn).not.toMatch(/free plan covers up to 100/);
 });
 it("Sanity differentiates public free datasets and monthly billed Growth with free viewers",()=>{
   const t=get("sanity");
   expect(t.pricing_v5?.usage_sensitive).toBe(true);
   expect(t.pricing_v5?.plans?.find(x=>x.planKey==="growth")).toMatchObject({billingCommitment:"monthly",pricingUnit:"seat"});
   expect(t.pricing_v5?.plans?.find(x=>x.planKey==="free")?.featureHighlights?.join(" ")).toMatch(/public/);
   expect(t.pricing_v5En?.cautions?.join(" ")).toContain("Viewer");
 });
 it("Moosend never treats a trial or credits as a permanent free plan",()=>{
   const t=get("moosend");
   expect(t.pricing_v5?.plans?.find(x=>x.planKey==="pro")).toMatchObject({nativeAmount:9,billingCommitment:"monthly"});
   expect(t.pricing_v5En?.cautions?.join(" ")).toMatch(/credit/);
   expect(t.pricing_v5?.showCostTable).toBe(false);
 });
 it.each(examples)("SSR renders verified purchase details for $slug in both locales",async(c)=>{
   const {renderToolPage}=await import("@/entry-server");
   for(const lang of ["fr","en"]){
      const page=await renderToolPage(`/${lang}/tool/${c.slug}/${lang==="fr"?"prix":"pricing"}`,get(c.slug),lang);
      expect(page.html).toMatch(lang==="fr"?c.factsFr:c.factsEn);
      const visible = page.html.replace(/<[^>]*>/g, " ").replace(/&#x27;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g," ");
      if(c.slug==="sanity"){
        expect(visible).toMatch(/15/);
        expect(visible).toContain(lang==="fr"?"Par siège facturable":"Per billable seat");
      } else {
        expect(visible).toMatch(lang==="fr"?c.conditionFr:c.conditionEn);
      }
      expect(page.html).toContain(lang==="fr"?"Tarifs":"Pricing");
   }
 },35000);
});
