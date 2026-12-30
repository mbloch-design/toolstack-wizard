import { Suspense, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StaticRouter } from "react-router-dom";
import { Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ScrollToTop from "@/components/ScrollToTop";
import DynamicCanonical from "@/components/DynamicCanonical";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppRoutes, LangLayout } from "@/App";
import { SsrToolContext, SsrToolPageSnapshotContext, SsrRelatedPostsContext, SsrComparePairContext, SsrPostContext } from "@/contexts/catalogSsrContexts";
import { loadLocalPosts } from "@/hooks/useSupabaseData";
import type { Post } from "@/hooks/useSupabaseData";
import type { Tool } from "@/data/types";
import { resolveComparisonContent } from "@/pages/ComparePage";
import { comparisonAlternativeKeys, createComparisonSnapshot, resolveComparisonAlternatives } from "@/lib/comparisonSnapshot";
import type { ComparisonSnapshot } from "@/lib/comparisonSnapshotContract";
import { readFullSummaries } from "@/lib/catalogRuntime";
import { catalogRemoteReadsEnabled } from "@/lib/catalogReadSource";
import { collectToolPageRows, toolPageSelections } from "@/lib/toolPageSnapshot";
import { createToolPageSnapshot, matchingToolPageSnapshot, TOOL_SNAPSHOT_PILOT, type ToolPageSnapshot } from "@/lib/toolPageSnapshotContract";

const toolExploreShards=import.meta.glob<{default:Record<string,{w:string[]}>}>("./data/toolExplore/*.json",{eager:true});
import type { StackGuide } from "@/data/stacks";
import { SsrStackContext } from "@/hooks/useStackDetailData";
import StackDetailPage from "@/pages/StackDetailPage";
import CategoryPage from "@/pages/CategoryPage";
import ToolsPage from "@/pages/ToolsPage";
import StacksPage from "@/pages/StacksPage";
import CategoriesIndexPage from "@/pages/CategoriesIndexPage";
import GuidesPage from "@/pages/GuidesPage";
import ComparesIndexPage from "@/pages/ComparesIndexPage";
import AboutPage from "@/pages/AboutPage";
import TransparencyPage from "@/pages/TransparencyPage";
import ContactPage from "@/pages/ContactPage";
import LegalNoticePage from "@/pages/LegalNoticePage";
import TermsPage from "@/pages/TermsPage";
import CartPage from "@/pages/CartPage";
import AgentsIndexPage from "@/pages/AgentsIndexPage";
import AgentSheetPage from "@/pages/AgentSheetPage";
import AgentsHubPage from "@/pages/AgentsHomePage";
import { SkillNeedPage, SkillVendorPage, AiToolsGuidePage, ConnectPage, SkillsHubPage, SkillsListPage, McpListPage } from "@/pages/SkillGuidePages";
import SubmitToolPage from "@/pages/SubmitToolPage";
import ExplorerPage from "@/pages/ExplorerPage";
import PersonaPillarPage from "@/pages/PersonaPillarPage";
import BestOfGuidePage from "@/pages/BestOfGuidePage";

export interface RenderedToolPage {
  html: string;
  relatedPosts: { slug: string; title: string; readTime: string }[];
  catalogSnapshot?: ToolPageSnapshot;
}

