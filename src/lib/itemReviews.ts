/*
 * Avis des membres (04/12/2026) : une note de 1 à 5 et un texte, sur une fiche outil, skill ou serveur MCP.
 * Partagé par l'API (api/_reviews.ts) et le site : les mêmes règles des deux côtés, la base les revérifie.
 * À ne pas confondre avec l'avis éditorial de ToolTrim (« Notre avis », `card`).
 */
export type ReviewKind = "tool" | "skill" | "mcp";
export type ReviewLang = "fr" | "en";
export const REVIEW_KINDS: readonly ReviewKind[] = ["tool", "skill", "mcp"];
export const REVIEW_BODY_MIN = 10;
export const REVIEW_BODY_MAX = 2000;
export const REVIEWS_PAGE = 5;
const SLUG = /^[a-z0-9][a-z0-9-]{0,119}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Same set as the database: line breaks and tabs are allowed, other control characters are not.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;

export type ReviewAuthor = { name: string | null; avatarUrl: string | null };
export type ItemReview = { id: string; rating: number; body: string; lang: ReviewLang; createdAt: string; updatedAt: string; hidden: boolean; author: ReviewAuthor;
  /** An assistant published it in the member's name, unread (29/12/2026). Always said next to the review. */
  writtenBy: "member" | "assistant" };
export type ReviewDistribution = Record<1 | 2 | 3 | 4 | 5, number>;
/** `count`, `average` and `distribution` are the members' only; what assistants wrote has its own figures. */
export type ItemReviewsPage = { assistants: { count: number; average: number | null }; count: number; average: number | null; distribution: ReviewDistribution; reviews: ItemReview[] };
export type ModerationReview = ItemReview & { kind: ReviewKind; slug: string };

export class ReviewValidationError extends Error {
  constructor(readonly code = "INVALID_REVIEW") { super(code); this.name = "ReviewValidationError"; }
}

export const isReviewKind = (value: unknown): value is ReviewKind => typeof value === "string" && (REVIEW_KINDS as readonly string[]).includes(value);
export const isReviewSlug = (value: unknown): value is string => typeof value === "string" && SLUG.test(value);
export const isReviewId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

/** The text as it will be stored: trimmed, within bounds, no hidden control character. Throws otherwise. */
export function normalizeReviewBody(value: unknown): string {
  if (typeof value !== "string" || CONTROL.test(value)) throw new ReviewValidationError();
  const body = value.trim();
  const length = [...body].length; // characters, as PostgreSQL counts them
  if (length < REVIEW_BODY_MIN || length > REVIEW_BODY_MAX) throw new ReviewValidationError();
  return body;
}
export function normalizeReviewRating(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 5) throw new ReviewValidationError();
  return value;
}

/** What a member sends: exactly a rating, a text and the language it is written in. */
export function parseReviewInput(value: unknown): { rating: number; body: string; lang: ReviewLang } {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new ReviewValidationError();
  const keys = Object.keys(value).sort().join(",");
  if (keys !== "body,lang,rating") throw new ReviewValidationError();
  const input = value as Record<string, unknown>;
  if (input.lang !== "fr" && input.lang !== "en") throw new ReviewValidationError();
  return { rating: normalizeReviewRating(input.rating), body: normalizeReviewBody(input.body), lang: input.lang };
}

const isDate = (value: unknown): value is string => typeof value === "string" && Number.isFinite(Date.parse(value));
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

export function parseItemReview(value: unknown): ItemReview {
  const r = value as Record<string, unknown> | null;
  const author = r?.author as Record<string, unknown> | null | undefined;
  if (!r || typeof r !== "object" || !isReviewId(r.id) || typeof r.body !== "string" || (r.lang !== "fr" && r.lang !== "en")
    || !isDate(r.createdAt) || !isDate(r.updatedAt) || typeof r.hidden !== "boolean" || !author || typeof author !== "object"
    || (r.writtenBy !== undefined && r.writtenBy !== "member" && r.writtenBy !== "assistant")
    || (author.name !== null && typeof author.name !== "string") || (author.avatarUrl !== null && typeof author.avatarUrl !== "string")) {
    throw new ReviewValidationError("INVALID_REVIEW_SOURCE");
  }
  return { id: r.id, rating: normalizeReviewRating(r.rating), body: r.body, lang: r.lang, createdAt: r.createdAt, updatedAt: r.updatedAt, hidden: r.hidden, writtenBy: r.writtenBy === "assistant" ? "assistant" : "member",
    author: { name: author.name as string | null, avatarUrl: author.avatarUrl as string | null } };
}

export function parseItemReviewsPage(value: unknown): ItemReviewsPage {
  const v = value as Record<string, unknown> | null;
  const d = v?.distribution as Record<string, unknown> | undefined;
  if (!v || typeof v !== "object" || !isCount(v.count) || !d || typeof d !== "object" || !Array.isArray(v.reviews)) throw new ReviewValidationError("INVALID_REVIEW_SOURCE");
  const distribution = {} as ReviewDistribution;
  for (const star of [1, 2, 3, 4, 5] as const) {
    if (!isCount(d[star])) throw new ReviewValidationError("INVALID_REVIEW_SOURCE");
    distribution[star] = d[star] as number;
  }
  // PostgREST may send the rounded numeric as a number or a string.
  const averageOf = (raw: unknown) => {
    const average = raw === null || raw === undefined ? null : Number(raw);
    if (average !== null && (!Number.isFinite(average) || average < 1 || average > 5)) throw new ReviewValidationError("INVALID_REVIEW_SOURCE");
    return average;
  };
  const average = averageOf(v.average);
  // Absent until the assistants' migration is applied.
  const a = (v.assistants ?? { count: 0, average: null }) as Record<string, unknown>;
  if (!isCount(a.count)) throw new ReviewValidationError("INVALID_REVIEW_SOURCE");
  return { assistants: { count: a.count, average: a.count === 0 ? null : averageOf(a.average) }, count: v.count, average: v.count === 0 ? null : average, distribution, reviews: v.reviews.map(parseItemReview) };
}

/** The page after the member wrote, edited or removed their own review: each figure moves on its own side only. */
export function withOwnReview(page: ItemReviewsPage, before: ItemReview | null, own: ItemReview | null): ItemReviewsPage {
  const distribution = { ...page.distribution };
  const sides = { member: { count: page.count, total: (page.average ?? 0) * page.count }, assistant: { count: page.assistants.count, total: (page.assistants.average ?? 0) * page.assistants.count } };
  for (const [review, step] of [[before, -1], [own, 1]] as const) {
    if (!review || review.hidden) continue;
    const side = sides[review.writtenBy];
    side.count += step; side.total += step * review.rating;
    if (review.writtenBy === "member") distribution[review.rating as 1] = Math.max(0, distribution[review.rating as 1] + step);
  }
  const average = ({ count, total }: { count: number; total: number }) => (count > 0 ? total / count : null);
  const others = page.reviews.filter((review) => review.id !== before?.id && review.id !== own?.id);
  return { count: sides.member.count, average: average(sides.member), distribution, assistants: { count: sides.assistant.count, average: average(sides.assistant) }, reviews: own && !own.hidden ? [own, ...others] : others };
}

export function parseModerationReview(value: unknown): ModerationReview {
  const v = value as Record<string, unknown> | null;
  if (!v || !isReviewKind(v.kind) || !isReviewSlug(v.slug)) throw new ReviewValidationError("INVALID_REVIEW_SOURCE");
  return { ...parseItemReview(v), kind: v.kind, slug: v.slug };
}
