/**
 * Politique des liens sortants — POINT DE DÉCISION UNIQUE.
 *
 * Toute la stratégie tient dans la table POLITIQUE ci-dessous. Pour changer
 * d'avis, on modifie UNE ligne ici : aucun composant n'écrit `rel` à la main.
 * Avant ce module la valeur était dupliquée dans huit fichiers, tous en
 * dofollow — dont les liens affiliés, ce qui contrevient aux consignes Google.
 *
 * `noopener noreferrer` est ajouté systématiquement : c'est une protection
 * contre le détournement d'onglet, sans effet SEO. L'un ne remplace pas
 * l'autre.
 */

/** Nature du lien, et non l'endroit d'où il part. */
export type NatureLien =
  /** Lien affilié ou rémunéré. `sponsored` est EXIGÉ par Google sur tout lien
   *  payé — ne pas rebasculer en dofollow, ce n'est pas un arbitrage SEO mais
   *  une question de conformité. */
  | "affilie"
  /** Site officiel du produit, page tarifaire, source citée. C'est ici que se
   *  joue l'arbitrage : citer sa source en dofollow appuie la crédibilité
   *  éditoriale, mais transmet de l'autorité à ~1000 domaines. */
  | "source"
  /** Lien inséré dans le corps d'un article ou d'un guide. */
  | "article"
  /** Tout le reste : partage social, outils tiers, liens de service. */
  | "autre";

const POLITIQUE: Record<NatureLien, "dofollow" | "nofollow" | "sponsored"> = {
  affilie: "sponsored",
  source: "nofollow",
  article: "nofollow",
  autre: "nofollow",
};

const BASE = "noopener noreferrer";
const DOMAINES_EDITORIAUX_DOFOLLOW = new Set([
  "chronokura.com",
  "www.chronokura.com",
  "franklymail.com",
  "www.franklymail.com",
  "snappack.io",
  "www.snappack.io",
  "happia.fr",
  "www.happia.fr",
  "klark.app",
  "www.klark.app",
  "stellaflow.com",
  "www.stellaflow.com",
  "vulko.fr",
  "www.vulko.fr",
  "charik.app",
  "www.charik.app",
  "getorlo.app",
  "www.getorlo.app",
  "glyphe.eu",
  "www.glyphe.eu",
  "commute.bar",
  "www.commute.bar",
  "inspoai.io",
  "www.inspoai.io",
  "traceo.dev",
  "www.traceo.dev",
  "planeezy.com",
  "www.planeezy.com",
  "drone-ops-mission.fr",
  "www.drone-ops-mission.fr",
  "viso.ai",
  "www.viso.ai",
  "nicklaunches.com",
  "www.nicklaunches.com",
  "atelier-atypique.fr",
  "www.atelier-atypique.fr",
  "newbi.fr",
  "www.newbi.fr",
  "sovkern.com",
  "www.sovkern.com",
  "nebulasoftware.com",
  "www.nebulasoftware.com",
  "keybrum.com",
  "www.keybrum.com",
  "localdms.com",
  "www.localdms.com",
]);

/** Refuse les valeurs éditoriales corrompues que le navigateur interpréterait
 * sinon comme des chemins internes relatifs (par exemple `rapports).`). */