// Server-side render of a single tool page, used by staticPrerenderPlugin
// (vite.config.ts) to fill <div id="root"> with real markup instead of
// shipping it empty. Mirrors App.tsx's provider tree exactly (StaticRouter
// instead of BrowserRouter) so client hydration matches with no mismatch.
//
// Also pre-computes the "related guides" list (normally populated by
// usePosts()'s client-only fetch, which starts empty) so the desktop
// sidebar doesn't grow from nothing to 1-3 cards after hydration — that
// was a guaranteed, full-page layout shift on every load.
export async function renderToolPage(path: string, tool: Tool, lang: string, bootstrapTool: Tool = tool): Promise<RenderedToolPage> {
  const allPosts = await loadLocalPosts(lang);
  const relatedPosts = allPosts
    .filter((p) => `${p.title ?? ""} ${p.excerpt ?? ""} ${p.content ?? ""}`.toLowerCase().includes((tool.name ?? "").toLowerCase()))
    .slice(0, 3)
    .map((p) => ({ slug: p.slug, title: p.title, readTime: p.readTime }));

  const render = (snapshot?: ToolPageSnapshot) => renderToString(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <SsrToolContext.Provider value={tool}>
                  <SsrToolPageSnapshotContext.Provider value={snapshot}>
                    <SsrRelatedPostsContext.Provider value={relatedPosts}>
                      <AppRoutes />
                    </SsrRelatedPostsContext.Provider>
                  </SsrToolPageSnapshotContext.Provider>
                </SsrToolContext.Provider>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );

  const html=render();
  const slug=tool.slug || tool.id;
  if (catalogRemoteReadsEnabled() || !TOOL_SNAPSHOT_PILOT.has(slug)) return {html,relatedPosts};
  const key=/^[a-z]/.test(slug)?slug[0]:"0";
  const exploreKeys=toolExploreShards[`./data/toolExplore/${key}.json`]?.default[slug]?.w ?? [];
  const full=readFullSummaries(),rows=collectToolPageRows(tool,full,exploreKeys);
  const snapshot=createToolPageSnapshot(path,tool,rows);
  if(!snapshot || !matchingToolPageSnapshot(snapshot,path,bootstrapTool)) throw new Error(`Invalid tool catalogue bootstrap for ${path}`);
  if(JSON.stringify(toolPageSelections(tool,full,exploreKeys)) !== JSON.stringify(toolPageSelections(bootstrapTool,rows,exploreKeys))) throw new Error(`Tool catalogue selection mismatch for ${path}`);
  // Compare the entire server-rendered tree before accepting an optimized
  // document. No relaxed equality test that could erase a link or price.
  const projectedHtml=render(snapshot);
  if(projectedHtml!==html) throw new Error(`Tool catalogue SSR parity failed for ${path}`);
  return {html:projectedHtml,relatedPosts,catalogSnapshot:snapshot};
}

// Same idea as renderToolPage, for /guide/:slug. GuideDetailPage must be an
// eager import in App.tsx (renderToString can't resolve a lazy() chunk) and
// usePostBySlug seeds from SsrPostContext so the body renders server-side.
export async function renderGuidePage(path: string, post: Post): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <SsrPostContext.Provider value={post}>
                  <AppRoutes />
                </SsrPostContext.Provider>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

// Same idea as renderToolPage, for /comparatif/:slugPair. ComparePage was
// lazy-loaded (see App.tsx), which silently defeats SSR — renderToString
// can't resolve a lazy() chunk, so it just renders the Suspense fallback.
// Made it an eager import for the same reason ToolDetailPage already is.
export function buildCompareSnapshot(path: string, toolA: Tool, toolB: Tool): ComparisonSnapshot {
  const route = path.match(/^\/(fr|en)\/comparatif\/([^/]+)$/);
  if (!route) throw new Error("Cannot build a snapshot for a non-comparison route");
  const lang = route[1] as "fr" | "en", pair = route[2];
  const content = resolveComparisonContent(pair,toolA,toolB,lang);
  const keys = comparisonAlternativeKeys(toolA,toolB,resolveComparisonAlternatives(pair,content,lang));
  return createComparisonSnapshot(pair,lang,keys,readFullSummaries());
}
export async function renderComparePage(path: string, toolA: Tool, toolB: Tool, snapshot: ComparisonSnapshot = buildCompareSnapshot(path,toolA,toolB)): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <SsrComparePairContext.Provider value={{ toolA, toolB, snapshot }}>
                  <AppRoutes />
                </SsrComparePairContext.Provider>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

// Same idea as renderGuidePage, for the homepage (/fr, /en). HomePageV2 is
// already an eager import in App.tsx, so no route-eagerness change is
// needed — it just wasn't wired into a render* function before, and shipped
// with an empty <div id="root"> plus a noscript fallback paragraph instead.
export async function renderHomePage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <AppRoutes />
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

// Stack detail stays a lazy client route so the rich 1.6 MB stack catalogue
// is not pulled into /stacks. For prerendering, render the detail component
// directly inside the matching route: SSR remains complete without making
// the component eager in the browser application.
export async function renderStackPage(path: string, stack: StackGuide): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <SsrStackContext.Provider value={stack}>
                  <Routes>
                    <Route path="/:lang" element={<LangLayout />}>
                      <Route path="stacks/:slug" element={<StackDetailPage />} />
                    </Route>
                  </Routes>
                </SsrStackContext.Provider>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

