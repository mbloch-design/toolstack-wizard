import { parseItemReview, parseItemReviewsPage, parseModerationReview, type ItemReview, type ItemReviewsPage, type ModerationReview, type ReviewKind, type ReviewLang } from "./itemReviews";

/** Avis des membres : le site parle à /api/reviews (servi par la fonction account-profile, voir api/_reviews.ts). */
export class ItemReviewsApiError extends Error {
  constructor(readonly status: number, readonly code: string) { super(code); this.name = "ItemReviewsApiError"; }
}
async function request<T>(url: string, init: RequestInit, parse: (value: unknown) => T): Promise<T> {
  let response: Response;
  try { response = await fetch(url, init); }
  catch { throw new ItemReviewsApiError(0, init.signal?.aborted ? "REVIEWS_CANCELLED" : "REVIEWS_NETWORK_ERROR"); }
  let value: unknown;
  try { value = await response.json(); } catch { throw new ItemReviewsApiError(response.ok ? 503 : response.status, "REVIEWS_UNAVAILABLE"); }
  if (!response.ok) {
    const error = value && typeof value === "object" && "error" in value ? (value as { error: unknown }).error : null;
    const code = error && typeof error === "object" && "code" in error && typeof (error as { code: unknown }).code === "string" ? (error as { code: string }).code : "REVIEWS_UNAVAILABLE";
    throw new ItemReviewsApiError(response.status, code);
  }
  try { return parse(value); } catch { throw new ItemReviewsApiError(503, "REVIEWS_UNAVAILABLE"); }
}
const itemUrl = (kind: ReviewKind, slug: string, page = 1) => `/api/reviews?kind=${kind}&slug=${encodeURIComponent(slug)}${page > 1 ? `&page=${page}` : ""}`;
const auth = (token: string | null): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {});
const mineOf = (value: unknown) => {
  const mine = value && typeof value === "object" && "mine" in value ? (value as { mine: unknown }).mine : undefined;
  return mine === null || mine === undefined ? null : parseItemReview(mine);
};

export type ItemReviewsResult = ItemReviewsPage & { page: number; mine: ItemReview | null };
export function loadItemReviews(kind: ReviewKind, slug: string, token: string | null, page = 1, signal?: AbortSignal): Promise<ItemReviewsResult> {
  return request(itemUrl(kind, slug, page), { signal, headers: auth(token), ...(token ? { cache: "no-store" as const } : {}) },
    (value) => ({ ...parseItemReviewsPage(value), page, mine: mineOf(value) }));
}
export function saveItemReview(kind: ReviewKind, slug: string, token: string, input: { rating: number; body: string; lang: ReviewLang }): Promise<ItemReview> {
  return request(itemUrl(kind, slug), { method: "PUT", cache: "no-store", headers: { ...auth(token), "Content-Type": "application/json" }, body: JSON.stringify(input) },
    (value) => { const mine = mineOf(value); if (!mine) throw new Error("missing"); return mine; });
}
export function deleteItemReview(kind: ReviewKind, slug: string, token: string): Promise<null> {
  return request(itemUrl(kind, slug), { method: "DELETE", cache: "no-store", headers: auth(token) }, () => null);
}
export function loadModerationReviews(token: string, page = 1, signal?: AbortSignal): Promise<{ total: number; page: number; reviews: ModerationReview[] }> {
  return request(`/api/reviews?mode=moderation${page > 1 ? `&page=${page}` : ""}`, { signal, cache: "no-store", headers: auth(token) }, (value) => {
    const v = value as { total?: unknown; reviews?: unknown };
    if (typeof v?.total !== "number" || !Array.isArray(v.reviews)) throw new Error("shape");
    return { total: v.total, page, reviews: v.reviews.map(parseModerationReview) };
  });
}
export function setReviewHidden(token: string, id: string, hidden: boolean): Promise<{ id: string; hidden: boolean }> {
  return request("/api/reviews?mode=moderation", { method: "POST", cache: "no-store", headers: { ...auth(token), "Content-Type": "application/json" }, body: JSON.stringify({ id, hidden }) },
    () => ({ id, hidden }));
}
