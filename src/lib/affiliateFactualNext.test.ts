import { describe, expect, it } from 'vitest';
import catalogue from '@/data/tools_v4.json';
import { affiliateDisclosureText, relExterne } from '@/lib/externalLink';
import { nativePriceFromTool } from '@/lib/currencyRates';

const pick=(slug:string)=>catalogue.find(t=>t.slug===slug)! as any;
describe('affiliate factual pricing next lot',()=>{
 it('Aircall reflects current local annual per-license pricing and minimum actual team bill',()=>{
  const t=pick('aircall');
  expect(nativePriceFromTool(t,'EUR')).toEqual({amount:30,currency:'EUR'});
  expect(nativePriceFromTool(t,'USD')).toEqual({amount:30,currency:'USD'});
  for(const [key,currency] of [['pricing_v5','EUR'],['pricing_v5En','USD']] as const){
   expect(t[key].plans[0]).toMatchObject({nativeAmount:30,nativeCurrency:currency,billingCommitment:'annual_prepaid'});
   expect(t[key].plans[1]).toMatchObject({nativeAmount:50,nativeCurrency:currency,billingCommitment:'annual_prepaid'});
   expect(t[key].minSeats).toBe(3);
  }
  expect(t.verdict.threshold).toContain('90 €');
  expect(t.verdictEn.threshold).toContain('$90');
  expect(t.longDescription).toContain('Starter AI');
  expect(t.longDescriptionEn).toContain('Starter AI');
  expect(t.seo.prixMetaDescriptionEn).not.toContain('no single-user plan');
  expect(JSON.stringify(t)).not.toMatch(/22[,.]50|37[,.]50|67[,.]50/);
 });
 it('Dext distinguishes France Facturation from paid Business and reports annual total + included quota',()=>{
  const t=pick('dext');
  expect(nativePriceFromTool(t,'EUR')).toEqual({amount:25,currency:'EUR'});
  expect(nativePriceFromTool(t,'USD')?.amount).toBeCloseTo(302.5/12,2);
  expect(t.pricing_v5.official_source_url).toBe('https://dext.com/fr/tarifs/entreprise-tpe-pme');
  expect(t.pricing_v5.plans.find((p:any)=>p.isComparePlan)).toMatchObject({nativeAmount:300,nativeCurrency:'EUR',billingPeriod:'annual',taxInclusion:'ht',priceStatus:'paid'});
  expect(t.pricing_v5En.plans.find((p:any)=>p.isComparePlan)).toMatchObject({nativeAmount:302.5,nativeCurrency:'USD',billingPeriod:'annual',taxInclusion:'ht',priceStatus:'paid'});
  expect(t.pricing.free).toContain('Facturation');
  expect(t.pricing.free).toContain('5 factures électroniques');
  expect(t.pricing_v5.minSeats).not.toBe(5);
  expect(t.longDescriptionEn).toContain('250 documents');
  expect(t.longDescriptionEn).toContain('included');
  expect(t.pricingEn.paid).toContain('$302.50/year');
 });
 it('names KrispCall without altering other disclosures or referrer privacy',()=>{
  expect(affiliateDisclosureText('en','krispcall')).toContain('ToolTrim is a KrispCall affiliate');
  expect(affiliateDisclosureText('fr','krispcall')).toContain('ToolTrim est affilié à KrispCall');
  expect(affiliateDisclosureText('en','b12')).toContain('ToolTrim is a B12 affiliate');
  expect(affiliateDisclosureText('en','pdf-agile')).toContain('ToolTrim may receive a commission');
  expect(relExterne('affilie')).toBe('sponsored noopener noreferrer');
 });
});
