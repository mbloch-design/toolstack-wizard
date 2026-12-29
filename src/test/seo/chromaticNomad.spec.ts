import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { toolSeoTitle, toolSeoDescription } from '@/lib/toolSeo';
import { buildToolOffersFor, toolDisplayPrice } from '@/lib/toolSchema';
import { hasConfirmedFreeTier } from '@/lib/pricing';
import { buildToolFaqs } from '@/lib/toolFaq';
const tools = JSON.parse(readFileSync('src/data/tools_v4.json', 'utf8'));
const get = (slug: string) => tools.find((t: any) => t.slug === slug);
describe('Chromatic Displacement and Nomad Sculpt decision facts', () => {
  it.each(['fr','en'] as const)('Chromatic is an included height-map effect, not a separate purchase or unrelated alternative (%s)', lang => {
    const t = get('red-giant-chromatic-displacement');
    const text = lang === 'fr' ? t.longDescription : t.longDescriptionEn;
    expect(text).toMatch(/carte de hauteur|height map/);
    expect(text).toContain('Premiere Pro');
    expect(text).toContain('Autograph');
    expect(t.alternatives).toEqual([]);
    expect(buildToolOffersFor(t, null, t.websiteUrl, lang === 'fr' ? 'EUR' : 'USD')).toBeUndefined();
    expect(toolSeoTitle(t, 'presentation', lang, 2026)).toContain('After Effects');
    expect(toolSeoDescription(t, 'alternatives', lang, 2026)).not.toContain('Depth Generator');
  });
  it.each([['fr','EUR','22.99'],['en','USD','19.99']] as const)('Nomad has distinct mobile store pricing, desktop licence and no free paid-feature tier (%s)', (lang,currency,amount) => {
    const t = get('nomad-sculpt');
    const text = lang === 'fr' ? t.longDescription : t.longDescriptionEn;
    const pv5 = lang === 'fr' ? t.pricing_v5 : t.pricing_v5En;
    expect(text).toContain('Windows');
    expect(text).toContain('STL');
    expect(text).not.toMatch(/80 [àt]o? 90%|sandwich|imbattable|unbeatable/i);
    expect(pv5.plans.find((p: any) => p.isComparePlan)).toMatchObject({nativeAmount:Number(amount),nativeCurrency:currency,pricingUnit:'one_time',isFree:false});
    expect(pv5.plans.find((p: any) => p.planKey==='desktop')).toMatchObject({nativeAmount:35,nativeCurrency:'USD',pricingUnit:'one_time'});
    expect(hasConfirmedFreeTier(t)).toBe(false);
    expect(buildToolOffersFor(t,toolDisplayPrice(t,lang),t.websiteUrl,currency)).toMatchObject({ price:amount,priceCurrency:currency });
    expect(toolSeoDescription(t,'prix',lang,2026)).toContain('Android');
    expect(buildToolFaqs(t,lang,toolDisplayPrice(t,lang),pv5.verified_on,[])[1].a).toMatch(/achat unique|one-time purchase/);
  });
});
