import { FAST_TRACK_LANG_KEY } from "@/lib/fastTrack";
import { loadStackPage } from "@/lib/stackPageLoader";
import AccountExperienceProvider from "@/components/account/AccountExperienceProvider";
import { lazy, Suspense } from "react";
import { isStaticNotFoundPath } from "@/lib/staticHttpError";
import bestOfGuides from "@/data/bestOfGuides.json";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useParams, useLocation, Outlet } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LangContext } from "@/hooks/useLang";
import { CurrencyProvider } from "@/hooks/useCurrency";
import { StackAccountProvider, StackAccountRouteHydrated } from "@/hooks/useStackAccount";
import { Lang } from "@/data/types";
import AppShellV2 from "@/components/v2shell/AppShellV2";
import ScrollToTop from "@/components/ScrollToTop";
import DynamicCanonical from "@/components/DynamicCanonical";
import AnalyticsPageView from "@/components/AnalyticsPageView";
import AnalyticsConsent from "@/components/AnalyticsConsent";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import PrivateSafeAnalytics from "@/components/PrivateSafeAnalytics";

// The homepage stays eager for FCP. Detail pages must be synchronous in the
// SSR build, but can remain route chunks in the browser. import.meta.env.SSR
// is replaced at build time, so each build keeps only the relevant branch.
import HomePageV2 from "@/pages/HomePageV2";
import { ArticleFacturation, ComparePage, GuideDetailPage, ToolDetailPage } from "@/routes/detailPages";

