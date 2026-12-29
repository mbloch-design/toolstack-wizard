// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ToolPricingSection from '@/components/tool/ToolPricingSection';
import ToolBillingTrapsBlock from '@/components/tool/ToolBillingTrapsBlock';
import { mapToolFromJson } from '@/lib/toolFromJson';
import { hasConfirmedFreeTier } from '@/lib/pricing';
import { toolPriceFacts, toolSeoTitle } from '@/lib/toolSeo';
import { toolSoftwareApplicationSchema } from '@/lib/toolSchema';
import { websiteComparisonGuides } from '@/data/websiteComparisonGuides';
import { comparisonOffers } from '@/data/affiliateComparisonGuides';
import { computeToolTrimScoreV2 } from '@/lib/toolTrimScore';
import { MemoryRouter } from 'react-router-dom';
import { LangContext } from '@/hooks/useLang';
import ComparisonDecisionPage from '@/components/compare/ComparisonDecisionPage';
import type { CompareEditorialContent } from '@/pages/ComparePage';
vi.mock('@/hooks/useSupabaseData',()=>({useToolSummaries:()=>({tools:[]})}));
vi.mock('@/hooks/useAgentAssistant',()=>({useAgentAssistant:()=>[null]}));
vi.mock('@/components/stack/StackCompareDecision',()=>({default:()=>null}));
const content={framing:'Comparatif',framingEn:'Comparison',limitsA:[],limitsAEn:[],limitsB:[],limitsBEn:[],avoidAIfList:[],avoidBIfList:[],decisiveCriteria:[],tableRows:[],profiles:[],alternatives:[],faq:[],tooltrimRisks:[],finalRecommendation:'',finalRecommendationEn:'',quickVerdictA:'A',quickVerdictAEn:'A',quickVerdictB:'B',quickVerdictBEn:'B',tippingPoint:{title:'',titleEn:'',description:'',descriptionEn:''}} as unknown as CompareEditorialContent;
const catalog = JSON.parse(readFileSync('src/data/tools_v4.json','utf8'));
const hubstaff = JSON.parse(readFileSync('src/data/submitted-tools/hubstaff.json','utf8'));
const bySlug = Object.fromEntries([...catalog,hubstaff].map((x:any)=>[x.slug,x]));
const baseline = {beefree:{price:30,score:4,href:'https://partners.beefree.io/6vs5w5zechoq'}, unbounce:{price:74,score:3.4,href:'https://unbounce.partnerlinks.io/qkwrva723hqq'}, leadpages:{price:99,score:3.6,href:'https://try.leadpages.com/dzadrshoyk4d'},hubstaff:{price:7,score:3.2,href:''}};
describe('future affiliation editorial dossier (native prices and existing links)',()=>{
 for(const slug of Object.keys(baseline) as (keyof typeof baseline)[]) for(const lang of ['fr','en'] as const) it(`${slug}, ${lang}: official native price, plan and non-sponsored or existing link`,()=>{
  const raw=bySlug[slug]; const tool=mapToolFromJson(raw); const currency=lang==='fr'?'EUR':'USD';const t=(fr:string,en:string)=>lang==='fr'?fr:en;
  const facts=toolPriceFacts(tool,currency);expect(facts.hasPrice).toBe(true);expect(facts.price).toBe(baseline[slug].price);expect(hasConfirmedFreeTier(tool)).toBe(slug==='beefree');expect(tool.affiliateLink).toBe(baseline[slug].href);
  expect(computeToolTrimScoreV2(raw.toolTrimRating)?.score).toBe(baseline[slug].score);
  const schema=toolSoftwareApplicationSchema({tool:raw,lang,canonicalUrl:`https://tooltrim.com/${lang}/tool/${slug}`});expect(schema.offers).toMatchObject(slug==='beefree' ? {lowPrice:'0',highPrice:'30',priceCurrency:'USD'} : {price:String(baseline[slug].price),priceCurrency:'USD'});
  const html=renderToStaticMarkup(<><ToolPricingSection tool={tool} displayPrice={facts.price} lang={lang} t={t} controlledCurrency={currency}/><ToolBillingTrapsBlock tool={tool} lang={lang} t={t}/></>);
  if(slug==='hubstaff'){expect(html).toMatch(/119[.,]76/);expect(html).toMatch(/sièges minimum|seat minimum|two-seat minimum/i);expect(html).not.toMatch(/affiliate link|lien affilié/i);expect(tool.websiteUrl).toBe('https://hubstaff.com/');}
  if(slug==='beefree'){expect(tool.name).toMatch(/RGE Studio/);expect(html).toContain('reallygoodemails.com/pricing');expect(html).toMatch(/10 designs|10 stored designs/);expect(html).toMatch(/6 exports|six exports/);}
  if(slug==='unbounce'){expect(html).toMatch(/20[ ,.]+001/);expect(html).toMatch(/179/);expect(html).toMatch(/80/);expect(html).toMatch(/Facturé à l’année|Billed annually/);expect(html).toMatch(/99 ?\$|\$99/);}
  if(slug==='leadpages'){expect(html).toMatch(/Pro/);expect(html).toMatch(/Business/);expect(html).toMatch(/heatmap on one page|carte de chaleur sur une page/);expect(html).not.toMatch(/115 ?€|€115|€229|229 ?€/);}
  expect(toolSeoTitle(tool,'prix',lang,2026)).not.toMatch(/\{price\}/);
 });
 for(const lang of ['fr','en'] as const) it(`real comparison SSR ${lang}: same monthly USD testing tiers and no new offer links`,()=>{
 const t=(fr:string,en:string)=>lang==='fr'?fr:en;
 const html=renderToStaticMarkup(<MemoryRouter><LangContext.Provider value={{lang,prefix:`/${lang}`,t}}><ComparisonDecisionPage toolA={mapToolFromJson(bySlug.unbounce)} toolB={mapToolFromJson(bySlug.leadpages)} content={content} slugPair='unbounce-vs-leadpages'/></LangContext.Provider></MemoryRouter>);
 expect(html).toMatch(/Comparer Unbounce Experiment|Evaluate Unbounce Experiment/);expect(html).toMatch(/Comparer Leadpages Grow|Evaluate Leadpages Grow/);
 expect(html).toMatch(/Experiment · (149 \$|\$149)/);expect(html).toMatch(/Grow · (99 \$|\$99)/);expect(html).toContain('https://leadpages.com/pricing');expect(html).toContain('https://unbounce.com/compare-plan-features/');expect(html).not.toMatch(/€115|115 ?€|cp-guide-outbound|unbounce\.partnerlinks\.io|try\.leadpages\.com/);
 });
 it('compares equivalent testing plans without adding affiliate destinations',()=>{
  const pair='unbounce-vs-leadpages'; expect(comparisonOffers[pair]).toBeUndefined();
  for(const lang of ['fr','en'] as const){const guide=websiteComparisonGuides[pair][lang];expect(guide.checkedAt).toBe('2026-12-29');expect(guide.prices[1].a).toContain('149');expect(guide.prices[1].b).toContain('99');expect(guide.sources).toHaveLength(6);expect(guide.faq[1].answer).toMatch(/80/);}
 });
});
