// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { Tool } from '@/data/types';
import { toolPriceFacts } from '@/lib/toolSeo';
import { toolDisplayPrice, toolSoftwareApplicationSchema } from '@/lib/toolSchema';
vi.mock('@/routes/detailPages', () => import('@/routes/detailPages.server'));
const catalog = JSON.parse(readFileSync('src/data/tools_v4.json','utf8')) as Tool[];
const cases = [
 {slug:'clickup', amount:9, free:true, fr:/324\s*\$\/an/, en:/\$324\/year/, phraseFr:'Core',phraseEn:'Core'},
 {slug:'tidio', amount:29, free:true, fr:/75\s*\$\/mois/, en:/\$75\/month/,phraseFr:'Lyro',phraseEn:'Lyro'},
 {slug:'trainual', amount:0, free:false, fr:/4\s*000\s*\$/, en:/\$4,000/,phraseFr:'3 000',phraseEn:'3,000'},
 {slug:'asana', amount:10.99, free:true, fr:/109,90\s*\$\/mois/, en:/\$109\.90\/month/,phraseFr:'Starter',phraseEn:'Starter'},
 {slug:'deel', amount:49, free:false, fr:/697\s*\$\/mois/, en:/\$697\/month/,phraseFr:'contrat',phraseEn:'contract'},
];
describe('affiliate lot 3 SSR decision and disclosure', () => {
 it.each(cases)('renders verified buying details for $slug in both locales', async c => {
  const {renderToolPage}=await import('@/entry-server');
  const tool=catalog.find(t=>t.slug===c.slug)!;
  for(const lang of ['fr','en']){
   const path=`/${lang}/tool/${c.slug}/${lang==='fr'?'prix':'pricing'}`;
   const page=await renderToolPage(path,tool,lang);
   const visible=page.html.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&#x27;/g,"'").replace(/\s+/g,' ');
   expect(visible).toMatch(lang==='fr'?c.fr:c.en);
   expect(visible).toContain(lang==='fr'?c.phraseFr:c.phraseEn);
   expect(page.html).toContain(tool.affiliateLink!);
   if(c.slug!=='asana') expect(page.html).toMatch(/rel="sponsored noopener noreferrer"/);
   expect(page.html).toContain('/'+lang+'/tool/'+c.slug);
   const facts=toolPriceFacts(tool); expect(facts.free).toBe(c.free);
   const schema=toolSoftwareApplicationSchema({tool,lang,canonicalUrl:`https://tooltrim.com/${lang}/tool/${c.slug}`});
   if(c.amount===0){expect(schema.offers).toBeUndefined();expect(toolDisplayPrice(tool,lang)).toBe(0)}
   else expect(schema.offers).toMatchObject(c.free?{highPrice:String(c.amount),lowPrice:'0',priceCurrency:'USD'}:{price:String(c.amount),priceCurrency:'USD'});
  }
 },35000);
});
it('renders the ClickUp / Asana comparison with current Core offer in both locales', async () => {
 const {renderComparePage}=await import('@/entry-server');
 const clickup=catalog.find(t=>t.slug==='clickup')!;
 const asana=catalog.find(t=>t.slug==='asana')!;
 for(const lang of ['fr','en']){
  const html=await renderComparePage(`/${lang}/comparatif/clickup-vs-asana`,clickup,asana);
  expect(html).toContain('ClickUp');expect(html).toContain('Asana');
  // No direct partner placement is currently authorised on this comparison.
  // Preserve the internal detail/pricing path instead of creating a new offer.
  expect(html).toContain(`href="/${lang}/tool/clickup/${lang==='fr'?'prix':'pricing'}"`);
  expect(html).not.toContain(clickup.affiliateLink!);
  expect(html).not.toContain('Free puis Unlimited à 7 USD/user/mois annuel.');
  const visible=html.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&#x27;/g,"'").replace(/\s+/g,' ');
  expect(visible).toMatch(lang==='fr'?/10,99\s*\$\s*US|10,99\s*\$/:/\$10\.99/);
  expect(visible).toMatch(lang==='fr'?/9 USD\/utilisateur\/mois en annuel|9\s*\$\s*US|9\s*\$/:/\$9\/user\/month billed annually|\$9/);
 }
},35000);
