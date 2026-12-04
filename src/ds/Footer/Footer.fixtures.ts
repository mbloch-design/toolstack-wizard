import type { FooterBadge, FooterGroup, FooterLanguage, FooterLegal } from "./Footer";

type Lang = "fr" | "en";
const t = (lang: Lang, fr: string, en: string) => (lang === "fr" ? fr : en);

/** The site's footer, as `src/components/Footer.tsx` fills it (04/12/2026): every word, every place. */
export function footerContent(lang: Lang) {
  const prefix = `/${lang}`;
  const groups: FooterGroup[] = [
    { id: "tools", title: t(lang, "Outils", "Tools"), links: [
      { label: t(lang, "Catalogue des outils", "Tool catalog"), to: `${prefix}/tools` },
      { label: t(lang, "Catégories", "Categories"), to: `${prefix}/category` },
      { label: t(lang, "Associer des outils", "Pair tools"), to: `${prefix}/explorer` },
      { label: t(lang, "Soumettre un outil", "Submit a tool"), to: `${prefix}/submit` },
    ] },
    { id: "ai", title: t(lang, "Outils pour l'IA", "Tools for AI"), links: [
      { label: t(lang, "Vue d'ensemble", "Overview"), to: `${prefix}/agents` },
      { label: t(lang, "Serveurs MCP", "MCP servers"), to: `${prefix}/mcp` },
      { label: "Skills", to: `${prefix}/skills` },
      { label: t(lang, "Premiers pas", "First steps"), to: `${prefix}/agents/start` },
    ] },
    { id: "decide", title: t(lang, "Décider", "Decide"), links: [
      { label: t(lang, "Comparatifs", "Comparisons"), to: `${prefix}/comparatifs` },
      { label: "Stacks", to: `${prefix}/stacks` },
      { label: "Guides", to: `${prefix}/guides` },
      { label: t(lang, "Ma stack", "My stack"), to: `${prefix}/ma-stack` },
    ] },
    // The longest group: five trades, the pillar guide of each.
    { id: "trades", title: t(lang, "Par métier", "By trade"), links: [
      { label: "Designers", to: `${prefix}/guide/${t(lang, "meilleurs-outils-designer-freelance", "best-tools-freelance-designer")}` },
      { label: t(lang, "Développeurs", "Developers"), to: `${prefix}/guide/${t(lang, "meilleurs-outils-developpeur-freelance", "best-tools-freelance-developer")}` },
      { label: "Consultants", to: `${prefix}/guide/${t(lang, "meilleurs-outils-consultant-freelance", "best-tools-freelance-consultant")}` },
      { label: t(lang, "Créateurs de contenu", "Content creators"), to: `${prefix}/guide/${t(lang, "meilleurs-outils-createur-contenu-freelance", "best-tools-freelance-content-creator")}` },
      { label: "Ops managers", to: `${prefix}/guide/${t(lang, "meilleurs-outils-ops-manager-freelance", "best-tools-freelance-ops-manager")}` },
    ] },
    { id: "tooltrim", title: "ToolTrim", links: [
      { label: t(lang, "À propos", "About"), to: `${prefix}/about` },
      { label: t(lang, "Méthode et transparence", "Method and transparency"), to: `${prefix}/transparency` },
      { label: "Contact", to: `${prefix}/contact` },
    ] },
  ];
  const legal: FooterLegal[] = [
    { label: t(lang, "Mentions légales", "Legal notice"), to: `${prefix}/legal-notice` },
    { label: t(lang, "Confidentialité", "Privacy"), to: `${prefix}/privacy-policy` },
    { label: t(lang, "CGV", "Terms"), to: `${prefix}/terms` },
    { label: t(lang, "Préférences cookies", "Cookie preferences"), onClick: () => undefined },
  ];
  const languages: FooterLanguage[] = (["fr", "en"] as const).map((code) => ({
    code, label: code === "fr" ? "Français" : "English", to: `/${code}/guides`, current: code === lang,
    title: code === "fr" ? "Lire en français" : "Read in English",
  }));
  return {
    home: prefix,
    homeLabel: t(lang, "ToolTrim, accueil", "ToolTrim, home"),
    signature: t(lang, "Choisir, pas empiler.", "Choose, don't stack."),
    voice: t(lang,
      "ToolTrim aide les freelances à choisir, comparer et rationaliser leurs outils SaaS, sans empiler les abonnements.",
      "ToolTrim helps freelancers choose, compare and streamline their SaaS tools without piling up subscriptions."),
    actionLabel: t(lang, "Construire ma stack", "Build my stack"),
    actionTo: `${prefix}/ma-stack`,
    indexLabel: t(lang, "Plan du site", "Site map"),
    groups,
    badgesLabel: t(lang, "Repéré sur", "Featured on"),
    copyright: "© 2026 ToolTrim",
    legal,
    languagesLabel: t(lang, "Langue", "Language"),
    languages,
  };
}

/**
 * A directory badge as the home page lists it (link, rel, label, size): the image is a stand-in of the same size, drawn
 * here, since the directories serve theirs from their own servers and a reference capture never waits on the network.
 */
function badge(name: string, href: string, width: number, height: number, rel = "noopener"): FooterBadge {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
    + `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="${Math.round(height / 4)}" fill="#fff" stroke="#1d1d1f" stroke-opacity=".2"/>`
    + `<text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${Math.round(height * 0.34)}" font-weight="600" fill="#1d1d1f">${name}</text></svg>`;
  return { href, rel, label: `ToolTrim on ${name}`, src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: `Featured on ${name}`, width, height };
}

/** Six of the nineteen directories, at their real proportions: square-ish, long and short badges side by side. */
export const footerBadges: FooterBadge[] = [
  badge("DANG!", "https://dang.ai", 260, 94, "dofollow noopener"),
  badge("neeed.directory", "https://neeed.directory", 139, 44),
  badge("Nick Launches", "https://nicklaunches.com/products/tooltrim/", 244, 56),
  badge("LaunchNest", "https://launchnest.io/p/tooltrim", 220, 56),
  badge("Turbo0", "https://turbo0.com/item/tooltrim", 164, 54, "noopener noreferrer"),
  badge("FranceSaaS.fr", "https://francesaas.fr/saas/tooltrim", 170, 54),
];
