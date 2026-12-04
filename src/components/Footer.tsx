import { useLocation } from "react-router-dom";
import { Languages } from "@/lib/icons";
import { useLang } from "@/hooks/useLang";
import { openCookiePreferences } from "@/lib/analyticsConsent";
import { getLanguageSwitchPath } from "@/lib/seo";
import FooterTrim from "@/components/FooterTrim";
import { RouterLink } from "@/components/v2shell/ShellMenuBody";
import SiteFooter, { FooterActionArrow, footerActionAttrs, type FooterBadge, type FooterGroup } from "@/ds/Footer/Footer";
import { Link } from "@/lib/routerLinks";

/**
 * Directory badges, kept in the prerendered HTML of the home page: directories check that their badge and link are on
 * the page they list (the home page). One image each (8 Oct 2026). Off every other page since 04/12/2026: they were
 * 65 % of the footer's HTML (5.9 KB of 9 KB) on 13,000+ prerendered pages. `rel` is kept per badge as agreed with each
 * directory.
 */
const BADGES: FooterBadge[] = [
  { href: "https://dang.ai", rel: "dofollow noopener", label: "Verified on DANG!", src: "https://assets.dang.ai/badges/dang-verified-dark.png", alt: "Verified on DANG!", width: 260, height: 94 },
  { href: "https://neeed.directory", rel: "noopener", label: "Featured on neeed.directory", src: "https://neeed.directory/badges/neeed-badge-light.svg", alt: "Featured on neeed.directory", width: 139, height: 44 },
  { href: "https://nicklaunches.com/products/tooltrim/?utm_source=tooltrim.com&utm_medium=badge&utm_campaign=featured", rel: "noopener", label: "ToolTrim on Nick Launches", src: "https://nicklaunches.com/badges/featured.png", alt: "ToolTrim on Nick Launches", width: 244, height: 56 },
  { href: "https://backlinklog.com/listing/tooltrim.com?utm_source=backlinklog&utm_medium=badge", rel: "noopener", label: "Listed on BacklinkLog", src: "https://backlinklog.com/badge/tooltrim.com.svg", alt: "Listed on BacklinkLog", width: 160, height: 40 },
  { href: "https://launchnest.io/p/tooltrim", rel: "noopener", label: "Tooltrim on LaunchNest", src: "https://launchnest.io/badge/tooltrim.svg?variant=listed&theme=light", alt: "Tooltrim on LaunchNest", width: 220, height: 56 },
  { href: "https://vibecodinglist.com/projects/tooltrim?utm_source=vcl_badge&utm_medium=builder_site&utm_campaign=listed_badge&utm_content=tooltrim", rel: "noopener", label: "Featured on VibeCodingList", src: "https://vibecodinglist.com/assets/embed-widget/featured-on-badge-dark.png", alt: "Featured on VibeCodingList", width: 200, height: 51 },
  { href: "https://dailypings.com/p/tooltrim", rel: "noopener", label: "Featured on DailyPings", src: "https://dailypings.com/badge.svg", alt: "Featured on DailyPings", width: 179, height: 32 },
  { href: "https://postyourstartup.co/startup/tooltrim-1?ref=badge", rel: "noopener", label: "Featured on PostYourStartup", src: "https://postyourstartup.co/api/badge/tooltrim-1?theme=light", alt: "Featured on PostYourStartup", width: 212, height: 55 },
  { href: "https://turbo0.com/item/tooltrim", rel: "noopener noreferrer", label: "Listed on Turbo0", src: "https://img.turbo0.com/badge-listed-light.svg", alt: "Listed on Turbo0", width: 164, height: 54 },
  { href: "https://goodaitools.com/ai/tooltrim", rel: "noopener noreferrer", label: "ToolTrim on Good AI Tools", src: "https://goodaitools.com/assets/images/badge.png", alt: "Good AI Tools", width: 207, height: 54 },
  { href: "https://aiagentsdirectory.com/agent/tooltrim", rel: "noopener", label: "ToolTrim on AI Agents Directory", src: "https://aiagentsdirectory.com/featured-badge.svg?v=2024", alt: "ToolTrim - Featured on AI Agents Directory", width: 200, height: 50, title: "Discover ToolTrim on AI Agents Directory" },
  { href: "https://linksalad.me/projects/tooltrim?utm_source=badge", rel: "noopener noreferrer", label: "ToolTrim on LinkSalad", src: "https://linksalad.me/images/badges/featured-on-light.svg", alt: "Featured on LinkSalad", width: 150, height: 44 },
  { href: "https://peerpush.com/p/tooltrim", rel: "noopener", label: "ToolTrim on PeerPush", src: "https://peerpush.com/p/tooltrim/badge.png", alt: "ToolTrim on PeerPush", width: 230, height: 65 },
  { href: "https://startupfa.me/s/tooltrim?utm_source=tooltrim.com", rel: "noopener", label: "ToolTrim - Featured on Startup Fame", src: "https://startupfa.me/badges/featured-badge.webp", alt: "ToolTrim - Featured on Startup Fame", width: 171, height: 54, fallback: "Startup Fame" },
  { href: "https://shipthing.com/projects/tooltrim-6645?utm_source=badge", rel: "noopener noreferrer", label: "Featured on ShipThing", src: "https://shipthing.com/shipthing/images/badges/featured-on-light.svg", alt: "Featured on ShipThing", width: 150, height: 44 },
  { href: "https://findly.tools/tooltrim?utm_source=tooltrim", rel: "noopener noreferrer", label: "Featured on Findly.tools", src: "https://findly.tools/badges/findly-tools-badge-light.svg", alt: "Featured on Findly.tools", width: 175, height: 55 },
  { href: "https://sellwithboost.com", rel: "noopener noreferrer", label: "Listed on Sell With boost", src: "https://sellwithboost.com/badge/listing.svg", alt: "Listed on Sell With boost", width: 160, height: 40 },
  { href: "https://twelve.tools", rel: "noopener noreferrer", label: "Featured on Twelve Tools", src: "https://twelve.tools/badge0-white.svg", alt: "Featured on Twelve Tools", width: 148, height: 40 },
  // Served from public/ (not their CDN): the badge code they supplied was inline <svg>, too heavy to repeat (2026-10-09).
  { href: "https://francesaas.fr/saas/tooltrim", rel: "noopener", label: "Featured on FranceSaaS.fr", src: "/badges/francesaas-badge.svg", alt: "Featured on FranceSaaS.fr", width: 170, height: 54, title: "Profil du SaaS Tooltrim sur FranceSaaS.fr" },
];

