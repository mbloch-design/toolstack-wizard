import { createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import type { VercelRequest, VercelResponse } from "../types/vercel-http.js";
import { AccountApiError, requireAccountsEnabled } from "./_account-auth.js";
import { readAccountBody } from "./_account-body.js";
import { readPaidCheckout, validCheckoutId } from "./_payment-verification.js";
import { escapeHtml, mailHtml } from "./_mail-layout.js";
import { requireModerator } from "./_reviews.js";
import { validSubmissionId, type MailPayload } from "./_submission-contract.js";
import { SUBMISSION_HASH, SubmissionStoreError, getSubmission, redisCommand } from "./_submission-store.js";
import { FAST_TRACK_PRICE, FAST_TRACK_PRODUCT_ID, PRIORITY_PROMO, fastTrackDueOn, formatDay, formatNearDay, isDay, priorityFromEmailUrl, type FastTrackRequest } from "../src/lib/fastTrack.js";

/*
 * Coupe-file (29/12/2026) : une demande gratuite déjà enregistrée passe devant les autres.
 * Le retour du navigateur ne donne qu'un identifiant de checkout. Tout le reste vient de Creem (payé, bon produit,
 * quelle demande) et du registre des soumissions, relus ici. La demande gratuite n'est jamais modifiée :
 * le coupe-file est une entrée à part, « fast-track:<id> », dans le même hash (donc dans la même sauvegarde).
 */
export class FastTrackError extends Error {
  constructor(public readonly status: 404 | 409, code: string) { super(code); }
}
type Entry = {
  version: 1; submissionId: string; checkoutId: string; toolName: string; toolUrl: string; email: string | null;
  lang: "fr" | "en"; paidAt: number; dueOn: string; notifiedAt?: number; handledAt?: number;
};
const field = (id: string) => `fast-track:${id}`;
const stamp = (value: unknown) => value === undefined || (typeof value === "number" && Number.isFinite(value) && value > 0);

function parseEntry(raw: unknown): Entry {
  try {
    if (typeof raw !== "string") throw new Error();
    const e = JSON.parse(raw) as Entry;
    if (e.version !== 1 || !validSubmissionId(e.submissionId) || !validCheckoutId(e.checkoutId)
      || typeof e.toolName !== "string" || typeof e.toolUrl !== "string" || (e.email !== null && typeof e.email !== "string")
      || !["fr", "en"].includes(e.lang) || e.paidAt === undefined || !stamp(e.paidAt) || !isDay(e.dueOn)
      || !stamp(e.notifiedAt) || !stamp(e.handledAt)) throw new Error();
    return e;
  } catch { throw new SubmissionStoreError(); }
}

// Sets or clears one timestamp without rewriting what another request changed meanwhile.
export const PATCH_SCRIPT = `
local raw=redis.call('HGET',KEYS[1],ARGV[1])
if not raw then return nil end
local e=cjson.decode(raw)
if ARGV[3]=='' then e[ARGV[2]]=nil else e[ARGV[2]]=tonumber(ARGV[3]) end
local encoded=cjson.encode(e)
redis.call('HSET',KEYS[1],ARGV[1],encoded)
return encoded
`;
async function patch(id: string, key: "notifiedAt" | "handledAt", value: number | null): Promise<Entry | null> {
  const raw = await redisCommand(["EVAL", PATCH_SCRIPT, 1, SUBMISSION_HASH, field(id), key, value ?? ""]);
  return raw === null ? null : parseEntry(raw);
}

const oneLine = (value: string) => value.replace(/[\r\n]/g, " ");
const FROM = "ToolTrim <contact@tooltrim.com>";
const TEAM = "contact@tooltrim.com";

async function send(payload: MailPayload, idempotencyKey: string): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      new Resend(process.env.RESEND_API_KEY).emails.send(payload, { idempotencyKey }),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("email_timeout")), 8000); }),
    ]);
    return !result.error && Boolean(result.data?.id);
  } catch { return false; } finally { if (timer) clearTimeout(timer); }
}

