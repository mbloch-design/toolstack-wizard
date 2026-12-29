import type { VercelRequest, VercelResponse } from "../types/vercel-http.js";
import { AccountApiError, accountRpcError, getAccountServiceClient, requireAccount } from "./_account-auth.js";
import { readAccountBody } from "./_account-body.js";

/*
 * What the person lets each connected assistant do (29/12/2026), served by /api/assistants through the account-profile
 * function (Vercel's limit of 12). Called with the person's own session: an assistant's token is refused by requireAccount.
 *
 * GET                                       the rights given, by assistant.
 * PUT {clientId, readStack, writeReviews}   give or take back; both false removes the line.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function assistantsHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (process.env.STACK_ACCOUNT_ENABLED !== "true" || process.env.STACK_ASSISTANT_ENABLED !== "true") throw new AccountApiError(503, "ASSISTANTS_DISABLED");
    if (req.method !== "GET" && req.method !== "PUT") {
      res.setHeader("Allow", "GET, PUT"); res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED" } }); return;
    }
    if (req.method === "GET") {
      const { userId, sessionId } = await requireAccount(req);
      const { data, error } = await getAccountServiceClient().rpc("list_assistant_rights", { p_owner: userId, p_session: sessionId });
      if (error) throw accountRpcError(error);
      res.status(200).json({ rights: data ?? [] }); return;
    }
    const body = await readAccountBody(req, 1024, "INVALID_ASSISTANT_RIGHTS") as Record<string, unknown> | null;
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).sort().join(",") !== "clientId,readStack,writeReviews"
      || typeof body.clientId !== "string" || !UUID.test(body.clientId) || typeof body.readStack !== "boolean" || typeof body.writeReviews !== "boolean") {
      throw new AccountApiError(400, "INVALID_ASSISTANT_RIGHTS");
    }
    // Reviews have their own switch: closed, the right cannot be given, only taken back.
    if (body.writeReviews && process.env.ASSISTANT_REVIEWS_ENABLED !== "true") throw new AccountApiError(403, "ASSISTANT_REVIEWS_DISABLED");
    const { userId, sessionId } = await requireAccount(req);
    const { error } = await getAccountServiceClient().rpc("set_assistant_rights", { p_owner: userId, p_session: sessionId, p_client: body.clientId, p_read_stack: body.readStack, p_write_reviews: body.writeReviews });
    if (error) throw accountRpcError(error);
    res.status(200).json({ clientId: body.clientId, readStack: body.readStack, writeReviews: body.writeReviews });
  } catch (cause) {
    const error = cause instanceof AccountApiError ? cause : new AccountApiError(503, "ASSISTANTS_UNAVAILABLE");
    res.status(error.status).json({ error: { code: error.code } });
  }
}