// Same idea as renderStackPage: CategoryPage, ToolsPage and StacksPage are
// all lazy client routes (kept out of the eager bundle deliberately), so
// they render directly inside their matching route rather than through
// AppRoutes, which can't resolve a lazy() chunk. An external audit found all
// three shipped with an empty <div id="root"> — /fr/tools and /fr/stacks
// didn't even have a noscript fallback — so AI crawlers (no JS execution)
// saw literally nothing on the catalogue index, the stacks hub, or any of
// the 46 category pages.
export async function renderCategoryPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="category/:slug" element={<CategoryPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderToolsPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="tools" element={<ToolsPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderStacksHubPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="stacks" element={<StacksPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

// Second wave of the same fix: six more lazy client routes shipped an empty
// <div id="root"> (categories index, guides index, comparatifs index, about,
// transparency, contact) — same rationale as renderToolsPage/renderStacksHubPage
// above. /fr/category (bare, no slug) had no dedicated static file at all,
// so it was silently falling back to whatever the SPA catch-all served.
export async function renderCategoriesIndexPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="category" element={<CategoriesIndexPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderGuidesIndexPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="guides" element={<GuidesPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderComparatifsIndexPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="comparatifs" element={<ComparesIndexPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderAboutPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="about" element={<AboutPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderTransparencyPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="transparency" element={<TransparencyPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderContactPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="contact" element={<ContactPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderSubmitToolPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="submit" element={<SubmitToolPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

// Bare /explorer (no source) — same fix, lower priority (it's a tool, not
// content), but the objective and stack-based exploration entry points
// deserve the same non-JS baseline as everything else.
export async function renderExplorerLandingPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="explorer" element={<ExplorerPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

export async function renderExplorerAroundPage(path: string): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="explorer/around/:slug" element={<ExplorerPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

// Les 5 pages piliers persona, en FR et en EN, soit 10 URL. Elles ne shippaient
// qu'un <div id="root"> vide plus un <noscript> d'une phrase : 44 mots au crawl.
// PersonaPillarPage est un lazy() dans App.tsx (volontairement, pour ne pas
// alourdir le bundle client), et renderToString ne sait pas resoudre un chunk
// lazy. Il est donc importe en dur ici, cote SSR uniquement, et rendu dans une
// route qui reproduit celle d'App.tsx.
export async function renderPersonaPillarPage(
  path: string,
  persona: "THEO" | "SOFIA" | "MARC" | "ALIX" | "CLAIRE",
  lang: "fr" | "en",
): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="guide/*" element={<PersonaPillarPage persona={persona} lang={lang} />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

/** Pages « meilleurs outils » par intention (src/data/bestOfGuides.json). */
export async function renderBestOfGuidePage(path: string, guideId: string, lang: "fr" | "en"): Promise<string> {
  const queryClient = new QueryClient();

  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <StaticRouter location={path}>
            <ScrollToTop />
            <DynamicCanonical />
            <ErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/:lang" element={<LangLayout />}>
                    <Route path="guide/*" element={<BestOfGuidePage guideId={guideId} lang={lang} />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}


// These public routes are indexable even though they are not in the sitemap.
// Render their existing components with the same providers as the other sections.
function renderAdditionalSection(path: string, element: ReactNode): string {
  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <TooltipProvider>
          <Toaster /><Sonner />
          <StaticRouter location={path}>
            <ScrollToTop /><DynamicCanonical />
            <ErrorBoundary><Suspense fallback={null}>
              <Routes><Route path="/:lang" element={<LangLayout />}>
                <Route path="*" element={element} />
              </Route></Routes>
            </Suspense></ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}
export async function renderLegalNoticePage(path: string): Promise<string> { return renderAdditionalSection(path, <LegalNoticePage />); }
export async function renderTermsPage(path: string): Promise<string> { return renderAdditionalSection(path, <TermsPage />); }
export async function renderCartPage(path: string): Promise<string> { return renderAdditionalSection(path, <CartPage />); }

// Section agents (S1, 16/11/2026): hub, indexes and sheets, rendered in their own routes so a sheet reads its slug.
export async function renderAgentsPage(path: string): Promise<string> {
  return renderToString(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <TooltipProvider>
          <Toaster /><Sonner />
          <StaticRouter location={path}>
            <ScrollToTop /><DynamicCanonical />
            <ErrorBoundary><Suspense fallback={null}>
              <Routes><Route path="/:lang" element={<LangLayout />}>
                <Route path="agents" element={<AgentsHubPage />} />
                <Route path="agents/start" element={<AiToolsGuidePage />} />
                <Route path="agents/connect" element={<ConnectPage />} />
                <Route path="mcp" element={<AgentsIndexPage view="mcp" />} />
                <Route path="mcp/:slug" element={<AgentSheetPage kind="mcp" />} />
                <Route path="skills" element={<SkillsHubPage />} />
                <Route path="skills/all" element={<SkillsListPage />} />
                <Route path="mcp/all" element={<McpListPage />} />
                <Route path="skills/needs/:id" element={<SkillNeedPage />} />
                <Route path="skills/vendors/:id" element={<SkillVendorPage />} />
                <Route path="skills/:slug" element={<AgentSheetPage kind="skill" />} />
              </Route></Routes>
            </Suspense></ErrorBoundary>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}
