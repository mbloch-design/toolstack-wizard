import { readFileSync } from "node:fs";
import { describe,it,expect } from "vitest";
import { DEPRECATED_TOOL_SLUGS } from "@/lib/toolVisibility";
import { nativePriceFromTool } from "@/lib/currencyRates";
import { buildToolOffersFor } from "@/lib/toolSchema";
import { toolSeoTitle,toolSeoDescription } from "@/lib/toolSeo";
const tools=JSON.parse(readFileSync("src/data/tools_v4.json","utf8"));
const current=tools.find((t:any)=>t.slug==="magnific");
const alias=tools.find((t:any)=>t.slug==="magnific-ai");
describe("Magnific canonical transition",()=>{
 it("keeps historical alias hidden and redirecting, with updated internal references",()=>{
   expect(DEPRECATED_TOOL_SLUGS.has("magnific-ai")).toBe(true);
   const v=JSON.parse(readFileSync("vercel.json","utf8"));
   expect(v.redirects).toEqual(expect.arrayContaining([expect.objectContaining({source:"/:lang(fr|en)/tool/magnific-ai",destination:"/:lang/tool/magnific",permanent:true}),expect.objectContaining({source:"/:lang(fr|en)/tool/magnific-ai/:path*",destination:"/:lang/tool/magnific/:path*",permanent:true})]));
   expect(tools.filter((t:any)=>t.seo?.aiAngle?.aiTools?.includes("magnific-ai"))).toHaveLength(0);
   expect(readFileSync("src/data/stacks.ts","utf8")).not.toContain('"magnific-ai"');
   expect(alias.lifecycle).toEqual(current.lifecycle);
   expect(alias.lifecycle.note.en).toContain("existing subscribers");
 });
 it.each(["pricing_v5","pricing_v5En"])("has documented Free and separate actual monthly USD rates: %s", field=>{
   const plans=current[field].plans;
   expect(plans.map((p:any)=>[p.displayName,p.nativeAmount,p.priceStatus,p.isComparePlan])).toEqual([["Free",0,"free",false],["Premium",20,"paid",true],["Plus",45,"paid",false],["Pro",110,"paid",false]]);
   expect(plans.every((p:any)=>p.billingCommitment==="monthly")).toBe(true);
   expect(alias[field]).toEqual(current[field]);
   expect(nativePriceFromTool(current,"USD")).toMatchObject({currency:"USD",amount:20});
   expect(buildToolOffersFor(current,20,current.websiteUrl,"EUR")).toMatchObject({"@type":"AggregateOffer",lowPrice:"0",highPrice:"20",priceCurrency:"USD"});
 });
 it.each(["fr","en"] as const)("shows both products' distinction and pricing intent in %s",lang=>{
   expect(toolSeoTitle(current,"prix",lang,2026)).toContain("Magnific");
   expect(toolSeoDescription(current,"prix",lang,2026)).toMatch(/commercial/);
   expect(toolSeoDescription(current,"presentation",lang,2026)).toContain("magnific.ai");
   expect((lang==="fr"?current.longDescription:current.longDescriptionEn)).toMatch(/attribution/);
   expect((lang==="fr"?current.longDescription:current.longDescriptionEn)).toMatch(/abonnés existants|existing subscribers/);
 });
});
