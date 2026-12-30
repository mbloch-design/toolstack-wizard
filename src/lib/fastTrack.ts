/**
 * Coupe-file (29/12/2026) : 9 $, une fois, pour qu'une demande gratuite passe devant les autres.
 * Il achète la vitesse seulement : badge toujours demandé, lien nofollow, publication et note inchangées.
 * Partagé par l'API (api/_fast-track.ts) et le site : un seul produit, un seul délai, un seul prix affiché.
 *
 * Vide = éteint partout (page, API, conditions). Y mettre l'identifiant du produit Creem (« prod_… ») l'allume.
 */
export const FAST_TRACK_PRODUCT_ID: string = "prod_6Yb9oo1gHOY72T3fW8dfkS";
export const FAST_TRACK_PRICE = 9;
export const FAST_TRACK_DAYS = 10;
/** Le délai annoncé partout pour la file gratuite : 4 à 6 semaines environ. */
export const FREE_QUEUE_WEEKS = [4, 6] as const;
/** La langue de la personne au moment de payer : l'adresse de retour de Creem n'en porte pas. */
/** La demande partie payer, puis celle dont le serveur a confirmé le paiement : on ne lui propose plus de payer. */
export const FAST_TRACK_PENDING_KEY = "tooltrim:fast-track:pending";
export const FAST_TRACK_PAID_KEY = "tooltrim:fast-track:paid";
export const FAST_TRACK_LANG_KEY = "tt_fast_track_lang";
/** Le site de la demande partie payer : la fiche prioritaire proposée au retour le reprend. */
export const FAST_TRACK_SITE_KEY = "tooltrim:fast-track:site";
/**
 * Essai de Michael (29/12/2026) : qui vient de payer le coupe-file a la fiche prioritaire à -50 %, au lieu d'un remboursement des 9 $.
 * Le code existe dans Creem, sur ce seul produit. Vide = plus de remise. `discount_code` dans le lien l'applique (constaté, non documenté) :
 * la page affiche donc aussi le code, à saisir au paiement si besoin.
 */
export const PRIORITY_PROMO = { code: "T6OVH6I6B5", percent: 50, fr: "14,50\u00a0$", en: "$14.50", amount: 14.5 };
/** The 29 $ form with the tool filled in and the -50 % on, for the email sent after a paid fast track. Read once by SubmitToolPage. */
export const PRIORITY_FROM_EMAIL = "fast-track-email";
export function priorityFromEmailUrl(lang: "fr" | "en", toolName: string, toolUrl: string): string {
  return `https://tooltrim.com/${lang}/submit?${new URLSearchParams({ from: PRIORITY_FROM_EMAIL, product: toolName, url: toolUrl })}`;
}
/** The payment page of the fast track, for one request. */
export function fastTrackPaymentUrl(productId: string, submissionId: string, toolUrl: string): string {
  const url = new URL(`https://www.creem.io/payment/${productId}`);
  url.searchParams.set("metadata[tooltrim_submission_id]", submissionId);
  url.searchParams.set("metadata[tooltrim_tool_url]", toolUrl);
  return url.href;
}
export const PRIORITY_PROMO_KEY = "tooltrim:priority-promo";

/**
 * Le dernier jour pour répondre (AAAA-MM-JJ, heure de Paris) : 10 jours ouvrés après le jour du paiement.
 * Samedis et dimanches seulement : un jour férié compté comme ouvré avance la date, jamais l'inverse.
 */
export function fastTrackDueOn(paidAt: number): string {
  const day = new Date(`${parisDay(paidAt)}T00:00:00Z`);
  for (let left = FAST_TRACK_DAYS; left > 0;) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (day.getUTCDay() !== 0 && day.getUTCDay() !== 6) left -= 1;
  }
  return day.toISOString().slice(0, 10);
}

export function parisDay(at: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}

export const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));

/** « 12 janvier 2027 » / “12 January 2027”. */
export function formatDay(day: string, lang: string): string {
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
}

const DAY = 86_400_000;
/** Si la personne paie maintenant : la date promise. Sinon : la fin haute de l'attente estimée. */
export function waits(now: number) {
  const freeUntil = new Date(Date.parse(parisDay(now)) + FREE_QUEUE_WEEKS[1] * 7 * DAY).toISOString().slice(0, 10);
  return { dueOn: fastTrackDueOn(now), freeUntil };
}

/** « 12 janvier » / “12 January”, sans l'année : une date proche. */
export function formatNearDay(day: string, lang: string): string {
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
}

/** Ce que le back-office montre d'une demande coupe-file payée. */
export type FastTrackRequest = {
  submissionId: string; toolName: string; toolUrl: string; email: string | null;
  paidAt: number; dueOn: string; handledAt: number | null; notified: boolean;
};