// Lazy-loaded pages (below the fold / secondary routes)
const ToolsPage = lazy(() => import("@/pages/ToolsPage"));
const CategoryPage = lazy(() => import("@/pages/CategoryPage"));
const HostPage = lazy(() => import("@/pages/HostPage"));
const AgentsIndexPage = lazy(() => import("@/pages/AgentsIndexPage"));
const AgentSheetPage = lazy(() => import("@/pages/AgentSheetPage"));
const AiToolsGuidePage = lazy(() => import("@/pages/SkillGuidePages").then((m) => ({ default: m.AiToolsGuidePage })));
// The kits by trade joined their stack (26/12/2026); vercel.json redirects the same two addresses before the app loads.
const KIT_STACKS: Record<string, string> = { graphiste: "designer-graphique-pro", consultant: "consultant-freelance-generaliste-solopreneur" };
const SkillKitRedirect = () => { const { lang, id = "" } = useParams(); return <Navigate to={KIT_STACKS[id] ? `/${lang}/stacks/${KIT_STACKS[id]}#assistant-ia` : `/${lang}/skills`} replace />; };
const ConnectPage = lazy(() => import("@/pages/SkillGuidePages").then((m) => ({ default: m.ConnectPage })));
const SkillsStartRedirect = () => { const { lang } = useParams(); return <Navigate to={`/${lang}/agents/start`} replace />; };
const SkillsHubPage = lazy(() => import("@/pages/SkillGuidePages").then((m) => ({ default: m.SkillsHubPage })));
const SkillsListPage = lazy(() => import("@/pages/SkillGuidePages").then((m) => ({ default: m.SkillsListPage })));
const McpListPage = lazy(() => import("@/pages/SkillGuidePages").then((m) => ({ default: m.McpListPage })));
const SkillNeedPage = lazy(() => import("@/pages/SkillGuidePages").then((m) => ({ default: m.SkillNeedPage })));
const AgentsHubPage = lazy(() => import("@/pages/AgentsHomePage"));
const SkillVendorPage = lazy(() => import("@/pages/SkillGuidePages").then((m) => ({ default: m.SkillVendorPage })));
const CategoriesIndexPage = lazy(() => import("@/pages/CategoriesIndexPage"));
const GuidesPage = lazy(() => import("@/pages/GuidesPage"));
const StacksPage = lazy(() => import("@/pages/StacksPage"));
const StackDetailPage = lazy(() => import("@/pages/StackDetailPage"));
const CartPage = lazy(loadStackPage);
const ExplorerPage = lazy(() => import("@/pages/ExplorerPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const MethodologyPage = lazy(() => import("@/pages/MethodologyPage"));
const TransparencyPage = lazy(() => import("@/pages/TransparencyPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const SubmitToolPage = lazy(() => import("@/pages/SubmitToolPage"));
const LegalNoticePage = lazy(() => import("@/pages/LegalNoticePage"));
const PrivacyPolicyPage = lazy(() => import("@/pages/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const ComparesIndexPage = lazy(() => import("@/pages/ComparesIndexPage"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const SearchPage = lazy(() => import("@/pages/SearchPage"));
const PersonaPillarPage = lazy(() => import("@/pages/PersonaPillarPage"));
const BestOfGuidePage = lazy(() => import("@/pages/BestOfGuidePage"));
const BackOfficePage = lazy(() => import("@/pages/BackOfficePage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,  // 5 min — avoid refetching on every mount
      gcTime: 30 * 60 * 1000,    // 30 min — keep unused data in cache
      retry: 1,
    },
  },
});

const GUIDE_SLUG_ALTERNATES: Record<string, string> = {
  "loom-prix-alternatives": "loom-pricing-alternatives",
  "conseils-ia-freelances-2026": "ai-tips-freelancers-2026",
  "notion-gratuit-ou-payant": "notion-free-or-paid",
  "toggl-track-gratuit-ou-payant": "toggl-track-free-or-paid",
  "calendly-gratuit-suffisant": "calendly-free-enough",
  "chatgpt-plus-utile-ou-inutile": "chatgpt-pro-worth-it",
  "grammarly-gratuit-ou-payant": "grammarly-free-or-paid",
  "stripe-vs-virement": "stripe-vs-bank-transfer",
  "claude-vs-chatgpt-2026-lequel-choisir-business": "claude-vs-chatgpt-deepseek",
  "grammarly-vs-languagetool-comparaison": "grammarly-vs-languagetool-comparison-2026",
  "notion-vs-coda-comparatif-2026": "notion-vs-coda-comparison-2026",
  "chatgpt-vs-claude-comparatif-2026": "chatgpt-vs-claude-comparison-2026",
  "zapier-vs-make-comparatif-2026": "zapier-vs-make-comparison-2026",
  "figma-vs-canva-comparatif-2026": "figma-vs-canva-comparison-2026",
  "slack-vs-teams-comparatif-2026": "slack-vs-teams-comparison-2026",
  "stack-redactrice-freelance": "stack-freelance-writer",
  "adobe-podcast-ai-gratuit-alternatives-2026": "adobe-podcast-ai-free-limits-alternatives-2026",
  "alternatives-freshservice-2026": "freshservice-alternatives-2026",
  "zapier-vs-make-vs-n8n-2026-automatiser-stack": "zapier-vs-make-vs-n8n-pricing",
  "agents-ia-freelances-2026-lesquels-valent-le-coup": "ai-agents-freelancers-2026",
  "mcp-freelances-non-developpeurs": "mcp-for-non-developer-freelancers",
  "stack-saas-minimaliste-freelance-2026-moins-50-euros": "minimalist-saas-stack-freelancer-2026-under-50-euros",
  "plateforme-ecommerce-solo-petite-equipe-produits-physiques": "ecommerce-platform-solo-small-team-physical-products-2026",
  // Guides anglais qui gardaient le slug français (audit du 19/10/2026).
  "mesurer-visibilite-ia-geo-2026": "measure-ai-search-visibility-geo-2026",
  "creer-video-produit-sans-montage": "create-product-video-without-editing",
  "choisir-outil-premiere-newsletter": "choose-first-newsletter-tool",
  "andrew-huberman-kit-systeme-audience": "andrew-huberman-kit-audience-system",
  "atelier-hors-champ-scenographie-espace-raconte": "atelier-hors-champ-scenography-storytelling-space",
  "auditer-stack-saas-45-minutes": "audit-saas-stack-45-minutes",
  "marc-delmas-clarifier-entreprise-qui-grandit": "marc-delmas-clarity-for-a-growing-company",
  "nora-bensaid-produit-sante-depuis-terrain": "nora-bensaid-health-product-from-the-field",
  "anna-morel-designer-studio-augmente": "anna-morel-solo-designer-augmented-studio",
  "pourquoi-visualiser-stack-saas": "why-visualize-saas-stack",
  "top-5-competences-ia-freelance-2026": "top-5-ai-skills-freelancers-2026",
  "meilleurs-outils-ia-freelances-2026": "best-ai-tools-freelancers-2026",
  "claude-opus-4-6-guide-complet-freelances": "claude-opus-guide-freelancers",
  "alternatives-gratuites-notion-freelance-2026": "free-notion-alternatives-freelancers-2026",
  "stack-minimaliste-freelance-2026": "minimalist-freelance-stack-2026",
  "canva-pro-rentable": "is-canva-pro-worth-it",
  "pourquoi-payer-loom": "why-pay-for-loom",
  "stripe-freelance-tarifs-alternatives": "stripe-freelancers-pricing-alternatives",
  "perplexity-vs-chatgpt-recherche": "perplexity-vs-chatgpt-research",
  "notion-gratuit-vs-payant-vrai-calcul": "notion-free-vs-paid-real-cost",
};

const GUIDE_EN_TO_FR = Object.fromEntries(
  Object.entries(GUIDE_SLUG_ALTERNATES).map(([fr, en]) => [en, fr]),
) as Record<string, string>;

const GUIDE_COMPARISON_REDIRECTS: Record<string, string> = {
  "notion-vs-coda-comparatif-2026": "notion-vs-coda",
  "notion-vs-coda-comparison-2026": "notion-vs-coda",
  "chatgpt-vs-claude-comparatif-2026": "chatgpt-vs-claude",
  "chatgpt-vs-claude-comparison-2026": "chatgpt-vs-claude",
  "zapier-vs-make-comparatif-2026": "make-vs-zapier",
  "zapier-vs-make-comparison-2026": "make-vs-zapier",
  "figma-vs-canva-comparatif-2026": "figma-vs-canva",
  "figma-vs-canva-comparison-2026": "figma-vs-canva",
};

// Guides servis uniquement en francais. Les 8 slugs d origine avaient tous une
// traduction anglaise redigee depuis le 12/03/2026, soit deux mois avant que
// cette liste n existe : leur URL /en/ renvoyait un 308 vers le francais alors
// que l article anglais etait pret. 13 097 mots inaccessibles.
//
// Les 3 restants ne sont pas debloques : leur version anglaise entre en
// concurrence directe avec un article anglais deja en ligne sur la meme
// requete. A arbitrer article par article avant exposition.
const GUIDE_FR_ONLY_SLUGS = new Set([
  "claude-sonnet-4-6-vs-chatgpt-vs-deepseek-vs-gemini-fevrier-2026",
]);

const AccountAuthPage = lazy(() => import("@/pages/AccountAuthPage"));
const AccountCallbackPage = lazy(() => import("@/pages/AccountCallbackPage"));
const AccountRecoveryPage = lazy(() => import("@/pages/AccountRecoveryPage"));
const AccountSettingsPage = lazy(() => import("@/pages/AccountSettingsPage"));
const AssistantConsentPage = lazy(() => import("@/pages/AssistantConsentPage"));
const AssistantConsentEntry = lazy(() => import("@/pages/AssistantConsentPage").then((page) => ({ default: page.AssistantConsentEntry })));

export const LangLayout = () => {
  const { lang } = useParams<{ lang: string }>();
  const location = useLocation();
  const validLang: Lang = lang === "en" ? "en" : "fr";

  // Also derive lang from pathname to stay in sync on internal navigations
  const pathLang = location.pathname.split("/")[1];
  const effectiveLang: Lang = pathLang === "en" ? "en" : validLang;

  // Suspense lives here (inside the shell) rather than only at the app root,
  // so a lazy page's chunk-load fallback only ever replaces the inner content
  // area — the sidebar/top bar stay mounted and
  // don't flash away on every navigation.
  const content = (
    <Suspense fallback={<LazyFallback />}>
      <Outlet key={effectiveLang} />
      <StackAccountRouteHydrated />
    </Suspense>
  );

  return (
    <StackAccountProvider deferUntilRouteHydrated>
    <CurrencyProvider lang={effectiveLang}>
    <LangContext.Provider
      value={{
        lang: effectiveLang,
        t: (fr, en) => (effectiveLang === "en" ? en : fr),
        prefix: `/${effectiveLang}`,
      }}
    >
      <>
        <a href="#main-content" className="skip-to-content">
          {effectiveLang === "en" ? "Skip to main content" : "Aller au contenu"}
        </a>
        <AccountExperienceProvider><AppShellV2>{content}</AppShellV2></AccountExperienceProvider>
      </>
    </LangContext.Provider>
    </CurrencyProvider>
    </StackAccountProvider>
  );
};

// Fills the screen while a page's code loads: at half a screen the footer showed under the spinner, then jumped
// away when the page arrived (13/11/2026, layout shift 0.23 on /fr/tools).
const LazyFallback = () => (
  <div className="flex items-center justify-center min-h-[100dvh]">
    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

export const AppRoutes = () => {
  const { pathname } = useLocation();
  if (isStaticNotFoundPath(pathname)) return <NotFound />;
  return (
  <Routes>
    <Route path="/" element={<Navigate to="/en" replace />} />
    <Route path="/oauth/consent" element={<AssistantConsentEntry />} />

    {/* Legacy redirects */}
    <Route path="/methodology" element={<Navigate to="/en/transparency" replace />} />
    <Route path="/blog" element={<Navigate to="/fr/guides" replace />} />
    <Route path="/blog/:slug" element={<RedirectBlogToGuide />} />
    <Route path="/guides" element={<Navigate to="/en/guides" replace />} />
    <Route path="/tool/:slug" element={<RedirectToolToEn />} />
    <Route path="/article/:slug" element={<RedirectArticleToFr />} />
    <Route path="/category/:slug" element={<RedirectCategoryToEn />} />
    <Route path="/submit" element={<RedirectSubmitReturn />} />

    <Route path="/:lang" element={<LangLayout />}>
      <Route index element={<HomePageV2 />} />
      <Route path="diagnostic/*" element={<Navigate to="../ma-stack" replace />} />
      <Route path="selector/*" element={<Navigate to="../ma-stack" replace />} />
      <Route path="tools" element={<ToolsPage />} />
      <Route path="tool/are-na/*" element={<RedirectCanonicalToolSlug />} />
      <Route path="tool/sendinblue/*" element={<RedirectCanonicalToolSlug />} />
      <Route path="tool/clearbit/*" element={<RedirectCanonicalToolSlug />} />
      <Route path="tool/:slug" element={<ToolDetailPage />} />
      <Route path="tool/:slug/prix" element={<LocalizedToolSubpage subpage="prix" />} />
      <Route path="tool/:slug/pricing" element={<LocalizedToolSubpage subpage="pricing" />} />
      <Route path="tool/:slug/alternatives" element={<ToolDetailPage />} />
      <Route path="tool/:slug/avis" element={<LocalizedToolSubpage subpage="avis" />} />
      <Route path="tool/:slug/reviews" element={<LocalizedToolSubpage subpage="reviews" />} />
      <Route path="tool/:slug/faq" element={<RedirectToolFaq />} />
      <Route path="outils/:slug" element={<RedirectOutils />} />
      <Route path="category" element={<CategoriesIndexPage />} />
      <Route path="category/:slug" element={<CategoryPage />} />
      {/* Pages hôtes : une seule mécanique, le préfixe dit la famille.
          La page se replie sur la fiche de l'hôte sous le seuil de contenu. */}
      <Route path="plugins/:slug" element={<HostPage famille="plugins" />} />
      <Route path="libraries/:slug" element={<HostPage famille="libraries" />} />
      {/* Section agents (S1, 16/11/2026) : serveurs MCP et skills officiels ; remplace la page hôte « mcp ». */}
      <Route path="agents" element={<AgentsHubPage />} />
      <Route path="agents/start" element={<AiToolsGuidePage />} />
      <Route path="agents/connect" element={<ConnectPage />} />
      <Route path="mcp" element={<AgentsIndexPage view="mcp" />} />
      <Route path="mcp/:slug" element={<AgentSheetPage kind="mcp" />} />
      {/* R4 (26/11/2026) : /skills est la page d'entrée « Les skills, en clair » ; la liste des skills des éditeurs est /skills/all. */}
      <Route path="skills" element={<SkillsHubPage />} />
      <Route path="skills/start" element={<SkillsStartRedirect />} />
      <Route path="skills/all" element={<SkillsListPage />} />
      <Route path="mcp/all" element={<McpListPage />} />
      <Route path="skills/needs/:id" element={<SkillNeedPage />} />
      <Route path="skills/kits/:id" element={<SkillKitRedirect />} />
      <Route path="skills/vendors/:id" element={<SkillVendorPage />} />
      <Route path="skills/:slug" element={<AgentSheetPage kind="skill" />} />
      <Route path="guides" element={<GuidesPage />} />
      <Route path="stories" element={<RedirectStoriesToGuides />} />
      <Route path="ma-stack" element={<CartPage />} />
      <Route path="explorer" element={<ExplorerPage />} />
      <Route path="explorer/around/:slug" element={<ExplorerPage />} />
      <Route path="my-stack" element={<CartPage />} />
      <Route path="panier" element={<CartPage />} />
      <Route path="cart" element={<CartPage />} />
      <Route path="stacks" element={<StacksPage />} />
      <Route path="stacks/:slug" element={<StackDetailPage />} />
      {/* Persona pillar pages — declared BEFORE guide/:slug to take precedence */}
      <Route path="guide/meilleurs-outils-developpeur-freelance" element={<PersonaPillarPage persona="THEO" lang="fr" />} />
      <Route path="guide/best-tools-freelance-developer" element={<PersonaPillarPage persona="THEO" lang="en" />} />
      <Route path="guide/meilleurs-outils-designer-freelance" element={<PersonaPillarPage persona="SOFIA" lang="fr" />} />
      <Route path="guide/best-tools-freelance-designer" element={<PersonaPillarPage persona="SOFIA" lang="en" />} />
      <Route path="guide/meilleurs-outils-consultant-freelance" element={<PersonaPillarPage persona="MARC" lang="fr" />} />
      <Route path="guide/best-tools-freelance-consultant" element={<PersonaPillarPage persona="MARC" lang="en" />} />
      <Route path="guide/meilleurs-outils-createur-contenu-freelance" element={<PersonaPillarPage persona="ALIX" lang="fr" />} />
      <Route path="guide/best-tools-freelance-content-creator" element={<PersonaPillarPage persona="ALIX" lang="en" />} />
      <Route path="guide/meilleurs-outils-ops-manager-freelance" element={<PersonaPillarPage persona="CLAIRE" lang="fr" />} />
      <Route path="guide/best-tools-freelance-ops-manager" element={<PersonaPillarPage persona="CLAIRE" lang="en" />} />
      {/* « Meilleurs outils » par intention (src/data/bestOfGuides.json), aussi avant guide/:slug */}
      {bestOfGuides.guides.flatMap((g) => (["en", "fr"] as const).map((l) => (
        <Route key={`${g.id}-${l}`} path={`guide/${g.slug[l]}`} element={<BestOfGuidePage guideId={g.id} lang={l} />} />
      )))}
      <Route path="guide/:slug" element={<LocalizedGuidePage />} />
      <Route path="story/:slug" element={<RedirectArticleToGuide />} />
      <Route path="article/:slug" element={<RedirectArticleToGuide />} />
      <Route path="comparatifs" element={<ComparesIndexPage />} />
      <Route path="comparatif/:slugPair" element={<ComparePage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="methodology" element={<MethodologyPage />} />
      <Route path="methodologie" element={<RedirectToTransparency />} />
      <Route path="transparency" element={<TransparencyPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="submit" element={<SubmitToolPage />} />
      <Route path="legal-notice" element={<LegalNoticePage />} />
      <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="terms" element={<TermsPage />} />
      {/* SEO landing — localized slugs (FR + EN) under same LangLayout */}
      <Route path="search" element={<SearchPage />} />
      <Route path="back-office" element={<BackOfficePage />} />
      <Route path="connexion" element={<AccountAuthPage mode="signin" />} />
      <Route path="sign-in" element={<AccountAuthPage mode="signin" />} />
      <Route path="inscription" element={<AccountAuthPage mode="signup" />} />
      <Route path="sign-up" element={<AccountAuthPage mode="signup" />} />
      <Route path="connexion/retour" element={<AccountCallbackPage />} />
      <Route path="sign-in/callback" element={<AccountCallbackPage />} />
      <Route path="compte/reinitialiser" element={<AccountRecoveryPage />} />
      <Route path="account/reset-password" element={<AccountRecoveryPage />} />
      <Route path="compte/parametres" element={<AccountSettingsPage />} />
      <Route path="account/settings" element={<AccountSettingsPage />} />
      <Route path="compte/assistant" element={<AssistantConsentPage />} />
      <Route path="account/assistant" element={<AssistantConsentPage />} />
      <Route path="v2" element={<RedirectV2ToHome />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <DynamicCanonical />
        <AnalyticsPageView />
        <PrivateSafeAnalytics />
        <ErrorBoundary>
        <Suspense fallback={<LazyFallback />}>
          <AppRoutes />
        </Suspense>
        </ErrorBoundary>
        {/* After the page in the DOM, so the skip link is the first Tab stop
            (a11y audit, 8 Oct 2026); the banner stays fixed on screen. */}
        <AnalyticsConsent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

/** Redirect unlocalized tool URLs to the international English edition. */
function RedirectToolToEn() {
  const { slug } = useParams();
  const canonical = { "are-na": "arena", sendinblue: "brevo", clearbit: "hubspot" }[slug || ""] || slug;
  return <Navigate to={`/en/tool/${canonical}`} replace />;
}

function RedirectCanonicalToolSlug() {
  const { lang } = useParams();
  const location = useLocation();
  const redirects: Record<string, string> = { "are-na": "arena", sendinblue: "brevo", clearbit: "hubspot" };
  const legacySlug = location.pathname.split("/tool/")[1]?.split("/")[0] || "";
  const canonical = redirects[legacySlug];
  if (!canonical) return <Navigate to={`/${lang || "en"}/tools`} replace />;
  const suffix = location.pathname.split(`/tool/${legacySlug}`)[1] || "";
  return <Navigate to={`/${lang || "en"}/tool/${canonical}${suffix}`} replace />;
}

/** Redirect /fr/outils/:slug → /fr/tool/:slug */
function RedirectOutils() {
  const { slug, lang } = useParams();
  return <Navigate to={`/${lang || "fr"}/tool/${slug}`} replace />;
}

/** Keep localized tool sub-pages canonical: FR=/prix, EN=/pricing */
/** /:lang/methodologie is a legacy duplicate — vercel.json 301s it to /transparency */
function RedirectToTransparency() {
  const { lang } = useParams();
  return <Navigate to={`/${lang || "fr"}/transparency`} replace />;
}

const TOOL_SUBPAGE_ALIASES = {
  prix: { fr: "prix", en: "pricing" },
  pricing: { fr: "prix", en: "pricing" },
  avis: { fr: "avis", en: "reviews" },
  reviews: { fr: "avis", en: "reviews" },
} as const;

function LocalizedToolSubpage({ subpage }: { subpage: keyof typeof TOOL_SUBPAGE_ALIASES }) {
  const { slug, lang } = useParams();
  const localized = TOOL_SUBPAGE_ALIASES[subpage];
  const expected = lang === "en" ? localized.en : localized.fr;
  if (subpage !== expected) {
    return <Navigate to={`/${lang || "fr"}/tool/${slug}/${expected}`} replace />;
  }
  return <ToolDetailPage />;
}

function RedirectToolFaq() {
  const { slug, lang } = useParams();
  return <Navigate to={`/${lang || "en"}/tool/${slug}`} replace />;
}

/** Keep guide slugs canonical per language and avoid mixed-language duplicates */
function LocalizedGuidePage() {
  const { slug = "", lang } = useParams();
  if (slug === "outils-facturation-freelance-2026" && lang !== "en") {
    return <ArticleFacturation />;
  }
  const comparisonSlug = GUIDE_COMPARISON_REDIRECTS[slug];
  if (comparisonSlug) {
    return <Navigate to={`/${lang || "fr"}/comparatif/${comparisonSlug}`} replace />;
  }
  if (lang === "en") {
    const enSlug = GUIDE_SLUG_ALTERNATES[slug];
    if (enSlug) return <Navigate to={`/en/guide/${enSlug}`} replace />;
    if (GUIDE_FR_ONLY_SLUGS.has(slug)) return <Navigate to={`/fr/guide/${slug}`} replace />;
  }
  if (lang !== "en") {
    const frSlug = GUIDE_EN_TO_FR[slug];
    if (frSlug) return <Navigate to={`/${lang || "fr"}/guide/${frSlug}`} replace />;
  }
  return <GuideDetailPage />;
}

/** Redirect /article/:slug → /fr/guide/:slug */
function RedirectArticleToFr() {
  const { slug } = useParams();
  return <Navigate to={`/fr/guide/${slug}`} replace />;
}

/** Redirect /:lang/article/:slug → /:lang/guide/:slug */
function RedirectArticleToGuide() {
  const { slug, lang } = useParams();
  return <Navigate to={`/${lang || "fr"}/guide/${slug}`} replace />;
}

function RedirectStoriesToGuides() {
  const { lang } = useParams();
  return <Navigate to={`/${lang || "fr"}/guides`} replace />;
}

/** Redirect /blog/:slug → /fr/guide/:slug */
function RedirectBlogToGuide() {
  const { slug } = useParams();
  return <Navigate to={`/fr/guide/${slug}`} replace />;
}

/** Redirect unlocalized category URLs to the international English edition. */
function RedirectCategoryToEn() {
  const { slug } = useParams();
  return <Navigate to={`/en/category/${slug}`} replace />;
}

/** Creem's Return URL has no language segment: the saved draft knows it, then the fast-track link (its draft is already sent), then the browser. */
function RedirectSubmitReturn() {
  const location = useLocation();
  let lang = /^fr\b/i.test(window.navigator.language) ? "fr" : "en";
  try {
    const draft = window.localStorage.getItem("tt_submit_draft");
    const known = draft ? JSON.parse(draft).lang ?? "fr" : window.localStorage.getItem(FAST_TRACK_LANG_KEY);
    if (known) lang = known === "en" ? "en" : "fr";
  } catch {
    // ignore malformed/unavailable storage, keep the browser's language
  }
  return <Navigate to={`/${lang}/submit${location.search}`} replace />;
}

/** /v2 was the hidden preview of the new homepage — now the real homepage, so redirect there */
function RedirectV2ToHome() {
  const { lang } = useParams();
  return <Navigate to={`/${lang || "fr"}`} replace />;
}

export default App;