export function fastTrackMails(e: Entry): { internal: MailPayload; confirmation: MailPayload | null } {
  const t = (fr: string, en: string) => e.lang === "fr" ? fr : en;
  const name = escapeHtml(e.toolName);
  const internal: MailPayload = {
    from: FROM, to: TEAM, ...(e.email ? { replyTo: e.email } : {}),
    subject: `[COUPE-FILE PAYÉ · ${FAST_TRACK_PRICE} $] ${oneLine(e.toolName)} : réponse au plus tard le ${formatDay(e.dueOn, "fr")}`,
    html: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;border-collapse:separate;">
        <tr><td style="padding:18px 20px;background:#1E52F1;color:#FFFFFF;border-radius:10px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.8px;">COUPE-FILE · ${FAST_TRACK_PRICE} $ PAYÉS</p>
          <p style="margin:0;font-size:18px;font-weight:700;">À traiter en priorité. Réponse au plus tard le ${formatDay(e.dueOn, "fr")}.</p>
        </td></tr>
      </table>
      <p><strong>Outil :</strong> ${name}</p><p><strong>Site officiel :</strong> ${escapeHtml(e.toolUrl)}</p>
      <p><strong>Email :</strong> ${escapeHtml(e.email ?? "inconnu, voir la demande d'origine")}</p>
      <hr /><p>La demande gratuite complète est dans l'email [3/3] reçu à son envoi. Le badge reste demandé, le lien reste nofollow et la note ne change pas.</p>
      <p><strong>Si tu refuses l'outil :</strong> rembourse la commande dans Creem (checkout ${escapeHtml(e.checkoutId)}).</p>`,
  };
  const confirmation: MailPayload | null = e.email ? {
    from: FROM, to: e.email, replyTo: TEAM,
    subject: t(`Votre demande passe devant : ${oneLine(e.toolName)}`, `Your request moves to the front: ${oneLine(e.toolName)}`),
    html: mailHtml({
      lang: e.lang, title: t("Votre demande passe devant.", "Your request moves to the front."),
      preview: t(`Réponse le ${formatDay(e.dueOn, "fr")} au plus tard.`, `Answer by ${formatDay(e.dueOn, "en")}.`),
      paragraphs: [t(`Votre paiement est confirmé. Nous examinons <strong>${name}</strong> en priorité.`, `Your payment is confirmed. We are reviewing <strong>${name}</strong> as a priority.`)],
      when: { label: t("Notre réponse", "Our answer"), value: t(`Le ${formatNearDay(e.dueOn, "fr")} au plus tard`, `By ${formatNearDay(e.dueOn, "en")}`) },
      after: t("Gardez le badge sur votre site d’ici là. Si nous ne retenons pas votre outil, nous vous remboursons.", "Keep the badge on your site until then. If we do not select your tool, we refund you."),
      offer: {
        label: PRIORITY_PROMO.code ? t(`Fiche prioritaire · -${PRIORITY_PROMO.percent}&nbsp;%`, `Priority review · ${PRIORITY_PROMO.percent}% off`) : t("Fiche prioritaire", "Priority review"),
        title: t("Un lien dofollow vers votre site", "A dofollow link to your site"),
        text: t("Votre fiche en ligne sous 5&nbsp;jours ouvrés, sans badge, sauf outil contraire à nos conditions. La note n’en dépend jamais.", "Your review live within 5&nbsp;business days, no badge, unless the tool breaches our terms. The score never depends on it."),
        action: t(`Choisir la fiche · ${PRIORITY_PROMO.code ? PRIORITY_PROMO.fr : "29\u00a0$"}`, `Get the review · ${PRIORITY_PROMO.code ? PRIORITY_PROMO.en : "$29"}`),
        href: priorityFromEmailUrl(e.lang, e.toolName, e.toolUrl),
        ...(PRIORITY_PROMO.code ? { note: t(`Au lieu de 29&nbsp;$, avec votre code ${PRIORITY_PROMO.code}. S’il n’apparaît pas au paiement, saisissez-le.`, `Instead of $29, with your code ${PRIORITY_PROMO.code}. If it is missing at checkout, type it in.`) } : {}),
      },
    }),
  } : null;
  return { internal, confirmation };
}

