import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComparisonOfferLinks, ComparisonSourceLinks } from './ComparisonOutboundLinks';
import { trackEvent } from '@/lib/analytics';
vi.mock('@/lib/analytics',()=>({trackEvent:vi.fn()}));
const offers = [{name:'PDF Agile',url:'https://tidd.ly/fixture-token',affiliated:true},{name:'Acrobat',url:'https://example.com/acrobat',affiliated:false}];
const tools = [{id:'pdf-agile',slug:'pdf-agile',name:'PDF Agile'},{id:'acrobat',slug:'acrobat',name:'Acrobat'}];
const sources = [{label:'Acrobat limits',url:'https://example.com/acrobat/limits'},{label:'PDF Agile pricing',url:'https://pdfagile.com/pricing'},{label:'PDF Agile add-on',url:'https://pdfagile.com/add-ons'}];
afterEach(()=>{cleanup();vi.clearAllMocks();});
describe('comparison affiliate CTA and independent sources',()=>{
 it.each(['en','fr'])('shows a real source even when source order differs from offer order (%s)',lang=>{
  render(<><ComparisonOfferLinks offers={offers} tools={tools} title="Offers" lang={lang} slugPair="pdf-agile-vs-adobe-acrobat"/><ComparisonSourceLinks sources={sources} offers={offers}/></>);
  expect(screen.getByRole('link',{name:'Acrobat limits'})).toHaveAttribute('href',sources[0].url);
  expect(screen.getByRole('link',{name:'PDF Agile pricing'})).toHaveAttribute('href',sources[1].url);
  expect(screen.getByRole('link',{name:'PDF Agile add-on'})).toHaveAttribute('href',sources[2].url);
  expect(screen.getByText(lang==='en'?/ToolTrim may receive a commission/:/ToolTrim peut percevoir une commission/)).toBeVisible();
  const paid=screen.getByRole('link',{name:lang==='en'?'Explore PDF Agile':'Découvrir PDF Agile'});expect(paid).toHaveAttribute('href',offers[0].url);expect(paid.getAttribute('rel')).toContain('sponsored');
  paid.addEventListener('click',e=>e.preventDefault());fireEvent.click(paid);
  expect(trackEvent).toHaveBeenCalledExactlyOnceWith('outbound_tool_click',{tool_slug:'pdf-agile',comparison_pair:'pdf-agile-vs-adobe-acrobat',cta_location:'comparison_offer',cta_label:'visit_tool',destination_domain:'tidd.ly',language:lang,is_affiliate:true,affiliate_network:'awin'});
  expect(JSON.stringify(vi.mocked(trackEvent).mock.calls)).not.toContain('fixture-token');
 });
 it('never promotes an affiliate source to an editorial citation',()=>{
  render(<ComparisonSourceLinks sources={[{label:'Mislabelled source',url:offers[0].url},{label:'Declared custom redirect',url:'https://offer.example/unique'}]} offers={[...offers,{name:'Custom',url:'https://offer.example/unique',affiliated:true}]}/>);
  expect(screen.queryAllByRole('link')).toHaveLength(0);
  expect(screen.getByText('Mislabelled source')).toBeVisible();
 });
});
