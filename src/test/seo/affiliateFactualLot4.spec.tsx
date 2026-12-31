// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { Tool } from '@/data/types';
import { toolPriceFacts } from '@/lib/toolSeo';
import { toolSoftwareApplicationSchema } from '@/lib/toolSchema';
vi.mock('@/routes/detailPages', () => import('@/routes/detailPages.server'));
const catalog = JSON.parse(readFileSync('src/data/tools_v4.json','utf8')) as Tool[];
const pick = (slug: string) => catalog.find(t => t.slug === slug)!;
const text = (html: string) => html.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&#x27;/g,"'").replace(/\s+/g,' ');
const cases = [
  {slug:'activecampaign', amount:15, free:false, fr:/100 envois au total/, en:/100 sends total/, extraFr:/19\s*\$\s*(US)?/, extraEn:/\$19/},
  {slug:'klaviyo', amount:20, free:true, fr:/5\s*000 (emails|envois)/, en:/5,000 (emails|sends)/, extraFr:/20\s*\$\s*(US)?/, extraEn:/\$20/},
  {slug:'ignition', amount:109, free:false, fr:/France/, en:/France/, extraFr:/109\s*\$\s*(US)?/, extraEn:/\$109/},
  {slug:'kit', amount:0, free:true, fr:/3,5\s*%/, en:/3\.5%/, extraFr:/0,25\s*€/, extraEn:/\$0\.30/},
];
describe('affiliate lot 4 actual SSR pages', () => {
  it.each(cases)('renders verified tariff and qualification in $slug FR/EN', async c => {
    const {renderToolPage} = await import('@/entry-server');
    const tool=pick(c.slug);
    for (const lang of ['fr','en']) {
      const route=`/${lang}/tool/${c.slug}/${lang==='fr'?'prix':'pricing'}`;
      const page=await renderToolPage(route,tool,lang);
      const visible=text(page.html);
      expect(visible).toMatch(lang==='fr'?c.fr:c.en);
      expect(visible).toMatch(lang==='fr'?c.extraFr:c.extraEn);
      expect(page.html.match(/<h1\b/g)).toHaveLength(1);
      const facts=toolPriceFacts(tool); expect(facts.free).toBe(c.free);
      const schema=toolSoftwareApplicationSchema({tool,lang,canonicalUrl:`https://tooltrim.com${route}`});
      if(c.amount===0) expect(schema.offers).toMatchObject({price:'0'});
      else expect(schema.offers).toMatchObject(c.free?{highPrice:String(c.amount),lowPrice:'0',priceCurrency:'USD'}:{price:String(c.amount),priceCurrency:'USD'});
      if(c.slug==='klaviyo') expect(visible).not.toMatch(/\$60\/month|60\s*\$US\/mois/);
      if(c.slug==='kit') expect(visible).not.toContain('$593');
      if(c.slug==='ignition') expect(visible).not.toContain('Price not public, custom quote');
      if (c.slug==='activecampaign' || c.slug==='kit' || c.slug==='ignition') {
        expect(page.html).toContain(tool.affiliateLink!);
        expect(page.html).toContain('rel="sponsored noopener noreferrer"');
      }
    }
  },45000);
  it('renders matched ActiveCampaign and Klaviyo terms without changing existing offer hrefs', async () => {
    const {renderComparePage} = await import('@/entry-server');
    for (const lang of ['fr','en']) {
      const html=await renderComparePage(`/${lang}/comparatif/activecampaign-vs-klaviyo`,pick('activecampaign'),pick('klaviyo'));
      const visible=text(html);
      expect(visible).toMatch(lang==='fr'?/19\s*\$US/:/\$19/);
      expect(visible).toMatch(lang==='fr'?/20\s*\$US/:/\$20/);
      expect(visible).toMatch(lang==='fr'?/500 profils/:/500 profiles/);
      expect(html).toContain(pick('activecampaign').affiliateLink!);
      expect(html).toContain('href="https://www.klaviyo.com/pricing/"');
      expect(html).toContain('rel="sponsored noopener noreferrer"');
    }
  },45000);
});
