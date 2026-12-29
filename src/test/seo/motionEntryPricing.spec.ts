import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { toolPriceFacts, toolSeoDescription } from "../../lib/toolSeo";
import { toolSoftwareApplicationSchema } from "../../lib/toolSchema";
const records = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8"));
const flow = records.find((r: {slug:string}) => r.slug === "aescripts-flow");
const composer = records.find((r: {slug:string}) => r.slug === "ae-animation-composer");
describe("motion plugin intent and pricing", () => {
  it("distinguishes Flow's trial from a permanent free tier", () => {
    expect(toolPriceFacts(flow)).toMatchObject({ price:35, oneTime:true, free:false });
    expect(flow.alternatives).toContain(composer.slug);
    for (const lang of ["fr","en"]) {
      expect(toolSoftwareApplicationSchema({tool:flow,lang,canonicalUrl:`https://tooltrim.com/${lang}/tool/aescripts-flow`}).offers).toMatchObject({price:"35",priceCurrency:"USD"});
    }
  });
  it("keeps Composer's free personal library separate from supplied assets and annual commitment", () => {
    expect(composer.lifecycle.status).toBe("active");
    expect(composer.alternatives).toContain(flow.slug);
    expect(composer.longDescriptionEn).toContain("Premiere Composer was renamed Animation Composer");
    expect(composer.longDescriptionEn).toContain("500 items");
    expect(toolPriceFacts(composer)).toMatchObject({ price:16.5, oneTime:false, free:true });
    for (const lang of ["fr","en"]) {
      expect(toolSeoDescription(composer,"prix",lang,2026)).toContain("198");
      expect(toolSoftwareApplicationSchema({tool:composer,lang,canonicalUrl:`https://tooltrim.com/${lang}/tool/ae-animation-composer`}).offers).toMatchObject({lowPrice:"0",highPrice:"16.5",priceCurrency:"USD"});
    }
  });
});
