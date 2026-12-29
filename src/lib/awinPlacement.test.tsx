import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveAwinPlacement, awinPlacementStatus } from './awinPlacement';
import { affiliateDisclosureText, relExterne } from './externalLink';
import { ComparisonOfferLinks } from '@/components/compare/ComparisonOutboundLinks';
import ToolPricingSection from '@/components/tool/ToolPricingSection';
import type { Tool } from '@/data/types';

const legacy = 'https://tidd.ly/4iWjapP';
const b12 = 'https://tidd.ly/4hRTys3';
const pair='pdf-agile-vs-adobe-acrobat';
afterEach(cleanup);
describe('Awin LinkBuilder placement pilot',()=>{
 it.each([['fr','fiche','https://www.pdfagile.com/'],['en','fiche','https://www.pdfagile.com/'],['fr','pricing','https://www.pdfagile.com/pricing'],['en','compare','https://www.pdfagile.com/']] as const)('uses verified URL %s %s', (lang,context,destination)=>{
  const href=resolveAwinPlacement({slug:'pdf-agile',lang,context,fallback:legacy,comparisonPair:pair})!;
  const url = new URL(href);
  expect(url.origin+url.pathname).toBe('https://www.awin1.com/cread.php');
  expect(url.searchParams.get('awinmid')).toBe('123770');
  expect(url.searchParams.get('awinaffid')).toBe('2901291');
  expect(url.searchParams.get('clickref')).toBe(`tt-pdf-agile-${lang}-${context}`);
  expect(url.searchParams.get('ued')).toBe(destination);
  expect(url.searchParams.get('campaign')).toBe('');
 });
 it('never applies a different placement, locale, tool or changed affiliate link',()=>{
  for(const [slug,lang,context,fallback,comparisonPair] of [
   ['pdf-agile','en','pricing',legacy,pair],['pdf-agile','fr','compare',legacy,pair],['pdf-agile','en','compare',legacy,'wrong-pair'],['pdf-agile','de','fiche',legacy,pair],['pdf-agile','en','fiche','https://example.com/new-link',pair],['flexclip','en','fiche','https://tidd.ly/4hRTGb1',pair],['piktochart','en','fiche','https://tidd.ly/3V5Yxh1',pair],['b12','en','fiche',b12,pair]] as const) {
   expect(resolveAwinPlacement({slug,lang,context,fallback,comparisonPair})).toBe(fallback);
  }
  expect(awinPlacementStatus).toEqual({ 'pdf-agile':'enabled',flexclip:'hold-terms',piktochart:'hold-terms',b12:'hold-contract', 'magix-video-deluxe':'hold-prospective','movavi-video-editor':'hold-prospective',videoscribe:'hold-prospective'});
 });
 it('shows named B12 disclosure without weakening existing referrer policy',()=>{
  expect(affiliateDisclosureText('en','b12')).toContain('ToolTrim is a B12 affiliate');
  expect(affiliateDisclosureText('fr','b12')).toContain('ToolTrim est affilié à B12');
  expect(affiliateDisclosureText('en','pdf-agile')).toContain('ToolTrim may receive a commission');
  expect(relExterne('affilie')).toContain('noreferrer');
 });
 it('renders only the intended EN comparison offer and keeps Acrobat neutral',()=>{
  const offers=[{name:'PDF Agile',url:legacy,affiliated:true},{name:'Adobe Acrobat',url:'https://www.adobe.com/acrobat.html',affiliated:false}];
  const tools=[{id:'pdf-agile',slug:'pdf-agile',name:'PDF Agile'},{id:'adobe-acrobat',slug:'adobe-acrobat',name:'Adobe Acrobat'}];
  render(<ComparisonOfferLinks offers={offers} tools={tools} lang="en" slugPair={pair} title="Offers"/>);
  expect(screen.getByRole('link',{name:'Explore PDF Agile'})).toHaveAttribute('href',resolveAwinPlacement({slug:'pdf-agile',lang:'en',context:'compare',fallback:legacy,comparisonPair:pair}));
  expect(screen.getByRole('link',{name:'Explore Adobe Acrobat'})).toHaveAttribute('href',offers[1].url);
 });
 it('uses the FR pricing offer and leaves the official evidence direct',()=>{
  const tool={id:'pdf-agile',slug:'pdf-agile',name:'PDF Agile',affiliateLink:legacy,websiteUrl:'https://www.pdfagile.com/',pricing:{paid:'49 EUR'},pricing_v5:{official_source_url:'https://www.pdfagile.com/pricing',compare_price_monthly_eur:null}} as Tool;
  const {rerender}=render(<ToolPricingSection tool={tool} displayPrice={0} lang="fr" t={(fr)=>fr} enablePlacementLinks/>);
  expect(screen.getByRole('link',{name:'Tarifs officiels'})).toHaveAttribute('href','https://www.pdfagile.com/pricing');
  expect(screen.getByRole('link',{name:'Découvrir les offres (lien affilié)'})).toHaveAttribute('href',resolveAwinPlacement({slug:'pdf-agile',lang:'fr',context:'pricing',fallback:legacy}));
  rerender(<ToolPricingSection tool={tool} displayPrice={0} lang="fr" t={(fr)=>fr}/>);
  expect(screen.getByRole('link',{name:'Découvrir les offres (lien affilié)'})).toHaveAttribute('href',legacy);
 });
});