async function notify(e: Entry): Promise<void> {
  if (e.notifiedAt) return;
  const { internal, confirmation } = fastTrackMails(e);
  // Stable keys: a page reloaded after a failed email does not send the other one twice.
  const sent = await Promise.all([
    send(internal, `tt-fast-track/v1/${e.checkoutId}/internal`),
    confirmation ? send(confirmation, `tt-fast-track/v1/${e.checkoutId}/confirmation`) : true,
  ]);
  if (sent.every(Boolean)) await patch(e.submissionId, "notifiedAt", Date.now());
}

export type FastTrackConfirmation = { verified: true; toolName: string; dueOn: string; lang: "fr" | "en"; duplicate: boolean };

/** Called on the return from Creem, as many times as the page is reloaded: the first call records, the others read. */
export async function confirmFastTrack(checkoutId: unknown): Promise<FastTrackConfirmation> {
  const metadata = await readPaidCheckout(checkoutId, FAST_TRACK_PRODUCT_ID);
  const id = metadata.tooltrim_submission_id;
  if (!validSubmissionId(id)) throw new FastTrackError(409, "fast_track_unmatched");
  const key = field(id);
  const known = await redisCommand(["HGET", SUBMISSION_HASH, key]);
  let entry = known === null ? null : parseEntry(known);
  if (!entry) {
    const request = await getSubmission(id);
    // A priority review (29 $) is already ahead; a suspended or unknown request has nothing to speed up.
    if (!request || request.checkoutId || request.state !== "accepted") throw new FastTrackError(409, "fast_track_unmatched");
    const paidAt = Date.now();
    const url = request.tool?.url ?? (typeof metadata.tooltrim_tool_url === "string" ? metadata.tooltrim_tool_url.slice(0, 300) : "");
    const created: Entry = {
      version: 1, submissionId: id, checkoutId: String(checkoutId), toolName: request.tool?.name || url || id, toolUrl: url,
      email: request.jobs.confirmation.payload?.to ?? null, lang: request.tool?.lang ?? "fr", paidAt, dueOn: fastTrackDueOn(paidAt),
    };
    const written = await redisCommand(["HSETNX", SUBMISSION_HASH, key, JSON.stringify(created)]);
    entry = written === 1 ? created : parseEntry(await redisCommand(["HGET", SUBMISSION_HASH, key]));
  }
  const duplicate = entry.checkoutId !== checkoutId;
  try {
    if (duplicate) await send({
      from: FROM, to: TEAM, subject: `[COUPE-FILE] Payé deux fois, à rembourser : ${oneLine(entry.toolName)}`,
      html: `<p>${escapeHtml(entry.toolName)} avait déjà un coupe-file. Rembourse ce second paiement dans Creem : checkout ${escapeHtml(checkoutId)}.</p>`,
    }, `tt-fast-track/v1/${checkoutId}/duplicate`);
    else await notify(entry);
  } catch { /* Recorded: the back-office shows the request even when an email fails. */ }
  return { verified: true, toolName: entry.toolName, dueOn: entry.dueOn, lang: entry.lang, duplicate };
}

