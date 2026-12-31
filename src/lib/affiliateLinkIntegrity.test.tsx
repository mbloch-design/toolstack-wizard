// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { trackToolOutboundClick } from './affiliateOutbound';
import { trackEvent } from './analytics';
vi.mock('./analytics',()=>({trackEvent:vi.fn()}));
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ToolPricingSection from '@/components/tool/ToolPricingSection';
import { mapToolFromJson } from '@/lib/toolFromJson';
import { affiliateNetworkFromUrl, estLienRemunere, isAffiliateDestination, relPourLienOutil, safeUntrackedSource } from './externalLink';
const rows=JSON.parse(readFileSync('src/data/tools_v4.json','utf8'));
const get=(slug:string)=>rows.find((r:{slug:string})=>r.slug===slug);
const hash=(value:string)=>createHash('sha256').update(value,'utf8').digest('hex');

it('classifies the confirmed Leadpages hosted referral only with paid evidence', () => {
  const row=get('leadpages');
  expect(hash(row.affiliateLink)).toBe('41bdf3fb45613d529852b5cd90e0e28d2adf0d5181190d170372be8ea9c266dc');
  const isAffiliate=isAffiliateDestination(row.affiliateLink,row.affiliateLink,row.websiteUrl);
  expect(isAffiliate).toBe(true);
  expect(affiliateNetworkFromUrl(row.affiliateLink, isAffiliate)).toBe('partnerstack');
  expect(relPourLienOutil(row.affiliateLink,row.affiliateLink,row.websiteUrl)).toBe('sponsored noopener noreferrer');
  expect(safeUntrackedSource(row.websiteUrl,row.affiliateLink,row.websiteUrl)).toBe(row.websiteUrl);
  expect(affiliateNetworkFromUrl(row.affiliateLink)).toBe('unknown');
  expect(affiliateNetworkFromUrl(row.affiliateLink,false)).toBe('unknown');
  expect(estLienRemunere(row.affiliateLink)).toBe(false);
  for(const candidate of ['https://leadpages.com/abc123def456','https://try.leadpages.com/','https://try.leadpages.com/pricing','https://try.leadpages.com.evil.example/abc123def456','https://try.leadpages.com/abc123def456?x=1','https://try.leadpages.com:8443/abc123def456','http://try.leadpages.com/abc123def456']){
    expect(affiliateNetworkFromUrl(candidate,true)).toBe('unknown');
  }
});

it.each(['fr','en'] as const)('Leadpages %s: SSR source and existing offer policy remain distinct', lang => {
  const row=get('leadpages');
  const tool=mapToolFromJson(row);
  const html=renderToStaticMarkup(<ToolPricingSection tool={tool} displayPrice={tool.defaultMonthlyPrice} lang={lang} t={(fr,en)=>lang==='fr'?fr:en} enablePlacementLinks/>);
  const source=(lang==='fr'?row.pricing_v5:row.pricing_v5En).official_source_url;
  // Boolean checks avoid logging any raw affiliate destination on failure.
  expect(html.includes(`href="${source}" target="_blank" rel="nofollow noopener noreferrer"`)).toBe(true);
  expect(html.includes(`href="${row.affiliateLink}" target="_blank" rel="sponsored noopener noreferrer"`)).toBe(true);
  expect(html.includes('PartnerStack')).toBe(false);
});

it('emits the confirmed network label without forwarding referral path or URL', () => {
  const row=get('leadpages');
  trackToolOutboundClick({href:row.affiliateLink,toolSlug:'leadpages',lang:'en',location:'tool_hero',label:'visit_tool',isAffiliate:true});
  expect(trackEvent).toHaveBeenCalledExactlyOnceWith('outbound_tool_click',{tool_slug:'leadpages',cta_location:'tool_hero',cta_label:'visit_tool',destination_domain:'try.leadpages.com',language:'en',is_affiliate:true,affiliate_network:'partnerstack'});
  vi.mocked(trackEvent).mockClear();
  trackToolOutboundClick({href:row.websiteUrl,toolSlug:'leadpages',lang:'en',location:'tool_facts_rail',label:'official_website',isAffiliate:false});
  expect(trackEvent).toHaveBeenCalledExactlyOnceWith('outbound_tool_click',{tool_slug:'leadpages',cta_location:'tool_facts_rail',cta_label:'official_website',destination_domain:'leadpages.com',language:'en',is_affiliate:false});
});

