import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { comparisonOffers } from '@/data/affiliateComparisonGuides';
import tools from '@/data/tools_v4.json';
import { ComparisonOfferLinks } from './ComparisonOutboundLinks';

afterEach(cleanup);
describe('Mailchimp comparison affiliate coverage', () => {
  it.each(['getresponse', 'brevo'])('uses only existing %s programme link and an untracked Mailchimp URL', slug => {
    const pair = `mailchimp-vs-${slug}`;
    const partner = tools.find(t => t.slug === slug)!;
    const mailchimp = tools.find(t => t.slug === 'mailchimp')!;
    expect(comparisonOffers[pair]).toHaveLength(2);
    expect(comparisonOffers[pair]).toContainEqual({ name: partner.name, url: partner.affiliateLink, affiliated: true });
    expect(comparisonOffers[pair]).toContainEqual({ name: 'Mailchimp', url: 'https://mailchimp.com/', affiliated: false });
    for (const lang of ['fr','en']) {
      render(<ComparisonOfferLinks offers={comparisonOffers[pair]} tools={[mailchimp,partner]} lang={lang} slugPair={pair} title="Offers"/>);
      const prefix = lang === 'fr' ? 'Découvrir' : 'Explore';
      const affiliate = screen.getByRole('link',{name:`${prefix} ${partner.name}`});
      const neutral = screen.getByRole('link',{name:`${prefix} Mailchimp`});
      expect(affiliate).toHaveAttribute('href',partner.affiliateLink!);
      expect(affiliate.getAttribute('rel')).toContain('sponsored');
      expect(neutral.getAttribute('rel')).not.toContain('sponsored');
      // GetResponse requires a named programme disclosure; Brevo remains the
      // generic affiliate notice. Assert the exact wording in both locales,
      // including the commission and editorial independence clauses.
      const disclosure = slug === 'getresponse'
        ? lang === 'fr'
          ? 'ToolTrim est affilié à GetResponse et peut percevoir une commission si vous achetez via ce lien. La note éditoriale reste indépendante.'
          : 'ToolTrim is a GetResponse affiliate and may earn a commission if you purchase through this link. The editorial rating remains independent.'
        : lang === 'fr'
          ? 'Lien affilié : ToolTrim peut percevoir une commission si vous achetez via ce lien. La note éditoriale reste indépendante.'
          : 'Affiliate link: ToolTrim may receive a commission if you purchase through this link. The editorial rating remains independent.';
      expect(screen.getByText(disclosure, { exact: true })).toBeVisible();
      cleanup();
    }
  });
});
