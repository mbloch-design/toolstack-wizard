import { cn } from "@/lib/utils";
import ItemReviewsSection from "@/components/reviews/ItemReviewsSection";
import { isToolCoverBlocked } from "@/lib/toolImageBlocklist";
import { localizeGuideCategory } from "@/lib/guideCategory";
import { useParams, useLocation } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import type { Category, Lang, Tool } from "@/data/types";
import type { Currency } from "@/lib/currencyRates";
import type { CatalogEditingPresentation } from "@/lib/catalogEditingPresentation";
import { LangContext, useLang } from "@/hooks/useLang";
import { CurrencyContext, useCurrency } from "@/hooks/useCurrency";
import { useToolBySlug, useToolSummaries, useCategories, type ToolSummary } from "@/hooks/useSupabaseData";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, CirclePlus, CircleMinus, ExternalLink, Lightbulb } from "@/lib/icons";
import ToolLogo from "@/components/ToolLogo";
import Breadcrumb from "@/components/Breadcrumb";
import { setSeoTags, setMeta, setHreflang, setNoindex, cleanupSeo, SEO_BASE } from "@/lib/seo";
import { isToolSubpageIndexable } from "@/lib/toolSubpageSeo";
import { trackEvent } from "@/lib/analytics";
import { resolveAwinPlacement } from "@/lib/awinPlacement";
import { trackToolOutboundClick } from "@/lib/affiliateOutbound";
import { FEATURED_COMPARISONS } from "@/data/comparisons";
import { getToolDomain, getDomainFromUrl, formatPriceLabel, isOneTimePrice, resolveVerdict, resolveToolOverview } from "@/lib/toolUtils";
import { stripLeadingEmoji } from "@/lib/text";
import { hasGenuineFreeTier, isPriceUndisclosed, resolveMonthlyPrice } from "@/lib/pricing";


import ToolSummaryBlock from "@/components/tool/ToolSummaryBlock";
import ToolPricingSection from "@/components/tool/ToolPricingSection";
import EvidenceInfo from "@/components/tool/EvidenceInfo";
import ToolBundleSection from "@/components/tool/ToolBundleSection";
import ToolFeaturesBlock from "@/components/tool/ToolFeaturesBlock";
import EarthStudioAlternativeGuide from "@/components/tool/EarthStudioAlternativeGuide";
import { MediaCards } from "@/ds/MediaCard/MediaCard";
import ToolMediaCard from "@/components/tool/ToolMediaCard";
import { toolTagline } from "@/data/toolTaglines";
import { getToolPresentation } from "@/lib/toolPresentation";
import { formatToolPrice } from "@/lib/currencyRates";
import ToolAudienceBlock from "@/components/tool/ToolAudienceBlock";
import ToolPluginsBlock from "@/components/tool/ToolPluginsBlock";
import ToolProfitabilityBlock from "@/components/tool/ToolProfitabilityBlock";
import ToolBillingTrapsBlock from "@/components/tool/ToolBillingTrapsBlock";
import ToolAiBlock, { toolAiAngle } from "@/components/tool/ToolAiBlock";
import ToolGallery from "@/components/tool/ToolGallery";
import AgentAccess from "@/ds/AgentAccess/AgentAccess";
import { useAgentAssistant } from "@/hooks/useAgentAssistant";
import agentAdviceData from "@/data/agents/advice.json";
import { pluggedAlternatives } from "@/lib/agentAlternatives";
import type { Advice } from "@/lib/agents";
import { getToolTutorials } from "@/data/toolTutorials";
import { getToolMediaImages } from "@/data/toolMedia";
import { computeToolTrimScore } from "@/lib/toolTrimScore";
import { findSimilarTools, functionalAffinity } from "@/lib/alternativesSimilarity";
import ToolFAQSection from "@/components/tool/ToolFAQSection";
import { getGuidesForTool } from "@/lib/toolGuides";
import { getStacksForTool } from "@/lib/toolStacks";
import { buildPricingDetail, isPricingDetailPilot } from "@/lib/toolPricingDetail";
import { ToolPricingAnswer, ToolPricingExtras } from "@/components/tool/ToolPricingDetail";
import { hasIntentPilot, ToolIntentPilot } from "@/components/tool/ToolIntentPilot";
import ToolJsonLd from "@/components/tool/ToolJsonLd";
import PinToolButton from "@/components/PinToolButton";
import StickyDecisionCard from "@/components/tool/StickyDecisionCard";
import { toolPriceLine } from "@/lib/toolPriceLine";
import ToolExplorePanel from "@/components/tool/ToolExplorePanel";
import ToolStackOverlapNote from "@/components/tool/ToolStackOverlapNote";
import toolAccents from "@/data/toolAccents.json";
import TapstitchDecision from "@/components/tool/TapstitchDecision";
import { affiliateDisclosureText, isAffiliateDestination, lienAvecCommission, relPourLienOutil, safeExternalUrl, safeUntrackedSource } from "@/lib/externalLink";
import { splitRatingEvidence, collectRatingSources } from "@/lib/ratingEvidence";
import { hasEditorialSubstance } from "@/lib/editorialSubstance";
import { toolPageHeadingSuffix, toolSeoDescription, toolSeoTitle, type ToolSeoPage } from "@/lib/toolSeo";
import { toolDisplayPrice, resolveToolAlternatives } from "@/lib/toolSchema";
import { getExplorerHref } from "@/lib/toolExploration";

/* ─────────────────────────────────────────────────────────────────────────────
   ToolDetailPage — editorial redesign
   - Left: scrollable main content (tab sections)
   - Right: sticky StickyDecisionCard
   - Hero: large tool name + short description + metadata row
───────────────────────────────────────────────────────────────────────────── */

/** ToolTrim's words (one request, our view) for the tool's first server with a sheet. */
const AGENT_ADVICE = agentAdviceData as Record<string, Advice>;
const agentAdvice = (access: { servers: { mcpSlug?: string }[] }) => {
  const slug = access.servers.find((server) => server.mcpSlug)?.mcpSlug;
  return slug ? AGENT_ADVICE[slug] : undefined;
};

function splitUseCase(value: string): { title: string; detail?: string } {
  const separators = [" : ", ": ", " qui veut ", " that wants ", " avec ", " with "];
  for (const separator of separators) {
    const index = value.toLowerCase().indexOf(separator.toLowerCase());
    if (index <= 0) continue;
    const title = value.slice(0, index).trim();
    const rawDetail = value.slice(index + separator.length).trim();
    if (!rawDetail) break;
    return {
      title,
      detail: rawDetail.charAt(0).toUpperCase() + rawDetail.slice(1),
    };
  }
  return { title: value };
}

export type ToolDetailSubPage = "presentation" | "prix" | "alternatives" | "faq" | "avis";
export type ToolDetailPresentationProps = {
  tool: Tool | null;
  tools: ToolSummary[];
  categories: Category[];
  lang: Lang;
  currency: Currency;
  subPage?: ToolDetailSubPage;
  loading?: boolean;
  /** Controlled entry is private by default. Only the route loader opts into public effects. */
  privateMode?: boolean;
  editing?: CatalogEditingPresentation;
  authorMode?: boolean;
  previewMode?: boolean;
};

const ToolDetailPage = () => {
  const { lang } = useLang();
  const { currency } = useCurrency();
  const { slug } = useParams();
  const { tool, loading } = useToolBySlug(slug);
  const { tools } = useToolSummaries();
  const { categories } = useCategories();
  return <ToolDetailPresentation tool={tool} tools={tools} categories={categories}
    lang={lang} currency={currency} loading={loading} privateMode={false} />;
};

