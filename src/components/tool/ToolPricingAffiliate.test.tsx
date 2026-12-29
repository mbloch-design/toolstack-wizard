import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ToolPricingSection from './ToolPricingSection';
import type { Tool } from '@/data/types';

afterEach(cleanup);
const main = 'https://try.uniqode.com/fixture-main';
const pricing = 'https://try.uniqode.com/fixture-price';
const official = 'https://www.uniqode.com/pricing';
const fixture = (override?: string, source = official, affiliate = main) => ({
  id: 'uniqode', slug: 'uniqode', name: 'Uniqode',
  websiteUrl: 'https://www.uniqode.com/', affiliateLink: affiliate,
  pricing: { paid: 'Essential: $9/month, billed annually.' },
  pricing_v5: { compare_price_monthly_eur: null,
    official_source_url: source, affiliate_url: override },
}) as unknown as Tool;

it('separates the evidence URL from the dedicated sponsored CTA and click payload', () => {
  const onOfficialClick=vi.fn(), onAffiliateClick=vi.fn();
  render(<ToolPricingSection tool={fixture(pricing)} displayPrice={0} lang="en" t={(_, en) => en} onOfficialClick={onOfficialClick} onAffiliateClick={onAffiliateClick} />);
  const source=screen.getByRole('link', {name:'Official pricing'});
  const offer=screen.getByRole('link', {name:'Explore plans (affiliate link)'});
  expect(source).toHaveAttribute('href',official);
  expect(source.getAttribute('rel')).not.toContain('sponsored');
  expect(offer).toHaveAttribute('href',pricing);
  expect(offer.getAttribute('rel')).toContain('sponsored');
  expect(screen.getByText(/ToolTrim may receive a commission/)).toBeVisible();
  source.addEventListener('click',e=>e.preventDefault());offer.addEventListener('click',e=>e.preventDefault());
  fireEvent.click(source);fireEvent.click(offer);
  expect(onOfficialClick).toHaveBeenCalledExactlyOnceWith(official);
  expect(onAffiliateClick).toHaveBeenCalledExactlyOnceWith(pricing);
});
it.each([undefined,'javascript:alert(1)'])('keeps main affiliate fallback separate when override is %s', override => {
  render(<ToolPricingSection tool={fixture(override)} displayPrice={0} lang="en" t={(_, en) => en} />);
  expect(screen.getByRole('link',{name:'Official pricing'})).toHaveAttribute('href',official);
  expect(screen.getByRole('link',{name:'Explore plans (affiliate link)'})).toHaveAttribute('href',main);
});
it('does not present an affiliate redirect as evidence or duplicate an ordinary official URL', () => {
  const {rerender}=render(<ToolPricingSection tool={fixture(undefined, main)} displayPrice={0} lang="en" t={(_, en) => en} />);
  expect(screen.queryByRole('link',{name:'Official pricing'})).toBeNull();
  expect(screen.getByRole('link',{name:'Explore plans (affiliate link)'})).toHaveAttribute('href',main);
  rerender(<ToolPricingSection tool={fixture(undefined,official,'https://www.uniqode.com')} displayPrice={0} lang="fr" t={(fr) => fr} />);
  expect(screen.getByRole('link',{name:'Tarifs officiels'})).toHaveAttribute('href',official);
  expect(screen.queryByText(/commission/)).toBeNull();
});