/** The persona guides (« Par métier »): the pillar page of each trade, in both languages. */
const TRADES = [
  { fr: ["Designers", "meilleurs-outils-designer-freelance"], en: ["Designers", "best-tools-freelance-designer"] },
  { fr: ["Développeurs", "meilleurs-outils-developpeur-freelance"], en: ["Developers", "best-tools-freelance-developer"] },
  { fr: ["Consultants", "meilleurs-outils-consultant-freelance"], en: ["Consultants", "best-tools-freelance-consultant"] },
  { fr: ["Créateurs de contenu", "meilleurs-outils-createur-contenu-freelance"], en: ["Content creators", "best-tools-freelance-content-creator"] },
  { fr: ["Ops managers", "meilleurs-outils-ops-manager-freelance"], en: ["Ops managers", "best-tools-freelance-ops-manager"] },
] as const;

const Footer = () => {
  const { t, prefix, lang } = useLang();
  const location = useLocation();
  const year = new Date().getFullYear();
  // On Ma stack itself, « Construire ma stack » would point at the page being read.
  const onMyStack = /\/(ma-stack|my-stack)(\/|$)/.test(location.pathname);
  // The home page, where directories check their badge.
  const onHome = /^\/(fr|en)\/?$/.test(location.pathname);
  const languagePath = (target: "fr" | "en") => `${getLanguageSwitchPath(location.pathname, target)}${location.search}`;

  const groups: FooterGroup[] = [
    { id: "tools", title: t("Outils", "Tools"), links: [
      { label: t("Catalogue des outils", "Tool catalog"), to: `${prefix}/tools` },
      { label: t("Catégories", "Categories"), to: `${prefix}/category` },
      { label: t("Associer des outils", "Pair tools"), to: `${prefix}/explorer` },
      { label: t("Soumettre un outil", "Submit a tool"), to: `${prefix}/submit` },
    ] },
    { id: "ai", title: t("Outils pour l'IA", "Tools for AI"), links: [
      { label: t("Vue d'ensemble", "Overview"), to: `${prefix}/agents` },
      { label: t("Serveurs MCP", "MCP servers"), to: `${prefix}/mcp` },
      { label: "Skills", to: `${prefix}/skills` },
      { label: t("Premiers pas", "First steps"), to: `${prefix}/agents/start` },
    ] },
    { id: "decide", title: t("Décider", "Decide"), links: [
      { label: t("Comparatifs", "Comparisons"), to: `${prefix}/comparatifs` },
      { label: "Stacks", to: `${prefix}/stacks` },
      { label: "Guides", to: `${prefix}/guides` },
      { label: t("Ma stack", "My stack"), to: `${prefix}/ma-stack` },
    ] },
    { id: "trades", title: t("Par métier", "By trade"), links: TRADES.map((trade) => {
      const [label, slug] = lang === "en" ? trade.en : trade.fr;
      return { label, to: `${prefix}/guide/${slug}` };
    }) },
    { id: "tooltrim", title: "ToolTrim", links: [
      { label: t("À propos", "About"), to: `${prefix}/about` },
      { label: t("Méthode et transparence", "Method and transparency"), to: `${prefix}/transparency` },
      { label: t("Contact", "Contact"), to: `${prefix}/contact` },
    ] },
  ];

  return (
    <SiteFooter
      link={RouterLink}
      cut
      home={prefix || "/"}
      homeLabel={t("ToolTrim, accueil", "ToolTrim, home")}
      signature={t("Choisir, pas empiler.", "Choose, don't stack.")}
      gesture={<FooterTrim />}
      voice={t(
        "ToolTrim aide les freelances à choisir, comparer et rationaliser leurs outils SaaS, sans empiler les abonnements.",
        "ToolTrim helps freelancers choose, compare and streamline their SaaS tools without piling up subscriptions.",
      )}
      action={onMyStack ? undefined : (
        <Link {...footerActionAttrs()} to={`${prefix}/ma-stack`}><span>{t("Construire ma stack", "Build my stack")}</span><FooterActionArrow /></Link>
      )}
      indexLabel={t("Plan du site", "Site map")}
      groups={groups}
      badges={onHome ? BADGES : undefined}
      badgesLabel={t("Repéré sur", "Featured on")}
      copyright={`© ${year} ToolTrim`}
      legal={[
        { label: t("Mentions légales", "Legal notice"), to: `${prefix}/legal-notice` },
        { label: t("Confidentialité", "Privacy"), to: `${prefix}/privacy-policy` },
        { label: t("CGV", "Terms"), to: `${prefix}/terms` },
        { label: t("Préférences cookies", "Cookie preferences"), onClick: openCookiePreferences },
      ]}
      languagesLabel={t("Langue", "Language")}
      languageIcon={<Languages />}
      languages={(["fr", "en"] as const).map((code) => ({
        code,
        label: code === "fr" ? "Français" : "English",
        to: languagePath(code),
        current: code === lang,
        title: code === "fr" ? "Lire en français" : "Read in English",
      }))}
    />
  );
};

export default Footer;