async function rawBody(req: VercelRequest, maxBytes: number): Promise<Buffer | null> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.byteLength;
    if (bytes > maxBytes) return null;
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}
function signed(raw: Buffer, signature: unknown, secret: string): boolean {
  const expected = Buffer.from(createHmac("sha256", secret).update(raw).digest("hex"));
  const actual = Buffer.from(typeof signature === "string" ? signature : "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/**
 * Creem tells the server directly (POST /api/creem-webhook), so a buyer who closes the page is still followed.
 * The signature proves the sender; the payment itself is read again from Creem, exactly as on the return page.
 * Creem retries anything but a 2xx: 503 means « later », 200 means recorded or not ours (the 29 $ review).
 */
export async function creemWebhookHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); res.status(405).json({ error: "method_not_allowed" }); return; }
  const secret = process.env.CREEM_WEBHOOK_SECRET;
  if (!secret) { res.status(503).json({ error: "webhook_unavailable" }); return; }
  const raw = await rawBody(req, 256 * 1024);
  if (!raw) { res.status(413).json({ error: "payload_too_large" }); return; }
  if (!signed(raw, req.headers["creem-signature"], secret)) { res.status(401).json({ error: "invalid_signature" }); return; }
  let event: { eventType?: unknown; object?: { id?: unknown; product?: { id?: unknown } | string } } | null;
  try { event = JSON.parse(raw.toString("utf8")); } catch { res.status(400).json({ error: "invalid_event" }); return; }
  const product = event?.object?.product;
  if (!FAST_TRACK_PRODUCT_ID || event?.eventType !== "checkout.completed" || (typeof product === "string" ? product : product?.id) !== FAST_TRACK_PRODUCT_ID) {
    res.status(200).json({ received: true }); return;
  }
  const checkoutId = event.object?.id;
  try {
    await confirmFastTrack(checkoutId);
    res.status(200).json({ received: true });
  } catch (error) {
    // Paid, but for no request we know: retrying cannot help, a person has to look.
    const told = error instanceof FastTrackError && await send({
      from: FROM, to: TEAM, subject: "[COUPE-FILE] Paiement sans demande retrouvée",
      html: `<p>Un coupe-file a été payé, mais aucune demande gratuite ne correspond. Retrouve la commande dans Creem, puis contacte la personne ou rembourse-la : checkout ${escapeHtml(checkoutId)}.</p>`,
    }, `tt-fast-track/v1/${checkoutId}/unmatched`);
    res.status(told ? 200 : 503).json(told ? { received: true } : { error: "retry_later" });
  }
}

const view = (e: Entry): FastTrackRequest => ({
  submissionId: e.submissionId, toolName: e.toolName, toolUrl: e.toolUrl, email: e.email,
  paidAt: e.paidAt, dueOn: e.dueOn, handledAt: e.handledAt ?? null, notified: Boolean(e.notifiedAt),
});

/** To answer first: open requests by deadline, then the handled ones, latest first. */
export async function listFastTrack(): Promise<FastTrackRequest[]> {
  const entries = new Map<string, Entry>();
  let cursor = "0";
  for (let turn = 0; turn < 50; turn++) {
    const page = await redisCommand(["HSCAN", SUBMISSION_HASH, cursor, "MATCH", field("*"), "COUNT", 1000]);
    if (!Array.isArray(page) || typeof page[0] !== "string" || !Array.isArray(page[1])) throw new SubmissionStoreError();
    for (let i = 1; i < page[1].length; i += 2) { const e = parseEntry(page[1][i]); entries.set(e.submissionId, e); }
    cursor = page[0];
    if (cursor === "0") return [...entries.values()].map(view).sort((a, b) =>
      Number(a.handledAt !== null) - Number(b.handledAt !== null)
      || (a.handledAt !== null && b.handledAt !== null ? b.handledAt - a.handledAt : a.dueOn.localeCompare(b.dueOn) || a.paidAt - b.paidAt));
  }
  throw new SubmissionStoreError();
}

/** GET: the paid requests. POST {id, handled}: answered, or back in the list. Served by /api/fast-track (see vercel.json). */
export async function fastTrackAdminHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  try {
    requireAccountsEnabled();
    if (req.method === "GET") {
      await requireModerator(req);
      res.status(200).json({ requests: await listFastTrack() }); return;
    }
    if (req.method === "POST") {
      const input = await readAccountBody(req, 1024, "INVALID_FAST_TRACK") as Record<string, unknown> | null;
      if (!input || typeof input !== "object" || !validSubmissionId(input.id) || typeof input.handled !== "boolean") throw new AccountApiError(400, "INVALID_FAST_TRACK");
      await requireModerator(req);
      const entry = await patch(input.id, "handledAt", input.handled ? Date.now() : null);
      if (!entry) throw new AccountApiError(404, "FAST_TRACK_NOT_FOUND");
      res.status(200).json({ request: view(entry) }); return;
    }
    res.setHeader("Allow", "GET, POST"); res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED" } });
  } catch (cause) {
    const error = cause instanceof AccountApiError ? cause : new AccountApiError(503, "FAST_TRACK_UNAVAILABLE");
    res.status(error.status).json({ error: { code: error.code } });
  }
}
