// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { Tool } from '@/data/types';
import { comparisonOffers } from '@/data/affiliateComparisonGuides';
vi.mock('@/routes/detailPages', () => import('@/routes/detailPages.server'));
const catalog = JSON.parse(readFileSync('src/data/tools_v4.json','utf8')) as Tool[];
const pick = (slug: string) => catalog.find(t => t.slug === slug)!;
const visible = (s: string) => s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&#x27;/g,"'").replace(/\s+/g,' ');

it('compares the two genuine free plans in both locales without a trial-only implication or changes to affiliate offers', async () => {
  const {renderComparePage} = await import('@/entry-server');
  const get=pick('getresponse'), brevo=pick('brevo');
  for(const lang of ['fr','en']) {
    const html=await renderComparePage(`/${lang}/comparatif/getresponse-vs-brevo`,get,brevo);
    const text=visible(html);
    expect(text).toMatch(lang==='fr'?/Gratuit permanent[^.]+500 contacts[^.]+2 500 newsletters\/mois/:/Permanent free plan[^.]+500 contacts[^.]+2,500 newsletters\/month/);
    expect(text).toMatch(lang==='fr'?/300 emails\/jour[^.]+100 000 contacts/:/300 emails\/day[^.]+100,000 contacts/);
    expect(text).toMatch(lang==='fr'?/accès premium pendant 14 jours sans carte bancaire/:/premium access for 14 days without a credit card/);
    expect(text).not.toContain(lang==='fr'?'Un essai temporaire et une offre gratuite ne sont pas équivalents.':'A temporary trial and an ongoing free plan are not equivalent.');
    expect(text).toContain(lang==='fr'?'19 $US/mois pour 1 000 contacts':'$19/month for 1,000 contacts');
    expect(text).toContain(lang==='fr'?'Starter dès 7 €/mois':'Starter from $9/month; Standard from $18/month');
    expect(html).toContain(lang==='fr'?'https://help.brevo.com/hc/fr/articles/208589409':'https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans');
    for (const offer of comparisonOffers['getresponse-vs-brevo']) {
      expect(html.includes(`href="${offer.url}" target="_blank" rel="sponsored noopener noreferrer"`)).toBe(true);
    }
  }
},45000);

it.each(['getresponse','brevo','shade','clickup','leadpages','unbounce','faceready','engagebay','pdf-agile'])('preserves actual affiliate offer and neutral source in the %s FR/EN pricing and review routes', async slug => {
  const {renderToolPage}=await import('@/entry-server');
  const tool=pick(slug);
  for(const lang of ['fr','en']) {
    for(const segment of ['',lang==='fr'?'/prix':'/pricing']) {
      const page=await renderToolPage(`/${lang}/tool/${slug}${segment}`,tool,lang);
      expect(page.html.match(/<h1\b/g)).toHaveLength(1);
      // Some existing Awin records have placement overrides. This is a conservative
      // presence/qualification check, not a requirement for their exact old fallback.
      if(slug!=='pdf-agile') expect(page.html.includes(tool.affiliateLink!.replace(/&/g,'&amp;'))).toBe(true);
      expect(page.html).toContain('rel="sponsored noopener noreferrer"');
      expect(/Lien affilié|ToolTrim est affilié|Affiliate link|ToolTrim is a [^<]+ affiliate/.test(page.html)).toBe(true);
    }
  }
},60000);

it('FaceReady explains the existing price covers up to two computers and qualifies trial and refund before an annual commitment in FR/EN', async () => {
  const {renderToolPage}=await import('@/entry-server');
  const tool=pick('faceready');
  for(const lang of ['fr','en']){
    const page=await renderToolPage(`/${lang}/tool/faceready/${lang==='fr'?'prix':'pricing'}`,tool,lang);
    const text=visible(page.html);
    expect(text).toContain(lang==='fr'?'jusqu’à deux ordinateurs':'up to two compatible computers');
    expect(text).toContain(lang==='fr'?'lié à l’ordinateur':'tied to the computer');
    expect(text).toContain(lang==='fr'?'L’éditeur annonce ne pas rembourser':'The vendor says it does not offer refunds');
    expect(page.html.includes(tool.affiliateLink!)).toBe(true);
    expect(tool.pricing_v5!.plans!.map(p=>p.nativeAmount)).toEqual([19.99,119.88]);
  }
},45000);
