import { describe, expect, it } from 'vitest';
import catalogue from '@/data/tools_v4.json';
import battle from '@/data/comparison-battles/clickup-vs-asana.json';
import { nativePriceFromTool } from '@/lib/currencyRates';
import { isPriceUndisclosed, resolveMonthlyPrice } from '@/lib/pricing';
const pick = (slug: string) => catalogue.find(t => t.slug === slug)! as any;
describe('affiliate qualification and current public plans', () => {
  it('quotes Tidio human and AI modes separately, with a shared AI/human quota', () => {
    const t = pick('tidio');
    expect(nativePriceFromTool(t, 'EUR')).toEqual({ amount: 29, currency: 'USD' });
    for (const k of ['pricing_v5', 'pricing_v5En']) {
      expect(t[k].plans.find((p: any) => p.planKey === 'starter-ai')).toMatchObject({ nativeAmount: 39, nativeCurrency: 'USD', billingPeriod: 'monthly' });
      expect(t[k].plans.find((p: any) => p.planKey === 'growth-ai')).toMatchObject({ nativeAmount: 75 });
      expect(t[k].plans.find((p: any) => p.planKey === 'growth-human')).toMatchObject({ nativeAmount: 49 });
    }
    expect(t.verdictEn.billingTraps.map((p: any) => p.text).join(' ')).toContain('shared quota');
    expect(t.longDescriptionEn).not.toContain('separate quotas');
  });
  it('keeps Trainual quote-based for real total, not a fictional $5 workspace', () => {
    const t = pick('trainual');
    expect(isPriceUndisclosed(t)).toBe(true);
    expect(nativePriceFromTool(t, 'USD')).toBeNull();
    expect(t.pricingEn.paid).toMatch(/\$3,000.*\$1,000/);
    expect(t.verdictEn.billingTraps[0].text).toContain('$4,000');
    expect(t.pricing_v5En.plans.filter((p: any) => p.priceStatus === 'paid')).toHaveLength(3);
  });
  it('uses current Core annual per-user price and counts all members on upgrade', () => {
    const t = pick('clickup');
    expect(nativePriceFromTool(t, 'USD')).toEqual({ amount: 9, currency: 'USD' });
    expect(resolveMonthlyPrice(t)).toBeCloseTo(9 / 1.1645);
    expect(t.pricing_v5En.compare_plan_name).toBe('Core');
    expect(t.pricing_v5En.plans.find((p: any) => p.planKey === 'business')).toMatchObject({ nativeAmount: 17, billingCommitment: 'annual_prepaid' });
    expect(t.verdictEn.billingTraps[0].text).toContain('$324');
    expect(battle.tools.toolA.paidPlans[0]).toMatchObject({ name: 'Core', priceYearlyMonthlyEquivalent: 9 });
    expect(battle.pricingComparison.entryLevel.toolA).not.toContain('Unlimited');
  });
  it('qualifies the employer, real contract count and distinction between demo and trial', () => {
    const t = pick('deel');
    expect(t.pricingEn.paid).toContain('$49');
    expect(t.longDescriptionEn).toContain('active contract');
    expect(t.verdictEn.billingTraps[0].text).toContain('$697');
    expect(t.pricing_v5En.plans.find((p: any) => p.planKey === 'contractor-of-record').priceStatus).toBe('quote');
  });
});
it('keeps Asana comparison side on its current USD annual equivalent and real two-seat floor', () => {
 const t=pick('asana');
 expect(nativePriceFromTool(t,'USD')).toEqual({amount:10.99,currency:'USD'});
 expect(t.pricing_v5.minSeats).toBe(2);
 expect(t.pricing_v5En.minSeats).toBe(2);
 expect(t.pricingEn.free).toContain('up to 2 users');
 expect(t.pricingEn.paid).toMatch(/\$10\.99.*\$13\.49/);
 expect(t.verdictEn.threshold).toContain('$21.98');
 expect(t.betterAlternative.reasonEn).toContain('$17/user/month');
});
