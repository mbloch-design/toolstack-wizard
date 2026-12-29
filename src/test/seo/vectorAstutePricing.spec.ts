import { readFileSync } from "node:fs";
import { describe,it,expect } from "vitest";
import { nativePriceFromTool } from "@/lib/currencyRates";
import { buildToolOffersFor } from "@/lib/toolSchema";
import { toolSeoTitle, toolSeoDescription } from "@/lib/toolSeo";
const tools=JSON.parse(readFileSync("src/data/tools_v4.json","utf8"));
const vector=tools.find((t:any)=>t.slug==="vectorworks");
const astute=tools.find((t:any)=>t.slug==="astute-graphics");
describe("Vectorworks and Astute verified prices",()=>{
 it.each(["pricing_v5","pricing_v5En"])("Vectorworks keeps actual US Fundamentals annual and monthly rates in %s", field=>{
   expect(vector[field].compare_plan_name).toBe("Fundamentals");
   expect(vector[field].plans.map((p:any)=>[p.nativeAmount,p.nativeCurrency,p.billingPeriod,p.observedMarket,p.isComparePlan])).toEqual([[1080,"USD","annual","US",true],[120,"USD","monthly","US",false]]);
   expect(nativePriceFromTool(vector,"EUR")).toMatchObject({currency:"USD",amount:90});
   expect(buildToolOffersFor(vector,90,vector.websiteUrl,"EUR")).toMatchObject({"@type":"Offer",price:"90",priceCurrency:"USD"});
 });
 it.each(["pricing_v5","pricing_v5En"])("Astute separates four free plugins from annual bundle, %s",field=>{
   expect(astute[field].plans.map((p:any)=>[p.nativeAmount,p.nativeCurrency,p.priceStatus,p.isComparePlan])).toEqual([[0,"EUR","free",false],[179,"EUR","paid",true]]);
   expect(astute[field].plans[1]).toMatchObject({billingPeriod:"annual",billingCommitment:"annual_prepaid",taxInclusion:"ht"});
   expect(nativePriceFromTool(astute,"USD")?.amount).toBeCloseTo(179/12);
   expect(nativePriceFromTool(astute,"USD")?.currency).toBe("EUR");
   expect(astute.alternatives).toContain("affinity-designer");
   expect(astute.alternatives).not.toContain("affinity-photo");
 });
 it.each(["fr","en"] as const)("snippets describe distinct price choices in %s",lang=>{
   expect(toolSeoTitle(vector,"prix",lang,2026)).toMatch(/mensuel|monthly/i);
   expect(toolSeoDescription(vector,"prix",lang,2026)).toMatch(/Fundamentals/);
   expect(toolSeoDescription(astute,"prix",lang,2026)).toMatch(/179/);
   expect(lang==="fr"?astute.longDescription:astute.longDescriptionEn).toContain("MirrorMe");
 });
});
