import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { LangContext } from "@/hooks/useLang";
import { CurrencyProvider } from "@/hooks/useCurrency";
import { SsrComparePairContext } from "@/contexts/catalogSsrContexts";
import { normalizeCatalogSummaries } from "@/lib/catalogSummaryMapper";
import { mapToolFromJson } from "@/lib/toolFromJson";
import rows from "@/data/tools_v4.json";
import index from "@/data/tools_index.json";
import { resolveComparisonContent } from "@/pages/ComparePage";
import { createComparisonSnapshot, comparisonAlternativeKeys, resolveComparisonAlternatives } from "@/lib/comparisonSnapshot";
import ComparisonDecisionPage from "@/components/compare/ComparisonDecisionPage";

vi.mock("@/hooks/useAgentAssistant",()=>({useAgentAssistant:()=>[null]}));
const all = normalizeCatalogSummaries(index);
const getTool=(slug:string)=>mapToolFromJson(rows.find(row=>row.slug===slug)!);
function signature(markup:string) {
  const article=new DOMParser().parseFromString(markup,"text/html").querySelector("article.cp-guide");
  if(!article) throw Error("No comparison content");
  return {
    text:article.textContent,
    headings:[...article.querySelectorAll("h1,h2,h3")].map(n=>n.textContent),
    links:[...article.querySelectorAll("a")].map(a=>[a.textContent,a.getAttribute("href"),a.getAttribute("rel"),a.getAttribute("target")]),
    images:[...article.querySelectorAll("img")].map(img=>[img.getAttribute("src"),img.getAttribute("alt")]),
  };
}

describe("actual comparison presentation is identical with the scoped catalogue",()=>{
  it.each(["getresponse-vs-brevo","mailchimp-vs-getresponse","pdf-agile-vs-adobe-acrobat","clickup-vs-asana","notion-vs-figma","activecampaign-vs-klaviyo"])("keeps rendered benefits, tariffs, alternatives and affiliate link attributes for %s (both languages)",(pair)=>{
    const [slugA,slugB]=pair.split("-vs-");const toolA=getTool(slugA),toolB=getTool(slugB);
    for(const lang of ["fr","en"] as const){
      const content=resolveComparisonContent(pair,toolA,toolB,lang);
      const keys=comparisonAlternativeKeys(toolA,toolB,resolveComparisonAlternatives(pair,content,lang));
      const snapshot=createComparisonSnapshot(pair,lang,keys,all);
      const render=(scoped:boolean)=>renderToStaticMarkup(<StaticRouter location={`/${lang}/comparatif/${pair}`}><CurrencyProvider lang={lang}><LangContext.Provider value={{lang,prefix:`/${lang}`,t:(fr,en)=>lang==="fr"?fr:en}}><SsrComparePairContext.Provider value={{toolA,toolB,snapshot:scoped?snapshot:undefined}}><ComparisonDecisionPage toolA={toolA} toolB={toolB} content={content} slugPair={pair}/></SsrComparePairContext.Provider></LangContext.Provider></CurrencyProvider></StaticRouter>);
      expect(signature(render(true))).toEqual(signature(render(false)));
    }
  });
});
