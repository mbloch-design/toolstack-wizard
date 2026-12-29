import { accountPath, type AccountPathKind } from "./accountPaths";
import bestOfGuides from "../data/bestOfGuides.json";
import { isToolSubpagePairIndexable, parseToolSubpagePath } from "./toolSubpageSeo";
/**
 * SEO utility: set meta tags, canonical, and JSON-LD dynamically.
 */

export const SEO_BASE = "https://tooltrim.com";
export const OG_IMAGE = "https://tooltrim.com/og-image-v2.png";

/** Facets, searches and tracking state never define an indexable document.
 * Their canonical is the clean pathname and the rendered page must also carry
 * noindex so crawlers do not spend time on combinatorial URL variants. */
export function hasNonCanonicalSearchParams(params: URLSearchParams): boolean {
  return params.toString().length > 0;
}

export const GUIDE_SLUG_ALTERNATES: Record<string, string> = {
  // Pages « meilleurs outils » par intention (src/data/bestOfGuides.json).
  ...Object.fromEntries(bestOfGuides.guides.map((g) => [g.slug.fr, g.slug.en])),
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
  "stack-saas-minimaliste-freelance-2026-moins-50-euros": "minimalist-saas-stack-freelancer-2026-under-50-euros",
  "alternatives-freshservice-2026": "freshservice-alternatives-2026",
  "zapier-vs-make-vs-n8n-2026-automatiser-stack": "zapier-vs-make-vs-n8n-pricing",
  "agents-ia-freelances-2026-lesquels-valent-le-coup": "ai-agents-freelancers-2026",
  "mcp-freelances-non-developpeurs": "mcp-for-non-developer-freelancers",
  "plateforme-ecommerce-solo-petite-equipe-produits-physiques": "ecommerce-platform-solo-small-team-physical-products-2026",
  "meilleurs-outils-developpeur-freelance": "best-tools-freelance-developer",
  "meilleurs-outils-designer-freelance": "best-tools-freelance-designer",
  "meilleurs-outils-consultant-freelance": "best-tools-freelance-consultant",
  "meilleurs-outils-createur-contenu-freelance": "best-tools-freelance-content-creator",
  "meilleurs-outils-ops-manager-freelance": "best-tools-freelance-ops-manager",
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

const GUIDE_FR_ONLY_SLUGS = new Set([
  "claude-sonnet-4-6-vs-chatgpt-vs-deepseek-vs-gemini-fevrier-2026",
]);

export function setMeta(nameOrProp: string, content: string) {
  const isOg = nameOrProp.startsWith("og:") || nameOrProp.startsWith("article:");
  const attr = isOg ? "property" : "name";
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${nameOrProp}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, nameOrProp);
    document.head.appendChild(el);
  }
  el.content = content;
}

/** @deprecated Canonical is now managed by react-helmet-async via DynamicCanonical */
export function setCanonical(_url: string) {
  // no-op: canonical is handled by <DynamicCanonical /> in App.tsx
}

export function setJsonLd(id: string, data: Record<string, unknown>) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("script");
    el.id = id;
    (el as HTMLScriptElement).type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function setHreflang(_path: string, _base = SEO_BASE) {
  // no-op: hreflang is handled by <DynamicCanonical />. The build-time
  // prerenderer still writes equivalent tags for crawlers without JavaScript.
}

