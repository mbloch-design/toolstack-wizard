import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { LangContext } from '@/hooks/useLang';
import { mapToolFromJson } from '@/lib/toolFromJson';
import ComparisonDecisionPage from './ComparisonDecisionPage';
import type { CompareEditorialContent } from '@/pages/ComparePage';
import catalogue from '@/data/tools_v4.json';
vi.mock('@/hooks/useSupabaseData',()=>({useToolSummaries:()=>({tools:[]})}));
vi.mock('@/hooks/useAgentAssistant',()=>({useAgentAssistant:()=>[null]}));
vi.mock('@/components/stack/StackCompareDecision',()=>({default:()=>null}));
afterEach(cleanup);
const content={framing:'Comparatif',framingEn:'Comparison',limitsA:[],limitsAEn:[],limitsB:[],limitsBEn:[],avoidAIfList:[],avoidBIfList:[],decisiveCriteria:[],tableRows:[],profiles:[],alternatives:[],faq:[],tooltrimRisks:[],finalRecommendation:'',finalRecommendationEn:'',quickVerdictA:'A',quickVerdictAEn:'A',quickVerdictB:'B',quickVerdictBEn:'B',tippingPoint:{title:'',titleEn:'',description:'',descriptionEn:''}} as unknown as CompareEditorialContent;
const tool=(slug:string)=>mapToolFromJson(catalogue.find(t=>t.slug===slug)!);
it.each(['en','fr'] as const)('renders GetResponse material connection before comparative claims (%s)',lang=>{
 const {container}=render(<MemoryRouter><LangContext.Provider value={{lang,prefix:`/${lang}`,t:(fr,en)=>lang==='fr'?fr:en}}><ComparisonDecisionPage toolA={tool('getresponse')} toolB={tool('brevo')} content={content} slugPair="getresponse-vs-brevo"/></LangContext.Provider></MemoryRouter>);
 const intro=container.querySelector('.cp-guide-intro')!;
 const disclosure=container.querySelector('.cp-guide-hero .td-stack-note')!;
 expect(disclosure).toHaveTextContent(lang==='fr'?'ToolTrim est affilié à GetResponse':'ToolTrim is a GetResponse affiliate');
 expect(disclosure.compareDocumentPosition(intro)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
 expect(container.querySelector('.cp-guide-outbound a[href*="try.getresponsetoday.com"]')).toBeTruthy();
});
it('does not add an early disclosure to an unrelated comparison',()=>{
 const {container}=render(<MemoryRouter><LangContext.Provider value={{lang:'en',prefix:'/en',t:(_,en)=>en}}><ComparisonDecisionPage toolA={tool('pdf-agile')} toolB={tool('adobe-acrobat')} content={content} slugPair="pdf-agile-vs-adobe-acrobat"/></LangContext.Provider></MemoryRouter>);
 expect(container.querySelector('.cp-guide-hero .td-stack-note')).toBeNull();
});