/** The single fiche JSX, shared by public routes/prerender and controlled drafts. */
export function ToolDetailPresentation(props: ToolDetailPresentationProps) {
  return <LangContext.Provider value={{ lang: props.lang, prefix: `/${props.lang}`, t: (fr, en) => props.lang === "en" ? en : fr }}>
    <CurrencyContext.Provider value={{ currency: props.currency, setCurrency: () => undefined, toggleCurrency: () => undefined }}>
      <ToolDetailPresentationContent {...props} />
    </CurrencyContext.Provider>
  </LangContext.Provider>;
}
function ToolDetailPresentationContent({ tool, tools, categories, lang, currency,
  subPage: controlledSubPage, loading = false, privateMode = true, editing, authorMode = false, previewMode = false,
}: ToolDetailPresentationProps) {
  const t = (fr: string, en: string) => lang === "en" ? en : fr;
  const prefix = `/${lang}`;
  const { slug } = useParams();
  const location = useLocation();
  // The reader's assistant (shared with the agents section): named first in « Avec votre assistant ».
  const [agentAssistant] = useAgentAssistant();
  const heroRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  // Compact bars: armed once the hero actions have scrolled out of view.
  // Desktop shows a slim sticky bar (identity + the two actions) on top of a
  // hero that never changes size, so nothing jumps. Mobile shows its bottom
  // bar only while the shell chrome is hidden (reading), in place of the
  // bottom tabs, which come back on scroll up.
  const [actionBarArmed, setActionBarArmed] = useState(false);

  // Normalize trailing slashes so prerendered URLs and client-side routing
  // resolve to the same intent page (`/prix` and `/prix/`, for example).
  const normalizedPathname = location.pathname.replace(/\/+$/, "");
  const pathEnd = normalizedPathname.split("/").pop() || "";
  const subPage: ToolDetailSubPage = controlledSubPage ?? (
    pathEnd === "prix" || pathEnd === "pricing" ? "prix"
    : pathEnd === "alternatives" ? "alternatives"
    : pathEnd === "faq" ? "faq"
    : pathEnd === "avis" || pathEnd === "reviews" ? "avis"
    : "presentation");
  const headingSuffix = toolPageHeadingSuffix(subPage === "faq" ? "presentation" : subPage, lang);

  /* ── SEO ── */
  useEffect(() => {
    if (privateMode || !tool) return;
    // Same builders as the prerender (src/lib/toolSeo.ts): the tab title and
    // the description must not change once the page hydrates.
    // /faq permanently redirects to the fiche (vercel.json): same tags.
    const seoPage: ToolSeoPage = subPage === "faq" ? "presentation" : subPage;
    const year = new Date().getFullYear();
    const baseSlug = tool.slug || tool.id;
    const seoTitle = toolSeoTitle(tool, seoPage, lang, year);
    const seoDesc = toolSeoDescription(tool, seoPage, lang, year);
    const canonicalSuffix =
      seoPage === "prix" ? (lang === "en" ? "/pricing" : "/prix") :
      seoPage === "avis" ? (lang === "en" ? "/reviews" : "/avis") :
      seoPage === "alternatives" ? "/alternatives" :
      "";
    const canonicalPath = `/${lang}/tool/${baseSlug}${canonicalSuffix}`;
    const canonicalUrl = `${SEO_BASE}${canonicalPath}`;

    setSeoTags({ title: seoTitle, description: seoDesc, url: canonicalUrl, locale: lang === "fr" ? "fr_FR" : "en_US" });
    // Le prerendu conditionne deja cette balise a une vraie date de
    // verification. Le client la posait toujours, avec un repli code en dur :
    // le HTML servi et le DOM apres hydratation annoncaient donc deux choses
    // differentes, et la seconde etait fausse.
    if (tool.pricing_v5?.verified_on) setMeta("article:modified_time", tool.pricing_v5.verified_on);
    setHreflang(canonicalPath);
    // Same list as the prerender: a thin sub-page stays reachable, out of the index.
    if (seoPage !== "presentation" && !isToolSubpageIndexable(lang, baseSlug, seoPage)) setNoindex();
    return () => cleanupSeo([]);
  }, [tool, lang, subPage, privateMode]);

  /* ── Tous les hooks doivent être déclarés AVANT les returns conditionnels ──
     (Rules of Hooks — sinon React error #300/#310 en concurrent mode)        */


  // Soft reveal on scroll: sections rise a few pixels as they come into
  // view. Content stays visible without JS (crawlers, prerender): the page
  // only opts in once mounted, and reduced-motion users get no animation.
  useEffect(() => {
    if (privateMode) return;
    const body = scrollBodyRef.current;
    if (!body || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = Array.from(body.children) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    // A section already on screen (the hero and the tabs after a tab switch) shows at once: both classes land in the
    // same frame, so nothing moves under the pointer. Only the sections further down rise as they come into view.
    const fold = window.innerHeight * 0.92;
    targets.forEach((target) => {
      target.classList.add("td-reveal");
      const box = target.getBoundingClientRect();
      if (box.top < fold && box.bottom > 0) target.classList.add("is-revealed");
      else observer.observe(target);
    });
    return () => {
      observer.disconnect();
      targets.forEach((target) => target.classList.remove("td-reveal", "is-revealed"));
    };
  }, [tool?.slug, lang, loading, subPage, privateMode]);

  // Re-run once loading ends: while the tool loads, the page renders a
  // spinner and the hero does not exist yet, so the observer would never
  // attach and the bars would never show.
  useEffect(() => {
    if (privateMode) return;
    setActionBarArmed(false);
    // The bars take over once the in-page tabs have left the screen, so the two
    // tab rows are never visible together.
    // On mobile the tabs stick under the top bar and never leave the screen,
    // so the bottom bar follows the hero buttons it repeats instead.
    const mobile = window.matchMedia("(max-width: 640px)").matches;
    const heroActions = heroRef.current?.querySelector(".td-hero-actions");
    const strip = (mobile ? heroActions : document.querySelector(".td-scroll-body > .td-tool-subnav")) ?? heroActions;
    if (!strip || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setActionBarArmed(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(strip);
    return () => observer.disconnect();
  }, [tool?.slug, lang, loading, subPage, privateMode]);

  // On the overview every section is on the page: the tabs follow the section
  // being read instead of staying on "Overview". Subpages keep their own tab.
  const [sectionInView, setSectionInView] = useState("presentation");
  useEffect(() => {
    if (privateMode) return;
    setSectionInView("presentation");
    if (subPage !== "presentation" || loading) return;
    const ids = ["prix", "alternatives", "avis", "faq"];
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = "presentation";
      for (const id of ids) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line) current = id;
      }
      setSectionInView(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    // Capture: the page may scroll inside the app shell, not the window.
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    update();
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      if (frame) cancelAnimationFrame(frame);
    };
  }, [tool?.slug, lang, loading, subPage, privateMode]);


  /* ── Loading / not found ── */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!tool) return <section className="td-section" role="status">
    <h1 className="td-title">{t("Fiche indisponible", "Listing unavailable")}</h1>
    <p>{t("La fiche n’a pas pu être chargée. Réessayez sans perdre votre recherche.", "The listing could not be loaded. Retry without losing your search.")}</p>
    <a href={location.pathname} className="td-hero-site-link">{t("Réessayer", "Try again")}</a>
    <Link to={`${prefix}/search?q=${encodeURIComponent(slug || "")}`}>{t("Revenir à la recherche", "Back to search")}</Link>
  </section>;

  /* ── Derived values ── */
  const category   = categories.find((c: any) => c.id === tool.categoryId);
  const tutorials = getToolTutorials(tool.slug || tool.id);
  // Même résolution que le prérendu (src/lib/toolSchema.ts) : la FAQ et le
  // balisage doivent citer les mêmes alternatives.
  const alternatives = resolveToolAlternatives(tool, tools);
  // Whether the "Alternatives" section/pill has anything to show at all —
  // curated/cover-overlap alternatives above, OR a same-cluster substitute
  // that clears the similarity gate, OR a featured head-to-head comparison.
  // Drives both the pill nav (hide the tab) and the section itself (don't
  // render a heading + intro paragraph above nothing).
  const clusterTools = (tool as any).substitution_cluster_v2
    ? findSimilarTools(
        tool,
        tools.filter((ct: any) => ct.substitution_cluster_v2 === (tool as any).substitution_cluster_v2 && ct.id !== tool.id),
      ).slice(0, 6)
    : [];

  // Voisinage de categorie, servi uniquement quand aucun substitut direct
  // n'existe.
  //
  // 525 pages /alternatives sur 1074 ne contenaient aucun bloc : le titre
  // promettait « Meilleures alternatives à X » et la page n'en citait aucune.
  // C'est la deuxieme famille du site en clics et la seule ou une demande
  // mesuree faisait face a une offre vide.
  //
  // La cause est en amont du score : 40 % des outils n'ont pas de cluster de
  // substitution, et 19 % n'ont pas de `verticals`, or la similarite est le
  // produit de deux indices de Jaccard, qu'un ensemble vide annule. Remplir ces
  // champs est le vrai correctif, suivi a part.
  //
  // Le libelle compte autant que la liste. Un audit externe avait trouve des
  // outils d'assurance sante presentes comme « substituables directement » a
  // Asana. On n'affirme donc pas la substituabilite ici : on propose un
  // voisinage de categorie, et on le dit.
  // La categorie seule ne suffit pas a qualifier un voisin : « creation »
  // compte 226 outils, et un classement par note y proposait FLUX AI et
  // Grammarly en face d'Ableton Live. Le recouvrement des besoins fonctionnels
  // fait le tri, et il est le seul champ renseigne sur 100 % du catalogue,
  // contrairement a `verticals`. Sur le meme exemple il remonte Logic Pro et
  // Pro Tools a 1,00, Audacity a 0,40, et ecarte Grammarly a 0.
  const sameCategoryTools = (alternatives.length > 0 || clusterTools.length > 0)
    ? []
    : tools
        .filter((ct: any) => ct.categoryId && ct.categoryId === (tool as any).categoryId && ct.id !== tool.id)
        .map((ct: any) => ({ ct, affinity: functionalAffinity(tool, ct) }))
        .filter((x) => x.affinity > 0)
        .sort((a, b) => b.affinity - a.affinity || String(a.ct.name).localeCompare(String(b.ct.name)))
        // One shared generic need ("creator-workflow") put Adcreative AI next
        // to Acast. A neighbour must share a real part of the needs, and stay
        // within half of the best neighbour's score. Catalogue-wide this
        // empties 3 lists, which fall back to the exploration link below.
        .filter((x, _i, ranked) => x.affinity >= 0.25 && x.affinity >= ranked[0].affinity * 0.5)
        .slice(0, 6)
        .map((x) => x.ct);

  const hasFeaturedComparison = FEATURED_COMPARISONS.some(
    (c: any) => c.toolA === (tool.slug || tool.id) || c.toolB === (tool.slug || tool.id),
  );

  // 105 fiches n'ont aucun voisin partageant un besoin fonctionnel, et leur
  // page /alternatives restait entierement vide sous un titre qui promettait
  // « Meilleures alternatives a X ».
  //
  // Ce n'est pas l'algorithme, c'est la taxonomie : 309 des 573 besoins
  // fonctionnels du catalogue ne sont portes que par un seul outil. Relacher
  // la comparaison au niveau des mots du tag remplirait une soixantaine de ces
  // pages, mais proposerait DocuSign et Ironclad en face de Google Docs, qui
  // est classe a tort dans `legal-contracts` : la relaxation amplifierait
  // l'erreur de classement au lieu de la reveler. Une page vide vaut mieux
  // qu'une page sure d'elle et fausse.
  //
  // On sort donc du cul-de-sac sans rien affirmer : la page renvoie vers
  // l'exploration de voisinage, qui existe deja et qui dit exactement ce
  // qu'elle fait.
  const showExplorationFallback = alternatives.length === 0
    && clusterTools.length === 0
    && sameCategoryTools.length === 0
    && !hasFeaturedComparison;

  // Toujours vrai depuis que la retombee ci-dessus couvre le cas vide. La
  // constante est gardee explicite parce qu'elle pilote aussi l'onglet de la
  // barre de navigation : si la retombee disparait un jour, l'onglet doit
  // redevenir conditionnel plutot que de pointer vers une page vide.
  const hasAlternativesContent = true;

  // App Store style "you might also like" list: real logo, name and the
  // tool's one-line pitch, instead of name-only chips with 18px logos.
  // The entry price as the card's tag: « Gratuit » (green) when a real free tier exists, else « Dès X/mois », or
  // the plan of a one-time licence. Nothing when the price is unknown.
  const alternativePrice = (alt: any): { label: string; free?: boolean } | undefined => {
    const fr = lang !== "en";
    if (hasGenuineFreeTier(alt.pricing?.free)) return { label: t("Gratuit", "Free"), free: true };
    const presentation = getToolPresentation(alt, fr ? "fr" : "en");
    if (alt.pricing_v5?.compare_plan_kind === "one_time") return presentation.planLabel ? { label: presentation.planLabel } : undefined;
    if (presentation.monthlyPrice > 0) {
      const amount = formatToolPrice(alt, presentation.monthlyPrice, fr ? "EUR" : "USD", fr ? "fr" : "en").text;
      return { label: t(`Dès ${amount}/mois`, `From ${amount}/mo`) };
    }
    return undefined;
  };
  const renderAltShelf = (list: any[]) => (
    <ul className="td-alt-shelf">
      {list.map((ct: any) => {
        const pitch = lang === "en" ? (ct.shortDescriptionEn || ct.shortDescription) : ct.shortDescription;
        return (
          <li key={ct.id}>
            <Link to={`${prefix}/tool/${ct.slug || ct.id}`} className="td-alt-shelf-item" onClick={() => trackAlternative(ct.slug || ct.id, "alternatives_shelf")}>
              <ToolLogo tool={ct} size={44} className="td-alt-shelf-logo" />
              <span className="td-alt-shelf-copy">
                <span className="td-alt-shelf-name">{ct.name}</span>
                {pitch && <span className="td-alt-shelf-pitch">{pitch}</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
  // Sub-pages were linked only from their own fiche. The pricing and
  // alternatives sub-pages now link the same sub-page of each alternative,
  // anchored on the tool's name (« 1Password pricing »), and each other.
  const renderSubpageLinks = (kind: "prix" | "alternatives") => {
    const pricingSegment = lang === "en" ? "pricing" : "prix";
    const others = alternatives.slice(0, 5);
    if (!others.length) return null;
    return (
      <div className="td-subs td-subpage-links">
        <h3 className="td-subtitle">
          {kind === "prix" ? t("Comparer les prix", "Compare pricing") : t("Prix des alternatives", "Alternatives pricing")}
        </h3>
        <div className="td-chips">
          {others.map((alt: any) => (
            <Link key={alt.id} to={`${prefix}/tool/${alt.slug || alt.id}/${pricingSegment}`} className="td-chip">
              {t(`Prix de ${alt.name}`, `${alt.name} pricing`)}
            </Link>
          ))}
          {kind === "prix"
            ? <Link to={`${prefix}/tool/${tool.slug || tool.id}/alternatives`} className="td-chip">{t(`Alternatives à ${tool.name}`, `${tool.name} alternatives`)}</Link>
            : <Link to={`${prefix}/tool/${tool.slug || tool.id}/${pricingSegment}`} className="td-chip">{t(`Prix de ${tool.name}`, `${tool.name} pricing`)}</Link>}
        </div>
      </div>
    );
  };
  // Même résolution que le prérendu (src/lib/toolSchema.ts) : évite que la FAQ
  // client et la FAQ prérendue n'affichent pas le même prix de référence.
  const displayPrice  = toolDisplayPrice(tool, lang);
  // Pas de date de repli. Elle valait « 2026-03-29 » et s'affichait comme
  // « Dernière vérification » sur les 325 fiches sans `pricing_v5`, soit 644
  // pages, en plus d'alimenter le `dateModified` des données structurées et la
  // réponse FAQ « Prix vérifié le… ». Une vérification qui n'a pas eu lieu ne
  // se date pas : ToolTrim vend précisément la fiabilité du tarif.
  const verifiedOn    = tool.pricing_v5?.verified_on || null;
  const sourceDomain  = tool.pricing_v5?.source_domain;
  const domain        = getDomainFromUrl(tool.websiteUrl) || getToolDomain(tool);
  const safeAffiliateUrl = safeExternalUrl(tool.affiliateLink);
  const safeWebsiteUrl = safeExternalUrl(tool.websiteUrl);
  const primaryCtaUrl = (privateMode ? safeAffiliateUrl : resolveAwinPlacement({
    slug: tool.slug || tool.id, lang, context: 'fiche', fallback: safeAffiliateUrl,
  })) || safeWebsiteUrl;
  // lienAvecCommission also catches a sheet whose only recorded site is its referral link (Prezi, Landingi, LearnWorlds).
  const primaryIsAffiliate = isAffiliateDestination(primaryCtaUrl, safeAffiliateUrl, safeWebsiteUrl) || lienAvecCommission(primaryCtaUrl);
  const earlyAffiliateDisclosure = !privateMode && !authorMode && primaryIsAffiliate && (tool.slug || tool.id) === "getresponse";
  const officialWebsiteUrl = safeUntrackedSource(safeWebsiteUrl, safeAffiliateUrl, safeWebsiteUrl);
  const isFree        = displayPrice === 0 && !tool.pricing?.paid;
  const primaryCtaLabel = tool.slug === "tapstitch" ? t("Créer mon premier produit", "Create my first product") : (lang === "en" ? tool.affiliateCtaLabelEn : tool.affiliateCtaLabelFr) || t(`Visiter ${tool.name}`, `Visit ${tool.name}`);
  // The bottom bar already names the tool next to its logo: its button only
  // needs the action, so the name keeps the room (custom labels stay as set).
  const mobileCtaLabel = tool.slug !== "tapstitch" && !(lang === "en" ? tool.affiliateCtaLabelEn : tool.affiliateCtaLabelFr)
    ? t("Visiter le site", "Visit site")
    : primaryCtaLabel;
  const trackOutbound = (location: string, label: string, href = primaryCtaUrl, declaredAffiliate = safeAffiliateUrl) => {
    if (privateMode || !href) return;
    trackToolOutboundClick({ href, toolSlug: tool.slug || tool.id, lang, location, label,
      isAffiliate: isAffiliateDestination(href, declaredAffiliate, safeWebsiteUrl) });
  };
  const trackAlternative = (to: string, source: string) => !privateMode && trackEvent("alternative_click", { tool_slug: tool.slug || tool.id, to_slug: to, source });
  const hasFreeplan   = hasGenuineFreeTier(tool.pricing?.free);
  // Was `!!(tool.pricing?.free && tool.pricing?.paid)` — pure truthiness,
  // so a free field describing the ABSENCE of a free plan ("Pas de plan
  // gratuit permanent : essai de 14 jours") still counted as "Freemium"
  // since the string itself is non-empty. Reuse hasFreeplan's semantic
  // check instead.
  const isFreemium    = hasFreeplan && !!tool.pricing?.paid;
  const catName       = stripLeadingEmoji(category?.name, category?.id || "");
  const catNameEn     = stripLeadingEmoji(category?.nameEn, catName);

  const toolType = (tool as any).tool_type as string;

  /* Shared card props */
  const cardProps = { tool, prefix, t, alternatives };
  // Pas de retombee sur le francais : une fiche anglaise sans texte anglais
  // n'affiche pas le bloc plutot que de servir du francais.
  const editorialLongDesc = lang === "en"
    ? ((tool as any).longDescriptionEn || "")
    : ((tool as any).longDescription || "");
  const hasEditorialIntro = hasEditorialSubstance(editorialLongDesc);
  const editorialParas = hasEditorialIntro
    ? editorialLongDesc.split(/\n\n+/).map((p: string) => p.trim()).filter(Boolean)
    : [];
  const editorialOverview = resolveToolOverview(tool, lang);
  // Le bloc "Comprendre X" ne porte pas que le paragraphe d'intro : il porte
  // aussi les cas d'usage, les fonctionnalites et l'audience. Le conditionner
  // au seul paragraphe masquait ces trois sous-blocs sur 143 fiches, alors que
  // 142 d'entre elles declarent des fonctionnalites et une audience. On ouvre
  // donc la section des qu'un de ses contenus existe, et le paragraphe reste
  // conditionne a sa propre substance.
  const hasEditorialFacts =
    editorialOverview.useCases.length > 0 ||
    (tool as any).covers?.length > 0 ||
    (tool as any).functional_needs?.length > 0 ||
    (tool as any).relevantFor?.length > 0 ||
    (tool as any).verticals?.length > 0;
  const showEditorialOverview = !!editing || hasEditorialIntro || hasEditorialFacts;
  const isPresentation = subPage === "presentation";
  const intentPilot = !privateMode && !editing && !authorMode && !previewMode && hasIntentPilot(tool);
  const showAnalysis = !!editing || isPresentation || (subPage === "avis" && !intentPilot);
  const showPricing = !!editing || isPresentation || subPage === "prix";
  const showAlternatives = !!editing || isPresentation || subPage === "alternatives";
  const showDeepDive = !!editing || isPresentation;
  const showReview = !!editing || isPresentation || subPage === "avis";
  const showFaq = isPresentation || subPage === "faq";
  const relatedGuides = getGuidesForTool(tool.slug || tool.id, lang);
  const relatedStacks = getStacksForTool(tool.slug || tool.id, lang);
  // Pricing sub-page pilot: what the fiche does not carry (answer, per-seat
  // cost, pricing FAQ), from the verified grid only.
  const pricingDetail = subPage === "prix" && isPricingDetailPilot(tool) ? buildPricingDetail(tool, lang) : null;
  const baseToolPath = `${prefix}/tool/${tool.slug || tool.id}`;
  const mobileBarPrice = toolPriceLine(tool, lang, t).priceLine;
  // Accent colour drawn from the tool's logo (scripts/gen-tool-accents.mjs);
  // a black, white or grey logo has none and the page stays neutral.
  const toolAccent = (toolAccents as Record<string, string>)[tool.slug || tool.id] || null;
  const subpageLinks = [
    { key: "presentation", label: t("Vue d’ensemble", "Overview"), to: baseToolPath },
    { key: "prix", label: t("Prix", "Pricing"), to: `${baseToolPath}/${lang === "en" ? "pricing" : "prix"}` },
    ...(hasAlternativesContent ? [{ key: "alternatives", label: t("Alternatives", "Alternatives"), to: `${baseToolPath}/alternatives` }] : []),
    { key: "avis", label: "Verdict", to: `${baseToolPath}/${lang === "en" ? "reviews" : "avis"}` },
    // /faq is a dead route (vercel.json redirects it back to the fiche to
    // avoid duplicate-content pages), and the FAQ block already renders on
    // the overview tab — link straight to its anchor instead of a URL that
    // bounces the visitor right back to where they started.
    { key: "faq", label: "FAQ", to: `${baseToolPath}#faq` },
  ];
  const activeTab = isPresentation ? sectionInView : subPage;
  const subpageBreadcrumbLabel = subPage === "prix"
    ? t("Prix", "Pricing")
    : subPage === "alternatives"
    ? t("Alternatives", "Alternatives")
    : subPage === "avis"
    ? t("Avis", "Reviews")
    : subPage === "faq"
    ? "FAQ"
    : null;

  const DescriptionTag = editing ? "div" : "p";
  const HeroTitle = authorMode ? "div" : "h1";
  return (
    <article
      className={cn("min-h-screen td-tool-page", privateMode && editing?.layout.privateFiche)}
      style={toolAccent ? ({ "--tool-accent": toolAccent } as React.CSSProperties) : undefined}
      data-private-fiche={privateMode || undefined}
      onClickCapture={privateMode ? (event) => { if ((event.target as Element).closest("a")) { event.preventDefault(); event.stopPropagation(); } } : undefined}
      onContextMenuCapture={privateMode ? (event) => { if ((event.target as Element).closest("a")) event.preventDefault(); } : undefined}
      onDragStartCapture={privateMode ? (event) => { if ((event.target as Element).closest("a")) event.preventDefault(); } : undefined}
      onAuxClickCapture={privateMode ? (event) => { if ((event.target as Element).closest("a")) { event.preventDefault(); event.stopPropagation(); } } : undefined}
      itemScope
      itemType="https://schema.org/WebPage"
    >
      {!privateMode && <ToolJsonLd
        tool={tool} category={category} displayPrice={displayPrice}
        verifiedOn={verifiedOn} alternatives={alternatives} lang={lang}
        includeFaq={subPage === "faq" || subPage === "presentation"}
        canonicalUrl={`https://tooltrim.com/${lang}/tool/${tool.slug || tool.id}${
          subPage === "prix" ? (lang === "en" ? "/pricing" : "/prix") :
          subPage === "alternatives" ? "/alternatives" :
          subPage === "avis" ? (lang === "en" ? "/reviews" : "/avis") :
          subPage === "faq" ? "/faq" : ""
        }`}
      />}

      {/* ══════════════════════════════════════════════════════════
          HERO — tool identity & positioning
      ══════════════════════════════════════════════════════════ */}
      {/* Local nav, modelled on apple.com (measured 2 Oct 2026). It slides in
          once the hero actions scroll out of view (no duplicate at the top of
          the page), frosted glass, hairline. Logo and name (links back to the
          overview) on the left; page links, "Add to my stack" as a link and
          one small button on the right. The current page is marked in ToolTrim
          blue to help find your way. */}
      {!authorMode && !previewMode && primaryCtaUrl && (
        <>
          <div className="td-localnav-anchor">
          <nav
            className={`td-localnav${actionBarArmed ? " is-visible" : ""}`}
            aria-label={t(`Fiche ${tool.name}`, `${tool.name} page`)}
            {...(actionBarArmed ? {} : { inert: "" } as Record<string, string>)}
          >
            <div className="td-container td-localnav-inner">
              <Link to={baseToolPath} className="td-localnav-title">
                <span className="td-localnav-logo"><ToolLogo tool={tool} size={28} /></span>
                <span>{tool.name}</span>
              </Link>
              <ul className="td-localnav-links">
                {subpageLinks.map((item) => (
                  <li key={item.key}>
                    <Link to={item.to} aria-current={activeTab === item.key ? (isPresentation && item.key !== "presentation" ? "location" : "page") : undefined}>{item.label}</Link>
                  </li>
                ))}
                <li className="td-localnav-pin">
                  {!privateMode && <PinToolButton slug={tool.slug || tool.id} label={tool.name} t={t} labelMode="full" flyFrom=".td-hero-logo" />}
                </li>
              </ul>
              <a
                href={primaryCtaUrl}
                target="_blank"
                rel={relPourLienOutil(primaryCtaUrl, tool.affiliateLink, tool.websiteUrl)}
                className="td-localnav-cta"
                aria-describedby={primaryIsAffiliate ? "tool-affiliate-disclosure" : undefined}
                onClick={() => trackOutbound("tool_local_nav", "visit_tool")}
              >
                {primaryCtaLabel}
              </a>
            </div>
          </nav>
          </div>
        </>
      )}

      <div className="td-container">
        {!authorMode && !previewMode && <div className="td-page-breadcrumb">
          <Breadcrumb items={[
            { label: t("Outils", "Tools"), href: `${prefix}/tools` },
            ...(category ? [{
              label: lang === "fr" ? catName : (catNameEn || catName),
              href: `${prefix}/category/${category.slug}`,
            }] : []),
            ...(subpageBreadcrumbLabel
              ? [{ label: tool.name, href: baseToolPath }, { label: subpageBreadcrumbLabel }]
              : [{ label: tool.name }]),
          ]} includeSchema={false} />
        </div>}

        <div className={cn("td-body-grid td-page-grid", authorMode && editing?.layout.authorGrid)}>

          {/* ── MAIN COLUMN (left): hero identity + sections ── */}
          <article className="td-main">

            {/* Hero identity — editorial identity first, supporting OG visual
                below. The product logo remains associated with its name in
                both the expanded and compact sticky states. */}
            <div ref={heroRef} className="td-hero">
            {(() => {
              // Keep the hero factual. The verdict belongs to the decision
              // card and to the analysis below, so repeating it here made the
              // first screen say the same thing three times.
              return (
                <>
                  <div className={cn("td-hero-card", editing?.layout.heroCard)}>
                    <div className="td-hero-heading">
                      <div className="td-hero-identity-grid">
                        <span className="td-hero-logo" aria-hidden="true">
                          <ToolLogo tool={tool} size={56} className="td-hero-logo-image" />
                        </span>

                        <div className="td-hero-name-block">
                          <div className="td-hero-title-row">
                            <HeroTitle className="td-hero-h1">
                              {editing ? editing.field(["name"], tool.name) : tool.name}
                              {/* Sub-pages say what they are about: "NordPass pricing". */}
                              {headingSuffix ? <span className="td-hero-h1-page">{headingSuffix}</span> : null}
                            </HeroTitle>
                            {!authorMode && tool.promoCode && <span className="td-hero-promo" aria-label={t(`Code de réduction ${tool.promoCode}, ${tool.promoDescriptionFr || ""}`, `Discount code ${tool.promoCode}, ${tool.promoDescriptionEn || ""}`)}>
                              <span className="td-hero-promo-label">{t(tool.promoDescriptionFr || "", tool.promoDescriptionEn || "")}</span>
                              <strong className="td-hero-promo-code">{tool.promoCode}</strong>
                            </span>}
                          </div>
                          {earlyAffiliateDisclosure && <small id="tool-affiliate-disclosure" className="td-stack-note">{affiliateDisclosureText(lang, "getresponse")}</small>}
                          {(tool.shortDescription || editing) && (
                            <DescriptionTag className="td-hero-desc">
                              {editing ? editing.field([lang === "en" ? "shortDescriptionEn" : "shortDescription"], t(tool.shortDescription, (tool as any).shortDescriptionEn || tool.shortDescription)) : t(tool.shortDescription, (tool as any).shortDescriptionEn || tool.shortDescription)}
                            </DescriptionTag>
                          )}
                        </div>

                        {editing?.block([lang === "en" ? "shortDescription" : "shortDescriptionEn", "description", "descriptionEn", "tagline"], t("Présentation et traductions", "Presentation and translations"), { advanced: true, inHero: true })}
                        <div className="td-hero-actions">
                        {!authorMode && primaryCtaUrl && <a
                          href={primaryCtaUrl}
                          target="_blank"
                          rel={relPourLienOutil(primaryCtaUrl, tool.affiliateLink, tool.websiteUrl)}
                          className="td-hero-site-link"
                          aria-describedby={primaryIsAffiliate ? "tool-affiliate-disclosure" : undefined}
                          onClick={() => trackOutbound("tool_hero", "visit_tool")}
                        >
                          {primaryCtaLabel}
                          <ExternalLink aria-hidden />
                        </a>}
                        {!privateMode && <PinToolButton slug={tool.slug || tool.id} label={tool.name} t={t} labelMode="full" flyFrom=".td-hero-logo" />}
                        </div>
                        {!authorMode && primaryIsAffiliate && !earlyAffiliateDisclosure && <small id="tool-affiliate-disclosure" className="td-stack-note">{affiliateDisclosureText(lang, tool.slug || tool.id)}</small>}
                        {!privateMode && <ToolStackOverlapNote tool={tool} prefix={prefix} lang={lang} t={t} />}
                      </div>

                    </div>
                  </div>
                  {!authorMode && <div className="td-sidebar-mobile td-opening-verdict">
                    <StickyDecisionCard {...cardProps} section="verdict" />
                  </div>}


                </>
              );
            })()}

            </div>
            {/* end hero identity */}

            <div ref={scrollBodyRef} className="td-scroll-body">

            {!authorMode && showAnalysis && (() => {
              const curatedMedia = getToolMediaImages(tool.slug || tool.id);
              const cover = tool.ogImageUrl ?? (tool as any).og_image_url;
              const blockedCover = isToolCoverBlocked({ ...tool, ogImageUrl: cover }) ? cover : null;
              const images = [...new Set([
                cover,
                ...(tool.galleryImages ?? (tool as any).gallery_images ?? []),
                ...curatedMedia.map((image) => image.src),
              ].filter((url): url is string => !!url && url !== blockedCover))];
              const imageAlts = images.map((src) => {
                const curated = curatedMedia.find((image) => image.src === src);
                return curated ? (lang === "en" ? curated.altEn : curated.altFr) : "";
              });
              return images.length > 0 || tutorials.length > 0 ? (
                <div className="td-hero-media">
                  <ToolGallery images={images} imageAlts={imageAlts} videos={tutorials} toolName={tool.name} lang={lang} variant="hero" disableVideoPlayback={previewMode} />
                </div>
              ) : null;
            })()}

            {editing && <section className="td-section">
              {editing.block(["logo", "ogImageUrl", "galleryImages"], t("Images de la fiche", "Listing images"), { advanced: true })}
              {editing.note(t(`Le rendu combine la couverture et la galerie du catalogue avec ${getToolMediaImages(tool.slug || tool.id).length} média(s) de la sélection éditoriale. Les corrections de logos et les images de secours publiques restent applicables. Modifier une URL n’ajoute pas de fichier ; aucun téléversement n’est proposé.`, `The display combines catalogue cover and gallery URLs with ${getToolMediaImages(tool.slug || tool.id).length} curated media item(s). Public logo corrections and fallback images still apply. Editing a URL does not upload a file; uploads are not supported.`))}
            </section>}

            {!authorMode && !previewMode && <nav className="td-tool-subnav" aria-label={t(`Explorer la fiche ${tool.name}`, `Explore the ${tool.name} review`)}>
              {subpageLinks.map((item) => (
                <Link key={item.key} to={item.to} aria-current={activeTab === item.key ? (isPresentation && item.key !== "presentation" ? "location" : "page") : undefined}>
                  {item.label}
                </Link>
              ))}
            </nav>}

            {intentPilot && subPage === "avis" && <ToolIntentPilot tool={tool} lang={lang === "fr" ? "fr" : "en"} kind="review" basePath={baseToolPath} />}

            {/* Editorial overview: the reference layout is reproduced inside
                the content itself — analysis on the left, factual rail on the
                right. The global sticky decision card remains action-only. */}
            {showAnalysis && showEditorialOverview && (
              <section className="td-editorial-overview">
                <div className="td-editorial-intro">
                  <header className="td-editorial-intro-head">
                    <span className="td-eyebrow">{t("À propos", "About")}</span>
                    <h2 className="td-editorial-intro-title">
                      {t("En pratique.", "In practice.")} <span className="tt-title-muted">{t(`Ce que ${tool.name} permet de faire.`, `What you can do with ${tool.name}.`)}</span>
                    </h2>
                  </header>
                  <div className="td-editorial-intro-copy">
                    {editing ? editing.field([lang === "en" ? "longDescriptionEn" : "longDescription"], editorialParas.join("\n\n")) : editorialParas.map((para: string, i: number) => (
                      <p key={i} className={i === 0 ? "td-analysis-lead" : "td-analysis-paragraph"}>
                        {para}
                      </p>
                    ))}
                    {(editorialOverview.useCases.length > 0 || editing) && (
                      <section className="td-editorial-intro-usecases">
                        <h3 className="td-eyebrow">{t("Usages concrets", "Practical uses")}</h3>
                        <div className="td-overview-group td-overview-group--uses">
                          {editing ? editing.field([lang === "en" ? "useCasesEn" : "useCases"]) : <ul>{editorialOverview.useCases.map((useCase: string) => {
                            const { title, detail } = splitUseCase(useCase);
                            return (
                              <li key={useCase}>
                                <Lightbulb size={15} aria-hidden />
                                <span>
                                  <strong>{title}</strong>
                                  {detail && <small>{detail}</small>}
                                </span>
                              </li>
                            );
                          })}</ul>}
                        </div>
                      </section>
                    )}
                    {((tool as any).covers?.length > 0 || (tool as any).functional_needs?.length > 0 || editing) && (
                      <section className="td-editorial-intro-features">
                        <h3 className="td-eyebrow">{t("Fonctionnalités et usages", "Features & use cases")}</h3>
                        {editing ? editing.block(["covers", "functional_needs"], t("Fonctionnalités et besoins", "Features and needs")) : <ToolFeaturesBlock
                          covers={(tool as any).covers || []}
                          functionalNeeds={(tool as any).functional_needs || []}
                          toolName={tool.name}
                          t={t}
                        />}
                      </section>
                    )}
                    {editing?.block([lang === "en" ? "longDescription" : "longDescriptionEn", lang === "en" ? "useCases" : "useCasesEn", "ia_use_case", "substitution_cluster_v2", "substitutable"], t("Autres usages et traductions", "Other uses and translations"), { advanced: true })}
                  </div>
                </div>

                <aside className="td-editorial-facts" aria-label={t(`Informations sur ${tool.name}`, `${tool.name} facts`)}>
                  <section className="td-editorial-fact-group">
                    <h3>{t("Pour qui", "Best for")}</h3>
                    {editing ? editing.block([lang === "en" ? "relevantForEn" : "relevantFor", "soloRelevance", "teamRelevance"], t("Pour qui", "Audience")) : <ToolAudienceBlock
                      relevantFor={(tool as any).relevantFor?.length > 0
                        ? (tool as any).relevantFor
                        : (tool as any).verticals?.length > 0
                          ? (tool as any).verticals
                          : ((tool as any).functional_needs || [])}
                      soloRelevance={tool.soloRelevance}
                      teamRelevance={tool.teamRelevance}
                      toolName={tool.name}
                      t={t}
                    />}
                  </section>

                  {editing?.block(["category", "tool_type", "personas", "verticals", lang === "en" ? "relevantFor" : "relevantForEn"], t("Classement et profils", "Classification and profiles"), { advanced: true })}
                  <dl className="td-editorial-fact-list">
                    <div>
                      <dt>{t("Prix", "Pricing")}</dt>
                      <dd>{formatPriceLabel(tool, displayPrice, t, currency, lang)}</dd>
                    </div>
                    {catName && category && (
                      <div>
                        <dt>{t("Catégorie", "Category")}</dt>
                        <dd>
                          {authorMode ? t(catName, catNameEn) : <Link className="td-editorial-fact-link" to={`${prefix}/category/${category.slug}`}>
                            {t(catName, catNameEn)}
                          </Link>}
                        </dd>
                      </div>
                    )}
                    {(tool as any).host_app && (
                      <div>
                        <dt>{t("Plateforme", "Platform")}</dt>
                        <dd>{tools.find((candidate: any) => candidate.slug === (tool as any).host_app)?.name || (tool as any).host_app}</dd>
                      </div>
                    )}
                    {verifiedOn && (
                      <div>
                        <dt>{t("Dernière vérification", "Last verified")}</dt>
                        <dd>{new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${verifiedOn}T00:00:00`))}</dd>
                      </div>
                    )}
                  </dl>

                  {!authorMode && officialWebsiteUrl && (
                    <section className="td-editorial-fact-group">
                      <h3>{t("Lien", "Link")}</h3>
                      <a className="td-editorial-official-link" href={officialWebsiteUrl} target="_blank" rel={relPourLienOutil(officialWebsiteUrl, tool.affiliateLink, tool.websiteUrl)} onClick={() => trackOutbound("tool_facts_rail", "official_website", officialWebsiteUrl)}>
                        <span>{t("Site officiel", "Official website")}</span>
                        <ExternalLink aria-hidden />
                      </a>
                    </section>
                  )}
                  {editing?.block(["websiteUrl", "affiliateLink", "affiliateCtaLabelFr", "affiliateCtaLabelEn", "affiliateDisclosureFr", "affiliateDisclosureEn", "promoCode", "promoDescriptionFr", "promoDescriptionEn"], t("Site, liens et offre commerciale", "Website, links and commercial offer"), { advanced: true })}
                </aside>
              </section>
            )}

            {/* Pros and cons, right after "About": an opinion on the tool before
                looking at its cost and at other tools. */}
            {showAnalysis && (
              <div className="td-subpage-content">
                {(() => {
                  const ov = resolveToolOverview(tool, lang);
                  if (!ov.pros.length && !ov.cons.length && !ov.useCases.length) return null;
                  return (
                    <>
                      {!showEditorialOverview && ov.useCases.length > 0 && (
                        <div className="td-section td-tool-overview td-tool-overview--uses">
                          <h2 className="td-eyebrow">{t("Usages concrets", "Practical uses")}</h2>
                          <section className="td-overview-group td-overview-group--uses">
                            <ul>{ov.useCases.map((useCase: string) => {
                              const { title, detail } = splitUseCase(useCase);
                              return (
                                <li key={useCase}>
                                  <Lightbulb size={15} aria-hidden />
                                  <span>
                                    <strong>{title}</strong>
                                    {detail && <small>{detail}</small>}
                                  </span>
                                </li>
                              );
                            })}</ul>
                          </section>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}

            {/* « Avec votre assistant » (step 8b, 18/11/2026): a fact of the decision, right after what the tool is for and
                before the decision flow; a card of the system, verified with the vendor. Absent: not checked, nothing. */}
            {showAnalysis && !authorMode && tool.agentAccess && (
              <div className="td-section" id="assistant-ia">
                <AgentAccess
                  access={tool.agentAccess} lang={lang === "en" ? "en" : "fr"} toolName={tool.name} assistant={agentAssistant}
                  advice={agentAdvice(tool.agentAccess)}
                  onCopyRequest={() => trackEvent("copy_request", { server_slug: tool.agentAccess?.servers.find((server) => server.mcpSlug)?.mcpSlug, situation: 1, placement: "tool_page", tool_slug: tool.slug || tool.id })}
                  alternatives={tool.agentAccess.mcp === "none" ? pluggedAlternatives(alternatives).map((alt) => ({ slug: alt.slug || alt.id, name: alt.name, logo: <ToolLogo tool={alt} size={24} /> })) : []}
                  renderSheetLink={(slug, attrs, content) => <Link to={`${prefix}/mcp/${slug}`} {...attrs}>{content}</Link>}
                  renderToolLink={(slug, className, content) => <Link to={`${prefix}/tool/${slug}`} className={className}>{content}</Link>}
                />
              </div>
            )}

            {/* Then when it makes sense, price, alternatives, our verdict,
                and the background. */}
            {showAnalysis && (
              <div id={authorMode ? undefined : "analyse"} className="td-subpage-content">
                <section className="td-decision-flow">
                  {editing?.block([lang === "en" ? "prosEn" : "pros", lang === "en" ? "consEn" : "cons"], t("Points forts et limites", "Strengths and limitations"))}
                  {editing?.block([lang === "en" ? "verdictEn" : "verdict"], t("Verdict et conditions de décision", "Verdict and decision criteria"))}
                  {editing?.block([lang === "en" ? "pros" : "prosEn", lang === "en" ? "cons" : "consEn", lang === "en" ? "verdict" : "verdictEn", "timeGainedHoursPerMonth"], t("Analyse et traductions complémentaires", "Additional analysis and translations"), { advanced: true })}
                {/* 1 · Décision rapide — 3 blocs éditoriaux */}
                {(() => {
                  const { keepItems, avoidItems } = resolveVerdict(tool, lang);

                  // The first keep/avoid line already sits in the verdict card beside
                  // this section: only the further reasons are shown here.
                  const keepList = keepItems.slice(1, 3);
                  const challengeList = avoidItems.slice(1, 3);

                  // Ne pas rendre une coquille vide « quand ça a du sens » pour un outil sans
                  // matière de verdict (ex. app de bundle non onboardée) : la section disparaît.
                  // The verdict sentence (threshold) already opens the page in
                  // the decision card; this section only carries the reasons.
                  // Priced tools still get the auto profitability thresholds.
                  if (!keepList.length && !challengeList.length && !(resolveMonthlyPrice(tool) > 0) && !resolveToolOverview(tool, lang).pros.length && !resolveToolOverview(tool, lang).cons.length) return null;

                  const ov = resolveToolOverview(tool, lang);
                  return (
                    <div className="td-section td-decision-flow-intro">
                      {/* The two display headlines carry the section; the h2 stays for outline and SEO. */}
                      <h2 className="td-title td-visually-hidden">
                        {t("Le pour et le contre.", "The case for and against.")} <span className="tt-title-muted">{t(`Ce que ${tool.name} fait bien, et quand il coûte trop.`, `What ${tool.name} does well, and when it costs too much.`)}</span>
                      </h2>

                      <ToolProfitabilityBlock
                        tool={tool} lang={lang} t={t}
                        pros={ov.pros} cons={ov.cons}
                        keepItems={keepList} challengeItems={challengeList}
                      />
                    </div>
                  );
                })()}

                </section>
              </div>
            )}

            {/* ════════════════════════════════
                SECTION: Prix — moved ahead of the audience/features/long-
                analysis content (was after it). Prix and Alternatives are
                the two sections most readers actually need to decide; the
                "nice to know" content shouldn't sit between the verdict and
                them. Site-wide change, all 1109 tool pages.
            ════════════════════════════════ */}
            {showPricing && (
              <div id={authorMode ? undefined : "prix"} className="td-subpage-content">
                <div className="td-section">
                  <h2 className="td-title">
                    {t("Tarifs.", "Pricing.")} <span className="tt-title-muted">{t(`Quel budget pour ${tool.name}\u00a0?`, `What does ${tool.name} cost\u00a0?`)}</span>
                  </h2>
                  {pricingDetail && <ToolPricingAnswer detail={pricingDetail} />}
                  <ToolPricingSection
                    tool={tool} displayPrice={displayPrice}
                    lang={lang} t={t} controlledCurrency={currency} editing={editing} enablePlacementLinks={!privateMode}
                    onOfficialClick={(href) => trackOutbound("tool_pricing", "official_pricing", href)}
                    onAffiliateClick={(href) => trackOutbound("tool_pricing_offer", "affiliate_offer", href, href)}
                  />
                  {editing?.block(["pricing", "pricingEn", "defaultMonthlyPrice", "pricing_v5", "pricing_v5En"], t("Sources, textes et paramètres tarifaires", "Pricing sources, descriptions and settings"), { advanced: true, omit: ["plans"] })}
                  {pricingDetail && <ToolPricingExtras detail={pricingDetail} toolName={tool.name} t={t} />}
                  {intentPilot && subPage === "prix" && <ToolIntentPilot tool={tool} lang={lang === "fr" ? "fr" : "en"} kind="pricing" basePath={baseToolPath} />}
                  <ToolBillingTrapsBlock tool={tool} lang={lang} t={t} />
                  {!authorMode && <ToolBundleSection controlled={privateMode} tool={tool} tools={tools} lang={lang} t={t} />}
                  {subPage === "prix" && renderSubpageLinks("prix")}
                </div>
              </div>
            )}

            {/* ════════════════════════════════
                SECTION: Alternatives — moved up alongside Prix, see comment
                above.
            ════════════════════════════════ */}
            {showAlternatives && (hasAlternativesContent || !!editing) && (
              <div id={authorMode ? undefined : "alternatives"} className="td-subpage-content">
                <div className="td-section">
                  <h2 className="td-title">
                    {t("Alternatives.", "Alternatives.")} <span className="tt-title-muted">{t(`Que choisir à la place de ${tool.name} ?`, `What could replace ${tool.name}?`)}</span>
                  </h2>

                  {editing?.block(["alternatives", "betterAlternative", "freeAlternative", "downgradePlan", "migrationGuide", "relations"], t("Alternatives et migration", "Alternatives and migration"), { advanced: true })}
                  {!authorMode && <>
                  {!privateMode && subPage === "alternatives" && tool.slug === "google-earth-studio" && (
                    <EarthStudioAlternativeGuide lang={lang === "en" ? "en" : "fr"} />
                  )}
                  {/* All the alternatives, in the catalogue's media cards (26/11/2026: the card system, no
                      carousel): the entry price as the tag, what the tool does as the reason. No category tag:
                      alternatives share the page's category, as on a category page. */}
                  {alternatives.length > 0 && (
                    <MediaCards label={t(`Alternatives à ${tool.name}`, `${tool.name} alternatives`)}>
                      {alternatives.map((alt: any) => {
                        const altSlug = alt.slug || alt.id;
                        const reason = toolTagline(altSlug, lang) || (lang === "en" ? alt.shortDescriptionEn || alt.shortDescription : alt.shortDescription);
                        return (
                          <ToolMediaCard key={alt.id} lang={lang === "en" ? "en" : "fr"} tool={alt} dataTool={altSlug}
                            price={alternativePrice(alt)} reason={reason || undefined}
                            renderLink={(className, content) => <Link to={`${prefix}/tool/${altSlug}`} className={className}
                              onClick={() => trackEvent("alternative_click", { tool_slug: tool.slug || tool.id, to_slug: altSlug, source: "alternatives_cards" })}>{content}</Link>} />
                        );
                      })}
                    </MediaCards>
                  )}
                  {subPage === "alternatives" && renderSubpageLinks("alternatives")}

                  {/* Substitution cluster — substitution_cluster_v2 groups
                       candidates roughly, but sharing a cluster tag (or a
                       broad category) doesn't guarantee the tools actually
                       do the same job (an external audit found health
                       insurance and network-monitoring tools surfacing as
                       "direct substitutes" for Asana this way). The
                       similarity score is a second, independent gate:
                       cluster membership generates candidates, the score
                       decides which of them are actually relevant enough
                       to show. */}
                  {/* Tools already shown as cards above are not listed twice. */}
                  {(() => {
                    const shown = new Set(alternatives.map((alt: any) => alt.id));
                    const extra = clusterTools.filter((ct: any) => !shown.has(ct.id));
                    return extra.length > 0 && (
                      <div className="td-subs td-alt-more">
                        <h3 className="td-subtitle">{t("Autres substituts directs", "Other direct substitutes")}</h3>
                        {renderAltShelf(extra)}
                      </div>
                    );
                  })()}

                  {sameCategoryTools.length > 0 && (
                    <div className="td-subs td-alt-more">
                      <h3 className="td-subtitle">
                        {t("Outils de la même catégorie", "Tools in the same category")}
                      </h3>
                      <p className="td-analysis-paragraph">
                        {t(
                          `Ils couvrent les mêmes besoins que ${tool.name}, sans être encore confirmés comme remplaçants directs. À comparer selon ton usage.`,
                          `They cover the same needs as ${tool.name}, but aren't confirmed one-to-one replacements yet. Compare them against your own use.`,
                        )}
                      </p>
                      {renderAltShelf(sameCategoryTools)}
                    </div>
                  )}

                  {showExplorationFallback && (
                    <div className="td-subs">
                      <p className="td-eyebrow td-eyebrow--tight">
                        {t("Pas de substitut établi", "No established substitute")}
                      </p>
                      <p className="td-analysis-paragraph">
                        {t(
                          `Aucun outil du catalogue ne couvre le même besoin que ${tool.name}. Plutôt que d'en proposer un approximatif, voici l'exploration par voisinage.`,
                          `No tool in the catalogue covers the same need as ${tool.name}. Rather than suggest an approximate match, here is the neighbourhood view.`,
                        )}
                      </p>
                      <div className="td-chips">
                        <Link
                          to={getExplorerHref(prefix, { type: "outil", slug: tool.slug || tool.id })}
                          className="td-chip"
                        >
                          {t(`Explorer autour de ${tool.name}`, `Explore around ${tool.name}`)}
                        </Link>
                        {category && <Link
                          to={`${prefix}/category/${category.slug}`}
                          className="td-chip"
                          onClick={() => trackAlternative(`category:${category.slug}`, "no_substitute_category")}
                        >
                          {t(`Voir tous les outils ${lang === "fr" ? (category.name || "") : (category.nameEn || category.name || "")}`, `Browse all ${category.nameEn || category.name || ""} tools`)}
                        </Link>}
                      </div>
                    </div>
                  )}

                  {/* Featured comparisons */}
                  {(() => {
                    const toolId = tool.slug || tool.id;
                    const comparisons = FEATURED_COMPARISONS.filter(
                      (c: any) => c.toolA === toolId || c.toolB === toolId
                    );
                    const seenOtherIds = new Set<string>();
                    const compareTools = comparisons
                      .map((c: any) => {
                        const otherId = c.toolA === toolId ? c.toolB : c.toolA;
                        const other = tools.find((tt: any) => tt.id === otherId || tt.slug === otherId);
                        return other ? { slugPair: c.slugPair, other } : null;
                      })
                      .filter(Boolean)
                      // comparisons.ts occasionally lists both directions of
                      // the same pair (e.g. asana-vs-clickup AND clickup-vs-
                      // asana) — keep only the first occurrence per target.
                      .filter((c: any) => {
                        if (seenOtherIds.has(c.other.id)) return false;
                        seenOtherIds.add(c.other.id);
                        return true;
                      }) as { slugPair: string; other: any }[];
                    if (!compareTools.length) return null;
                    return (
                      <div className="td-subs td-vs">
                        <h3 className="td-subtitle">{t("Comparatifs détaillés", "Detailed comparisons")}</h3>
                        <ul className="td-vs-grid">
                          {compareTools.map(({ slugPair, other }) => (
                            <li key={slugPair}>
                              <Link to={`${prefix}/comparatif/${slugPair}`} className="td-vs-link">
                                <ToolLogo tool={other} size={24} className="td-vs-logo" />
                                <span className="td-vs-name">{tool.name} vs {other.name}</span>
                                <ArrowRight className="td-vs-arrow" aria-hidden />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })()}
                  </>}
                </div>
              </div>
            )}

            {/* ════════════════════════════════
                SECTION: Avis
            ════════════════════════════════ */}
            {showReview && (
              <div id={authorMode ? undefined : "avis"} className="td-subpage-content">
                {(() => {
                  if (!authorMode && tool.slug === "tapstitch") return <div className="td-section"><TapstitchDecision t={t} /></div>;
                  const ts = computeToolTrimScore(tool);
                  const ratingSources = collectRatingSources(
                    Object.entries(tool.toolTrimRating?.evidence ?? {}).map(([key, value]) =>
                      (lang === "en" && Object.entries(tool.toolTrimRating?.evidenceEn ?? {}).find(([enKey]) => enKey === key)?.[1]) || value
                    )
                  );
                  // One synthesized sentence instead of a 6-item checklist
                  // with half the items greyed out — a list of "things that
                  // are NOT true about this tool" reads as padding, not
                  // analysis. Same underlying signals, phrased as the 2-3
                  // most decision-relevant clauses joined into prose.
                  const hardToReplace = (tool as any).substitutable === false;
                  const clearUseCases = ((tool as any).verdict?.keepIf?.length || 0) >= 2;
                  const hasFreeTier = isFree || isFreemium;
                  const scoreReasonFr = [
                    hardToReplace ? "difficile à remplacer à court terme" : "remplaçable assez facilement par une alternative",
                    hasFreeTier ? "un plan gratuit accessible pour tester avant de payer" : "aucun palier gratuit pour tester avant de payer",
                    clearUseCases ? "des cas d'usage clairement documentés" : "des cas d'usage encore à préciser selon ton contexte",
                  ].join(", ");
                  const scoreReasonEn = [
                    hardToReplace ? "hard to replace short-term" : "fairly easy to replace with an alternative",
                    hasFreeTier ? "a free tier to test before paying" : "no free tier to test before paying",
                    clearUseCases ? "clearly documented use cases" : "use cases that still depend on your specific context",
                  ].join(", ");
                  return (
                    <div className="td-section">
                      <h2 className="td-title">
                        {t("Notre avis.", "Our verdict.")} <span className="tt-title-muted">{t(`Ce qu’il faut retenir de ${tool.name}.`, `What to know about ${tool.name}.`)}</span>
                      </h2>

                      {/* The numeric score already lives in the sticky/mobile
                          decision card. This section explains it instead of
                          printing the same large metric twice. */}
                      {editing ? <>{editing.block(["toolTrimRating"], t("Critères, preuves et dates de notation", "Rating criteria, evidence and dates"))}{editing.note(t("La note finale reste calculée à partir des cinq critères. Elle n’est pas saisissable.", "The final score remains calculated from the five criteria. It cannot be entered directly."))}</> : ts.source === "v2" && tool.toolTrimRating ? (
                        <div className="td-review-rationale-v2">
                          <div className="td-review-verdict-header">
                            <span className="td-score-axis-heading">
                              <h3 className="td-subtitle">{t("Le détail de la note", "How the score breaks down")}</h3>
                              {ratingSources.length > 0 && (
                                <EvidenceInfo label={t("Voir les sources du verdict", "View verdict sources")}>
                                  {ratingSources.map((group, index) => (
                                    <span className="td-evidence-source-group" key={`${group.date ?? "undated"}-${index}`}>
                                      <span className="td-evidence-panel-title">{t("Sources du verdict", "Verdict sources")}</span>
                                      <span className="td-evidence-citations">
                                        {group.citations.map((citation) => <span className="td-evidence-citation" key={citation}>{citation}</span>)}
                                      </span>
                                      {group.date && (
                                        <span className="td-evidence-date">
                                          <span>{t("Vérifié le", "Verified on")}</span>
                                          <time>{group.date}</time>
                                        </span>
                                      )}
                                    </span>
                                  ))}
                                </EvidenceInfo>
                              )}
                            </span>
                          </div>
                          <div className="td-score-breakdown">
                            {([
                              ["valeurAjoutee", "Valeur ajoutée", "Added value"],
                              ["simplicite", "Simplicité", "Simplicity"],
                              ["utilisation", "Utilisation", "Fit for purpose"],
                              ["puissance", "Puissance", "Performance"],
                              ["reversibilite", "Réversibilité", "Reversibility"],
                            ] as const).map(([key, labelFr, labelEn]) => {
                              const value = tool.toolTrimRating![key] ?? 0;
                              const evidenceText = (lang === "en" && tool.toolTrimRating!.evidenceEn?.[key])
                                || tool.toolTrimRating!.evidence[key];
                              const evidence = evidenceText ? splitRatingEvidence(evidenceText) : null;
                              return (
                                <div className="td-score-axis-card" key={key}>
                                  <div className="td-score-axis-row">
                                    <span className="td-score-axis-heading">
                                      <span className="td-score-axis-name">{t(labelFr, labelEn)}</span>
                                    </span>
                                    <div className="td-score-meter" role="img" aria-label={lang === "en" ? `${value} out of 5` : `${value} sur 5`}>
                                      <span className="td-score-value" aria-hidden="true">{value}<span>/5</span></span>
                                      <span className="td-score-segments" aria-hidden="true">
                                        {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= value ? "is-on" : undefined} />)}
                                      </span>
                                    </div>
                                  </div>
                                  {evidence?.finding && (
                                    <p className="td-score-axis-evidence">{evidence.finding}</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="td-review-rationale">
                          <div>
                            <span className="td-eyebrow td-eyebrow--tight">{t("Pourquoi ce verdict", "Why this verdict")}</span>
                            <p className="td-review-label">{t("Pas encore noté", "Not scored yet")}</p>
                          </div>
                          <p className="td-score-text">
                            {t(`${tool.name} est ${scoreReasonFr}.`, `${tool.name} is ${scoreReasonEn}.`)}
                          </p>
                        </div>
                      )}

                      {!authorMode && primaryCtaUrl && <div className="td-decision-cta">
                        <a className="td-decision-cta-main" aria-describedby={primaryIsAffiliate ? "tool-affiliate-disclosure" : undefined} href={primaryCtaUrl} target="_blank" rel={relPourLienOutil(primaryCtaUrl, tool.affiliateLink, tool.websiteUrl)} onClick={() => trackOutbound("tool_review", "decided_visit")}>
                          {t(`Ta décision est prise ? Visiter ${tool.name}`, `Decided? Visit ${tool.name}`)}<ExternalLink aria-hidden />
                        </a>
                        <Link className="td-decision-cta-alt" to={`${baseToolPath}/alternatives`} onClick={() => trackAlternative("alternatives_page", "tool_review")}>
                          {t("ou comparer les alternatives", "or compare alternatives")}<ArrowRight aria-hidden />
                        </Link>
                      </div>}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Avis des membres (04/12/2026): what members say, right after ToolTrim's own verdict. */}
            {!authorMode && !previewMode && (isPresentation || subPage === "avis") && (
              <div className="td-subpage-content">
                <div className="td-section">
                  <ItemReviewsSection kind="tool" slug={tool.slug ?? tool.id} name={tool.name} />
                </div>
              </div>
            )}

            {/* ════════════════════════════════
                SECTION: Analyse (continued) — audience, pros/cons,
                features, use cases, long-form analysis, plugins, AI angle.
                Background context now that price/alternatives are answered.
            ════════════════════════════════ */}
            {showDeepDive && (
              <div id={authorMode ? undefined : "approfondir"} className="td-subpage-content">
                {/* 9 · Intégrations / Plugins — the block owns its own
                     td-section wrapper and returns null when there's
                     nothing to show, so no empty divider renders. */}
                {editing?.block(["host_app", "bundle_parent", "integrates_with", "complements", "articles"], t("Écosystème et contenus associés", "Ecosystem and related content"), { advanced: true })}
                {!authorMode && <ToolPluginsBlock tool={tool} allTools={tools} prefix={prefix} lang={lang} t={t} />}

                {/* 10 · L'angle IA : augmenter ou remplacer ? — same. */}
                {editing?.block(["seo"], t("Référencement par langue et sous-page, angle IA", "Search metadata by language and page, AI angle"), { advanced: true })}
                {editing?.block(["lifecycle", "decision_policy_v3", "force_silence", "pivot_integration_source", "prescription_block_reasons", "prescription_context_questions"], t("Cycle de vie et recommandations", "Lifecycle and recommendations"), { advanced: true })}
                {editing?.block(["id", "slug", "research", "prescription_output", "prescription_quality", "bestFor", "tags", "nameEn", "categoryId", "gallery_images", "link", "website", "lifecycleStatus", "pricingTiers", "verdictFr"], t("Informations protégées et compatibilité", "Protected information and compatibility"), { advanced: true })}
                {/* 10b · L'angle IA, when there is one. « Avec votre assistant » moved up after the overview (step 8b). */}
                {!authorMode && toolAiAngle(tool, lang) && <ToolAiBlock tool={tool} allTools={tools} prefix={prefix} lang={lang} t={t} />}

                {/* Quiet structured recap for search and extraction. Keeping
                    it at the end of the deep dive avoids interrupting the
                    human decision path near the top of the page. */}
                {!authorMode && <ToolSummaryBlock
                  tool={tool} category={category} alternatives={alternatives}
                  displayPrice={displayPrice} lang={lang} prefix={prefix} t={t}
                />}

              </div>
            )}

            {/* ════════════════════════════════
                SECTION: FAQ
            ════════════════════════════════ */}
            {showFaq && (
              <div id={authorMode ? undefined : "faq"} className="td-subpage-content">
                <div className="td-section">
                  <ToolFAQSection
                    tool={tool} displayPrice={displayPrice}
                    verifiedOn={verifiedOn} alternatives={alternatives}
                    lang={lang} t={t}
                  />
                </div>
              </div>
            )}

            {/* ════════════════════════════════
                SECTION: guides couvrant l'outil
                Le seul lien sortant de la fiche vers l'éditorial : sans lui, le
                catalogue ne renvoie que vers lui-même. Réservé à la page de
                présentation, les sous-pages restant des extraits de celle-ci.
            ════════════════════════════════ */}
            {!authorMode && isPresentation && relatedGuides.length > 0 && (
              <div className="td-subpage-content">
                <div className="td-section">
                  <section className="td-guides">
                    <h2 className="td-title">
                      {t("Guides.", "Guides.")} <span className="tt-title-muted">{t(`Pour aller plus loin avec ${tool.name}.`, `To go further with ${tool.name}.`)}</span>
                    </h2>
                    <ul className="td-guide-cards">
                      {relatedGuides.slice(0, 3).map((guide) => (
                        <li key={guide.slug}>
                          <Link to={`${prefix}/guide/${guide.slug}`} className="td-guide-card">
                            {/* Guides without a cover get the tool's logo on a soft tile, so the three cards stay alike. */}
                            <span className="td-guide-card-cover" aria-hidden="true">
                              {guide.thumbnail
                                ? <img src={guide.thumbnail} alt="" loading="lazy" decoding="async" />
                                : <ToolLogo tool={tool} size={48} />}
                            </span>
                            <span className="td-guide-card-meta">
                              {[guide.category ? localizeGuideCategory(guide.category, lang) : null, guide.readTime ? t(`${guide.readTime} de lecture`, `${guide.readTime} read`) : null].filter(Boolean).join(" · ")}
                            </span>
                            <span className="td-guide-card-title">{guide.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            )}

            {/* Stacks qui utilisent l'outil : seul chemin d'une fiche vers les
                stacks, qui ne recevaient sinon de liens que de leur hub. */}
            {!authorMode && isPresentation && relatedStacks.length > 0 && (
              <div className="td-subpage-content">
                <div className="td-section">
                  <section className="td-guides">
                    <h2 className="td-title">
                      {t("Stacks.", "Stacks.")} <span className="tt-title-muted">{t(`Où ${tool.name} trouve sa place.`, `Where ${tool.name} fits in.`)}</span>
                    </h2>
                    <ul className="td-guide-cards">
                      {relatedStacks.map((stack) => (
                        <li key={stack.slug}>
                          <Link to={`${prefix}/stacks/${stack.slug}`} className="td-guide-card">
                            {/* Same iOS-folder cluster as the homepage stacks. */}
                            <span className="td-guide-card-cover" aria-hidden="true">
                              <span className="sgs-folder">
                                {stack.tools.map((stackTool) => (
                                  <span key={stackTool.slug} className="sgs-folder-app"><ToolLogo tool={stackTool} size={32} className="sgs-folder-logo" /></span>
                                ))}
                              </span>
                            </span>
                            <span className="td-guide-card-meta">
                              {t(`${stack.toolCount} outils`, `${stack.toolCount} tools`)}
                            </span>
                            <span className="td-guide-card-title">{stack.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            )}

            </div>

            {!authorMode && primaryCtaUrl && (
              <div className={`td-mobile-actionbar${actionBarArmed ? " is-armed" : ""}`} {...(actionBarArmed ? {} : { inert: "" } as Record<string, string>)}>
                <ToolLogo tool={tool} size={32} className="td-mobile-actionbar-logo" />
                <div className="td-mobile-actionbar-id">
                  <strong>{tool.name}</strong>
                  {mobileBarPrice && <span>{mobileBarPrice}</span>}
                </div>
                {!privateMode && <PinToolButton slug={tool.slug || tool.id} label={tool.name} t={t} labelMode="icon" flyFrom=".td-hero-logo" />}
                <a
                  href={primaryCtaUrl}
                  target="_blank"
                  rel={relPourLienOutil(primaryCtaUrl, tool.affiliateLink, tool.websiteUrl)}
                  className="td-mobile-actionbar-cta"
                  aria-label={primaryCtaLabel}
                  aria-describedby={primaryIsAffiliate ? "tool-affiliate-disclosure" : undefined}
                  onClick={() => trackOutbound("tool_mobile_bar", "visit_tool")}
                >
                  <span>{mobileCtaLabel}</span>
                  <ExternalLink aria-hidden />
                </a>
              </div>
            )}

            {!authorMode && <div className="td-sidebar-mobile td-reading-actions">
              <h2 className="td-title">{t("Ta prochaine étape.", "Your next step.")}</h2>
              {primaryCtaUrl && <a className="td-next-primary" href={primaryCtaUrl} target="_blank" rel={relPourLienOutil(primaryCtaUrl, tool.affiliateLink, tool.websiteUrl)} onClick={() => trackOutbound("tool_next_step", "visit_tool")}>
                {primaryCtaLabel}<ExternalLink aria-hidden />
              </a>}
              {primaryIsAffiliate && <small className="td-stack-note">{affiliateDisclosureText(lang, tool.slug || tool.id)}</small>}
              {clusterTools[0] && <Link className="td-next-alt" to={`${prefix}/tool/${clusterTools[0].slug || clusterTools[0].id}`} onClick={() => trackAlternative(clusterTools[0].slug || clusterTools[0].id, "tool_next_step")}>
                <ToolLogo tool={clusterTools[0]} size={28} />
                <span>{t("Alternative la plus proche :", "Closest alternative:")} <strong>{clusterTools[0].name}</strong></span>
                <ArrowRight aria-hidden />
              </Link>}
              {!privateMode && <StickyDecisionCard {...cardProps} section="share" />}
            </div>}
          </article>
          {/* end main content */}

          {/* ── RIGHT SIDEBAR — StickyDecisionCard ── */}
          {/* Sidebar: the rating card first, then exploration (rebound to
              other fields). Choosing before buying lives in the content. */}
          {!authorMode && <aside className="td-sidebar-desktop">
              <StickyDecisionCard {...cardProps} section="verdict" />
              <ToolExplorePanel
                slug={tool.slug || tool.id}
                name={tool.name}
                prefix={prefix}
                t={t}
                tools={tools as any}
              />
              {!privateMode && <StickyDecisionCard {...cardProps} section="share" />}
          </aside>}

        </div>
      </div>


    </article>
  );
};

export default ToolDetailPage;
