import type { VercelRequest, VercelResponse } from "../types/vercel-http.js";
import { AccountApiError, accountRpcError, getAccountServiceClient, requireAccount, requireAccountsEnabled } from "./_account-auth.js";
import { readAccountBody } from "./_account-body.js";
import {
  REVIEWS_PAGE, ReviewValidationError, isReviewId, isReviewKind, isReviewSlug, parseItemReview, parseItemReviewsPage,
  parseModerationReview, parseReviewInput, type ReviewKind,
} from "../src/lib/itemReviews.js";

/*
 * Avis des membres (04/12/2026), servis par /api/reviews.
 * Le Hobby de Vercel plafonne à 12 fonctions et le dépôt en compte déjà 12 : ce module n'est pas une fonction
 * à part (préfixe _), /api/account-profile le sert quand resource=reviews (réécriture dans vercel.json).
 *
 * GET    ?kind&slug[&page]       public : moyenne, répartition, une page d'avis ; avec une session, « mine » en plus.
 * PUT    ?kind&slug {rating,body,lang}   écrire ou modifier son avis (session obligatoire).
 * DELETE ?kind&slug               retirer son avis.
 * GET    ?mode=moderation[&page]  back-office : les derniers avis, masqués compris.
 * POST   ?mode=moderation {id,hidden}   masquer ou rétablir un avis.
 */
type Client = ReturnType<typeof getAccountServiceClient>;
// The generated Database types do not know these functions yet; the payloads are parsed below.
type Rpc = (name: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>;
const rpc = (client: Client) => client.rpc.bind(client) as unknown as Rpc;

function query(req: VercelRequest, name: string): string | undefined {
  const value = req.query[name];
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new AccountApiError(400, "INVALID_REVIEWS_QUERY");
  return value;
}
function page(req: VercelRequest, max: number): number {
  const raw = query(req, "page") ?? "1";
  const value = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < 1 || value > max) throw new AccountApiError(400, "INVALID_REVIEWS_QUERY");
  return value;
}
function item(req: VercelRequest): { kind: ReviewKind; slug: string } {
  const kind = query(req, "kind"), slug = query(req, "slug");
  if (!isReviewKind(kind) || !isReviewSlug(slug)) throw new AccountApiError(400, "INVALID_REVIEWS_QUERY");
  return { kind, slug };
}
function reviewError(error: { code?: string; message?: string }): AccountApiError {
  if (error.code === "PT400") return new AccountApiError(400, "INVALID_REVIEW");
  if (error.code === "PT401" || error.code === "PT409") return accountRpcError(error);
  return new AccountApiError(503, "REVIEWS_UNAVAILABLE");
}
/** Same server-held authority as the rest of the back-office: a confirmed email on BACKOFFICE_ADMIN_EMAILS. */
export async function requireModerator(req: VercelRequest) {
  const account = await requireAccount(req);
  const allowed = new Set((process.env.BACKOFFICE_ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
  if (!allowed.size) throw new AccountApiError(503, "BACKOFFICE_UNAVAILABLE");
  if (!account.email || !allowed.has(account.email.trim().toLowerCase())) throw new AccountApiError(403, "BACKOFFICE_FORBIDDEN");
  return account;
}

async function moderation(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") {
    const current = page(req, 1000);
    await requireModerator(req);
    const { data, error } = await rpc(getAccountServiceClient())("list_item_reviews_for_moderation", { p_limit: 50, p_offset: (current - 1) * 50 });
    if (error) throw reviewError(error);
    const value = data as { total?: unknown; reviews?: unknown } | null;
    if (!value || typeof value.total !== "number" || !Array.isArray(value.reviews)) throw new AccountApiError(503, "REVIEWS_UNAVAILABLE");
    res.status(200).json({ total: value.total, page: current, reviews: value.reviews.map(parseModerationReview) });
    return;
  }
  if (req.method === "POST") {
    const body = await readAccountBody(req, 1024, "INVALID_REVIEW_MODERATION");
    const input = body as Record<string, unknown> | null;
    if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).sort().join(",") !== "hidden,id"
      || !isReviewId(input.id) || typeof input.hidden !== "boolean") throw new AccountApiError(400, "INVALID_REVIEW_MODERATION");
    await requireModerator(req);
    const { data, error } = await rpc(getAccountServiceClient())("set_item_review_hidden", { p_id: input.id, p_hidden: input.hidden });
    if (error) throw reviewError(error);
    if (data !== true) throw new AccountApiError(404, "REVIEW_NOT_FOUND");
    res.status(200).json({ id: input.id, hidden: input.hidden });
    return;
  }
  res.setHeader("Allow", "GET, POST"); res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED" } });
}