export function safeExternalUrl(url: string | null | undefined): string | undefined {
  const value = (url || "").trim();
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** Seul point d'appel externe de la table d'allowlist : utilisé à la fois pour
 * le CTA principal d'une fiche (relPourLienOutil) et pour les liens sortants
 * placés dans le corps d'un article (voir guideMarkdown.ts), pour qu'un
 * partenaire déclaré ici le reste partout où ToolTrim le cite, sans dupliquer
 * la liste. */
export function estLienEditorialDofollow(url: string): boolean {
  try {
    return DOMAINES_EDITORIAUX_DOFOLLOW.has(new URL(url).hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function relExterne(nature: NatureLien = "autre"): string {
  const regle = POLITIQUE[nature];
  return regle === "dofollow" ? BASE : `${regle} ${BASE}`;
}

/**
 * Détection d'un lien rémunéré à la FORME de l'URL, indépendamment du champ
 * qui la porte.
 *
 * Deux motifs, parce qu'un seul ne suffit pas :
 *  - le paramètre de requête (`?via=`, `?ref=`, `?fpr=`…), le cas courant ;
 *  - le domaine de plateforme d'affiliation, où le tracking est dans le
 *    sous-domaine ou le chemin. C'est ainsi que le lien PartnerStack de Lusha
 *    (`partnerstack.lusha.com/sghwggbyjyc2-omvn4r`) échappait à une recherche
 *    par paramètre.
 *
 * Sert de filet : si une URL de ce type se retrouve dans `website_url` au lieu
 * de `affiliate_link`, elle sera quand même marquée `sponsored`. Un lien payé
 * non déclaré est une infraction aux consignes Google, quel que soit le champ
 * de la base où il a atterri.
 */
const PARAM_TRACKING = /[?&](via|ref|referral|aff|affiliate|fpr|partner|sponsor|rfsn|tap_a|tap_s|lmref|irclickid|deal|promo)=/i;
const PLATEFORMES_AFFILIATION = /(^|\.)(partnerstack|impact|shareasale|cj|awin|refersion|tapfiliate|firstpromoter|affilae|lemonsqueezy|gumroad)\.(com|net|io)|partnerstack\.[a-z0-9-]+\.com|partners\.kit\.com/i;

export function estLienRemunere(url: string | null | undefined): boolean {
  const u = (url || "").trim();
  if (!u) return false;
  return PARAM_TRACKING.test(u) || PLATEFORMES_AFFILIATION.test(u);
}

/**
 * Le lien rapporte-t-il une commission à ToolTrim ? Sert à la mention VISIBLE sur la fiche, donc plus strict que
 * `relPourLienOutil` : une adresse qui diffère du site officiel sans porter de suivi (apollo.com, platform.claude.com)
 * n'est pas un lien affilié, et l'annoncer comme tel serait faux.
 *  - réseaux : Affilae, Awin (tidd.ly, awin1.com), PartnerStack (partnerlinks.io) ;
 *  - paramètre `ae=` d'Affilae sur le site du partenaire ;
 *  - sous-domaine de campagne suivi d'un jeton opaque (`try.gamma.app/bu5hfvmiagd8`).
 */
const RESEAUX_COMMISSION = /^(tidd\.ly|(www\.)?awin1\.com|lb\.affilae\.com|[a-z0-9-]+\.partnerlinks\.io)$/i;
const SOUS_DOMAINE_CAMPAGNE = /^(get|try|join|grow|go|start|free-trial|partners?|affiliates?|partnerstack)\./i;
const JETON_OPAQUE = /^\/(?=[a-z0-9-]*\d)[a-z0-9-]{10,}\/?$/i;

export function lienAvecCommission(url: string | null | undefined): boolean {
  const u = (url || "").trim();
  if (!u) return false;
  if (estLienRemunere(u)) return true;
  try {
    const { hostname, pathname, searchParams } = new URL(u);
    return RESEAUX_COMMISSION.test(hostname) || searchParams.has("ae")
      || (SOUS_DOMAINE_CAMPAGNE.test(hostname) && JETON_OPAQUE.test(pathname));
  } catch {
    return false;
  }
}

/** La mention visible, la même partout. `suite` dit ce que la commission ne change pas à cet endroit. */
export function mentionCommission(lang: string, suite: "note" | "avis" = "note"): string {
  return lang === "en"
    ? `Affiliate link: we earn a commission if you subscribe, at no extra cost to you. It doesn't affect ${suite === "note" ? "the score" : "our advice"}.`
    : `Lien affilié : on touche une commission si tu t’abonnes, sans surcoût pour toi. ${suite === "note" ? "La note" : "Notre avis"} n’en dépend pas.`;
}

/**
 * Cas des fiches outil : le CTA émet `affiliate_link` quand il existe, sinon
 * l'URL officielle. Le lien est rémunéré si l'URL émise est le lien affilié
 * déclaré, OU si sa forme trahit un tracking quel que soit le champ d'origine.
 */
export function relPourLienOutil(
  hrefEmis: string | null | undefined,
  affiliateLink: string | null | undefined,
  websiteUrl: string | null | undefined,
): string {
  const href = (hrefEmis || "").trim();
  const affilie = (affiliateLink || "").trim();
  const officiel = (websiteUrl || "").trim();
  const declareAffilie = !!href && !!affilie && href === affilie && affilie !== officiel;
  const remunere = declareAffilie || lienAvecCommission(href);
  if (!remunere && estLienEditorialDofollow(href)) return BASE;
  return relExterne(remunere ? "affilie" : "source");
}

/** Valeur brute pour les cas non-React (conversion markdown côté serveur). */
export const REL_ARTICLE = relExterne("article");
