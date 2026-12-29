import { trackEvent } from './analytics';
import { affiliateNetworkFromUrl, safeExternalUrl } from './externalLink';

/** One deliberate interaction. Never send the destination URL/path/query or
 * tracking identifier. Enhanced Measurement's independent `click` event is
 * not a second custom event and must not be added to this KPI. */
export function trackToolOutboundClick(input: {
  href: string; toolSlug?: string; lang: string;
  location: string; label: string; isAffiliate: boolean; comparisonPair?: string;
}): void {
  const safe = safeExternalUrl(input.href);
  if (!safe) return;
  const destination = new URL(safe);
  const safeSlug = (value?: string) => value && /^[a-z0-9][a-z0-9-]{0,150}$/i.test(value) ? value : undefined;
  // tool_name is deliberately not transmitted; slug is a public catalogue ID.
  const toolSlug = safeSlug(input.toolSlug);
  const comparisonPair = safeSlug(input.comparisonPair);
  trackEvent('outbound_tool_click', {
    ...(toolSlug ? {tool_slug:toolSlug} : {}),
    ...(comparisonPair ? {comparison_pair:comparisonPair} : {}),
    cta_location: input.location,
    cta_label: input.label,
    destination_domain: destination.hostname.replace(/^www\./i,''),
    language: input.lang === 'fr' ? 'fr' : 'en',
    is_affiliate: input.isAffiliate,
    ...(input.isAffiliate ? {affiliate_network:affiliateNetworkFromUrl(safe, input.isAffiliate)} : {}),
  });
}