export async function reviewsHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  try {
    requireAccountsEnabled();
    if (query(req, "mode") === "moderation") { await moderation(req, res); return; }
    if (req.method !== "GET" && req.method !== "PUT" && req.method !== "DELETE") {
      res.setHeader("Cache-Control", "no-store"); res.setHeader("Allow", "GET, PUT, DELETE");
      res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED" } }); return;
    }
    const { kind, slug } = item(req);
    if (req.method === "GET") {
      const current = page(req, 200);
      const signedIn = typeof req.headers.authorization === "string";
      const account = signedIn ? await requireAccount(req) : null;
      const client = getAccountServiceClient();
      const { data, error } = await rpc(client)("read_item_reviews", { p_kind: kind, p_slug: slug, p_limit: REVIEWS_PAGE, p_offset: (current - 1) * REVIEWS_PAGE });
      if (error) throw reviewError(error);
      const reviews = parseItemReviewsPage(data);
      let mine = null;
      if (account) {
        const own = await rpc(client)("read_my_item_review", { p_owner: account.userId, p_session: account.sessionId, p_kind: kind, p_slug: slug });
        if (own.error) throw reviewError(own.error);
        mine = own.data === null ? null : parseItemReview(own.data);
      }
      // Anonymous reads are the same for everyone: a short shared cache. A member's own review is never cached.
      res.setHeader("Cache-Control", account ? "no-store" : "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
      res.status(200).json({ ...reviews, page: current, ...(account ? { mine } : {}) });
      return;
    }
    res.setHeader("Cache-Control", "no-store");
    if (req.method === "PUT") {
      const input = parseReviewInput(await readAccountBody(req, 16384, "INVALID_REVIEW"));
      const account = await requireAccount(req);
      const { data, error } = await rpc(getAccountServiceClient())("save_item_review", {
        p_owner: account.userId, p_session: account.sessionId, p_kind: kind, p_slug: slug, p_rating: input.rating, p_body: input.body, p_lang: input.lang,
      });
      if (error) throw reviewError(error);
      res.status(200).json({ mine: parseItemReview(data) });
      return;
    }
    const account = await requireAccount(req);
    const { error } = await rpc(getAccountServiceClient())("delete_item_review", { p_owner: account.userId, p_session: account.sessionId, p_kind: kind, p_slug: slug });
    if (error) throw reviewError(error);
    res.status(200).json({ mine: null });
  } catch (cause) {
    const error = cause instanceof AccountApiError ? cause
      : cause instanceof ReviewValidationError ? new AccountApiError(cause.code === "INVALID_REVIEW_SOURCE" ? 503 : 400, cause.code === "INVALID_REVIEW_SOURCE" ? "REVIEWS_UNAVAILABLE" : "INVALID_REVIEW")
      : new AccountApiError(503, "REVIEWS_UNAVAILABLE");
    res.setHeader("Cache-Control", "no-store");
    res.status(error.status).json({ error: { code: error.code === "STACK_ACCOUNT_UNAVAILABLE" ? "REVIEWS_UNAVAILABLE" : error.code } });
  }
}
