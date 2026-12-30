import { describe, expect, it } from 'vitest';
import catalogue from '@/data/tools_v4.json';
import { activeCampaignKlaviyoGuides } from '@/data/comparisonDecisionGuides';
import { nativePriceFromTool } from '@/lib/currencyRates';
import { hasConfirmedFreeTier, isPriceUndisclosed } from '@/lib/pricing';
const pick = (slug: string) => catalogue.find(t => t.slug === slug)! as any;

describe('affiliate factual qualification: contact, client and subscriber budgets', () => {
  it('distinguishes ActiveCampaign trial from a permanent free offer and states both billing cycles', () => {
    const t = pick('activecampaign');
    expect(hasConfirmedFreeTier(t)).toBe(false);
    expect(t.pricingEn.free).toContain('one user');
    expect(t.pricingEn.free).not.toContain('100 contacts');
    expect(nativePriceFromTool(t, 'EUR')).toEqual({ amount: 15, currency: 'USD' });
    expect(t.pricingEn.paid).toMatch(/\$15.*\$19/);
    expect(t.pricing_v5En.plans.find((p: any) => p.planKey === 'enterprise')).toMatchObject({ nativeAmount: 145, nativeCurrency: 'USD', billingCommitment: 'annual_prepaid' });
  });
  it('quotes Klaviyo free and paid plans at their actual profile and email volume', () => {
    const t = pick('klaviyo');
    expect(nativePriceFromTool(t, 'USD')).toEqual({ amount: 20, currency: 'USD' });
    expect(hasConfirmedFreeTier(t)).toBe(true);
    for (const k of ['pricing_v5', 'pricing_v5En']) {
      expect(t[k].plans.find((p: any) => p.planKey === 'email')).toMatchObject({ nativeAmount: 20, nativeCurrency: 'USD', billingPeriod: 'monthly', isComparePlan: true });
      expect(t[k].plans.find((p: any) => p.planKey === 'marketing')).toMatchObject({ nativeAmount: 25 });
    }
    expect(t.pricingEn.free).toContain('500 emails');
    expect(t.verdictEn.threshold).toContain('5,000 emails');
    expect(t.consEn.join(' ')).toContain('next billing cycle');
    expect(t.verdictEn.billingTraps.map((p: any) => p.text).join(' ')).toContain('Free');
  });
  it('uses the general Core reference without concealing the conditional Solo offer or payment geography', () => {
    const t = pick('ignition');
    expect(isPriceUndisclosed(t)).toBe(false);
    expect(hasConfirmedFreeTier(t)).toBe(false);
    expect(nativePriceFromTool(t, 'USD')).toEqual({ amount: 109, currency: 'USD' });
    for (const k of ['pricing_v5', 'pricing_v5En']) {
      expect(t[k].plans.find((p: any) => p.planKey === 'solo')).toMatchObject({ nativeAmount: 39, isComparePlan: false, billingCommitment: 'annual_prepaid' });
      expect(t[k].plans.find((p: any) => p.planKey === 'core')).toMatchObject({ nativeAmount: 109, isComparePlan: true });
    }
    expect(t.verdictEn.billingTraps.map((p: any) => p.text).join(' ')).toContain('France');
    expect(t.pricingEn.paid).toContain('$49');
  });
  it('keeps Kit free, annual charges and commerce fees distinct without an unverified promotion', () => {
    const t = pick('kit');
    expect(hasConfirmedFreeTier(t)).toBe(true);
    expect(nativePriceFromTool(t, 'USD')).toBeNull();
    expect(t.pricingEn.paid).toContain('$39');
    expect(t.pricingEn.paid).not.toContain('$593');
    expect(t.verdictEn.billingTraps.map((p: any) => p.text).join(' ')).toContain('3.5%');
    expect(t.longDescription).toContain('0,25 €');
  });
  it('qualifies the compared price volumes and annual commitment in both languages', () => {
    for (const lang of ['fr','en'] as const) {
      const prices = activeCampaignKlaviyoGuides[lang].prices[0];
      expect(prices.a).toMatch(/15\s*\$|\$15/);
      expect(prices.a).toMatch(/19\s*\$|\$19/);
      expect(prices.b).toMatch(/20\s*\$|\$20/);
      expect(prices.note).toMatch(/500/);
    }
  });
});
