import { ArrowRight } from '@/lib/icons';
import { affiliateDisclosureText, estLienRemunere, relExterne, safeExternalUrl, safeUntrackedSource } from '@/lib/externalLink';
import { resolveAwinPlacement } from '@/lib/awinPlacement';
import { trackToolOutboundClick } from '@/lib/affiliateOutbound';

type Offer = { name: string; url: string; affiliated: boolean; slug?: string; label?: string; primary?: boolean };
type Source = { label: string; url: string };
type ToolIdentity = { slug?: string; id: string; name: string };
const normalizedName = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Offers are optional, editorial sources are not commercial destinations.
 * These are existing curated links only; no new programme is inferred. */
export function ComparisonOfferLinks({offers,tools,lang,slugPair,title}: {
  offers: readonly Offer[]; tools: readonly ToolIdentity[]; lang: string; slugPair: string; title: string;
}) {
  const t = (fr:string,en:string) => lang === 'fr' ? fr : en;
  const links = offers.flatMap(offer => {
    const original = safeExternalUrl(offer.url);
    if (!original) return [];
    const tool = tools.find(t => normalizedName(t.name) === normalizedName(offer.name));
    const toolSlug = offer.slug || tool?.slug || tool?.id;
    const isAffiliate = offer.affiliated || estLienRemunere(original);
    const href = (isAffiliate ? resolveAwinPlacement({
      slug: toolSlug, lang, context: 'compare', fallback: original, comparisonPair: slugPair,
    }) : original) || original;
    return [{...offer,href,isAffiliate,toolSlug}];
  });
  if (!links.length) return null;
  return <aside className="cp-guide-outbound" aria-label={t('Accéder aux offres','Explore the plans')}>
    <h2>{title}</h2>
    <div className="cp-guide-outbound-grid">{links.map(offer => <div className="cp-guide-outbound-item" key={`${offer.name}-${offer.href}`}>
      <a className={`cp-guide-outbound-button${offer.primary === false ? '' : ' cp-guide-outbound-button--primary'}`} href={offer.href} target="_blank" rel={relExterne(offer.isAffiliate ? 'affilie' : 'source')}
         onClick={() => trackToolOutboundClick({href:offer.href,toolSlug:offer.toolSlug,lang,location:'comparison_offer',label:'visit_tool',isAffiliate:offer.isAffiliate,comparisonPair:slugPair})}>
        {offer.label || t(`Découvrir ${offer.name}`,`Explore ${offer.name}`)}<ArrowRight aria-hidden="true" />
      </a>
      {offer.isAffiliate && <small className="td-stack-note">{affiliateDisclosureText(lang, offer.toolSlug)}</small>}
    </div>)}</div>
  </aside>;
}

/** A citation points to its own independently documented URL, never to the
 * offer at the same ordinal index. If a citation is itself a tracked link,
 * keep the label but do not represent it as an untracked source. */
export function ComparisonSourceLinks({sources,offers=[]}: {sources: readonly Source[]; offers?: readonly Offer[]}) {
  const paidUrls = new Set(offers.filter(o=>o.affiliated || estLienRemunere(o.url)).map(o=>safeExternalUrl(o.url)));
  return <ol className="cp-guide-sources">{sources.map((source,index) => {
    const href = safeUntrackedSource(source.url);
    return <li key={`${source.label}-${index}`}>{href && !paidUrls.has(href)
      ? <a href={href} target="_blank" rel={relExterne('source')}>{source.label}<ArrowRight aria-hidden="true" /></a>
      : <span>{source.label}</span>}</li>;
  })}</ol>;
}