export function getAlternateLinks(path: string, base = SEO_BASE): [string, string][] {
  const accountKinds: AccountPathKind[] = ['signin','signup','callback','reset','settings','assistant'];
  const accountKind = accountKinds.find(kind => path === accountPath('fr',kind) || path === accountPath('en',kind));
  if (accountKind) return [['fr', `${base}${accountPath('fr',accountKind)}`], ['en', `${base}${accountPath('en',accountKind)}`], ['x-default', `${base}${accountPath('en',accountKind)}`]];
  const cleanPath = path.replace(/^\/(fr|en)/, "");
  const guideMatch = cleanPath.match(/^\/guide\/([^/]+)$/);

  if (guideMatch) {
    const slug = guideMatch[1];
    const frSlug = GUIDE_EN_TO_FR[slug] || slug;
    const enSlug = GUIDE_SLUG_ALTERNATES[slug] || slug;
    const entries: [string, string][] = [
      ["fr", `${base}/fr/guide/${frSlug}`],
    ];
    if (!GUIDE_FR_ONLY_SLUGS.has(frSlug)) {
      entries.push(["en", `${base}/en/guide/${enSlug}`]);
    }
    entries.push([
      "x-default",
      GUIDE_FR_ONLY_SLUGS.has(frSlug)
        ? `${base}/fr/guide/${frSlug}`
        : `${base}/en/guide/${enSlug}`,
    ]);
    return entries;
  }

  // A tool sub-page whose other language is out of the index has no
  // alternate: hreflang must only pair indexable pages.
  const subpage = parseToolSubpagePath(path);
  if (subpage && !isToolSubpagePairIndexable(subpage.slug, subpage.kind)) return [];

  const frPath = cleanPath.replace(/\/pricing$/, "/prix").replace(/\/reviews$/, "/avis");
  const enPath = cleanPath.replace(/\/prix$/, "/pricing").replace(/\/avis$/, "/reviews");
  return [
    ["fr", `${base}/fr${frPath}`],
    ["en", `${base}/en${enPath}`],
    ["x-default", `${base}/en${enPath}`],
  ];
}

/** Return the canonical route for the requested locale, including translated
 * route suffixes and guide slugs. French-only guides fall back to the target
 * guide index instead of exposing a URL that cannot resolve canonically. */
export function getLanguageSwitchPath(path: string, targetLang: "fr" | "en"): string {
  const alternate = getAlternateLinks(path, "").find(([lang]) => lang === targetLang);
  if (alternate) return alternate[1];

  if (/^\/(fr|en)\/guide\//.test(path)) return `/${targetLang}/guides`;
  return `/${targetLang}${path.replace(/^\/(fr|en)/, "")}`;
}

export function setNoindex() {
  setMeta("robots", "noindex, follow");
}

export function removeNoindex() {
  const el = document.querySelector<HTMLMetaElement>('meta[name="robots"][content*="noindex"]');
  el?.remove();
}

export function cleanupSeo(ids: string[]) {
  ids.forEach((id) => document.getElementById(id)?.remove());
  // canonical is managed by react-helmet-async, no manual cleanup needed
  removeNoindex();
}

export function setSeoTags({
  title,
  description,
  url,
  type = "website",
  locale = "fr_FR",
}: {
  title: string;
  description: string;
  url: string;
  type?: string;
  locale?: string;
}) {
  document.title = title;
  setMeta("description", description);
  setMeta("og:title", title);
  setMeta("og:description", description);
  setMeta("og:type", type);
  setMeta("og:url", url);
  setMeta("og:image", OG_IMAGE);
  setMeta("og:locale", locale);
  setMeta("og:site_name", "ToolTrim");
  setMeta("twitter:card", "summary_large_image");
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);
  setMeta("twitter:image", OG_IMAGE);
  setCanonical(url);
  // Remove any previous noindex
  removeNoindex();
}

/**
 * The agents section's tags, from src/lib/agentsSeo.ts (step 9): the same title, description, og:image and JSON-LD the
 * prerender wrote, so that hydration changes nothing in the head.
 */
export function applyAgentsSeo(seo: { title: string; description: string; url: string; jsonLd: Record<string, unknown>; ogImage?: string }, jsonLdId: string, lang: string) {
  setSeoTags({ title: seo.title, description: seo.description, url: seo.url, locale: lang === "en" ? "en_US" : "fr_FR" });
  if (seo.ogImage) { setMeta("og:image", seo.ogImage); setMeta("twitter:image", seo.ogImage); }
  setJsonLd(jsonLdId, seo.jsonLd);
}