// Document the HOLD: changing the neutral website alone would cause the generic
// pricing component to introduce an additional commercial placement. Keep the
// actual catalogue and rendered placement unchanged pending explicit approval.
it.each(['fr','en'] as const)('Prezi %s: neutral URL correction alone would add a held pricing placement', lang => {
  const row=get('prezi');
  expect(hash(row.affiliateLink)).toBe('717aa40f32aa3be978666c363d021b3ffc55c957483bba770de13425ae85dcca');
  expect(row.websiteUrl===row.affiliateLink).toBe(true);
  const renderPrice=(raw:typeof row)=>{
    const tool=mapToolFromJson(raw);
    return renderToStaticMarkup(<ToolPricingSection tool={tool} displayPrice={tool.defaultMonthlyPrice} lang={lang} t={(fr,en)=>lang==='fr'?fr:en} enablePlacementLinks/>);
  };
  const existing=renderPrice(row);
  expect(existing.includes(row.affiliateLink)).toBe(false);
  const hypothetical=renderPrice({...row, websiteUrl:'https://prezi.com/'});
  expect(hypothetical.includes(row.affiliateLink)).toBe(true);
  expect(hypothetical.includes('rel="sponsored noopener noreferrer"')).toBe(true);
  expect(existing.includes((lang==='fr'?row.pricing_v5:row.pricing_v5En).official_source_url)).toBe(true);
});

it('attributes the verified existing ClickUp offer to PartnerStack without changing its destination or treating the official source as paid', () => {
  const row=get('clickup');
  expect(hash(row.affiliateLink)).toBe('fa087ac510cdb71f785776df6005bec2245c310b1350771695063fe30d15b63d');
  const click=(href:string, isAffiliate:boolean, toolSlug='clickup')=> {
    vi.mocked(trackEvent).mockClear();
    trackToolOutboundClick({href,toolSlug,lang:'fr',location:'tool_hero',label:'visit_tool',isAffiliate});
    return vi.mocked(trackEvent).mock.calls[0]?.[1];
  };
  expect(isAffiliateDestination(row.affiliateLink,row.affiliateLink,row.websiteUrl)).toBe(true);
  expect(click(row.affiliateLink,true)).toEqual({tool_slug:'clickup',cta_location:'tool_hero',cta_label:'visit_tool',destination_domain:'try.web.clickup.com',language:'fr',is_affiliate:true,affiliate_network:'partnerstack'});
  expect(click(row.websiteUrl,false)).not.toHaveProperty('affiliate_network');
  expect(click(row.affiliateLink,false)).not.toHaveProperty('affiliate_network');
  expect(click(row.affiliateLink,true,'another-tool')).toMatchObject({affiliate_network:'unknown'});
  for(const candidate of ['https://try.web.clickup.com/','https://try.web.clickup.com/pricing','https://try.web.clickup.com/abc123def456','https://try.web.clickup.com.evil.example/abc123def456','https://try.web.clickup.com/abc123def456?x=1','https://try.web.clickup.com:8443/abc123def456','http://try.web.clickup.com/abc123def456']){
    expect(click(candidate,true)).toMatchObject({affiliate_network:'unknown'});
  }
  expect(relPourLienOutil(row.affiliateLink,row.affiliateLink,row.websiteUrl)).toBe('sponsored noopener noreferrer');
  expect(safeUntrackedSource(row.websiteUrl,row.affiliateLink,row.websiteUrl)).toBe(new URL(row.websiteUrl).href);
});
