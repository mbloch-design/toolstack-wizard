import { timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import type { VercelRequest, VercelResponse } from "../types/vercel-http.js";
import { AccountApiError, accountRpcError, getAccountServiceClient, requireAccount, requireAccountsEnabled } from "./_account-auth.js";
import { readAccountBody } from "./_account-body.js";
import { buildAlertMail, stopPage } from "./_stack-alert-mail.js";
import { parseCatalogue } from "./tool-md.js";
import { validatePersonalStack } from "../src/lib/personalStack.js";
import { PRICE_CHANGES } from "../src/lib/priceChanges.js";
import { stackAlerts } from "../src/lib/stackAlerts.js";

/*
 * Alertes de Ma stack par e-mail (29/12/2026), servies par /api/stack-alerts.
 * Comme les avis : pas une fonction Vercel de plus, /api/account-profile le sert quand resource=stack-alerts.
 * Éteint tant que STACK_ALERTS_ENABLED ne vaut pas « true ».
 *
 * GET  (session)            { enabled }
 * PUT  (session) {enabled, lang}   s'inscrire ou arrêter ; s'inscrire demande un e-mail confirmé.
 * GET  ?stop=jeton          la page d'arrêt, sans connexion ; n'arrête rien.
 * POST ?stop=jeton          arrête (bouton de la page, ou « Se désabonner » de la messagerie, RFC 8058).
 * GET  ?mode=daily          l'envoi du jour, réservé à la tâche planifiée (Bearer CRON_SECRET).
 */
type Rpc = (name: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>;
const rpc = (): Rpc => { const client = getAccountServiceClient(); return client.rpc.bind(client) as unknown as Rpc; };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const unavailable = () => new AccountApiError(503, "ALERTS_UNAVAILABLE");
/** L'offre gratuite de Resend s'arrête à 100 messages par jour, partagés avec les inscriptions, les mots de passe et les soumissions : 40 leur restent réservés. Le surplus d'alertes part le lendemain. */
export const DAILY_LIMIT = 60;
const PAGE = 100;

function parisToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function requireCron(req: VercelRequest): void {
  const secret = process.env.CRON_SECRET ?? "", given = Buffer.from(String(req.headers.authorization ?? "")), expected = Buffer.from(`Bearer ${secret}`);
  if (secret.length < 16 || given.length !== expected.length || !timingSafeEqual(given, expected)) throw new AccountApiError(401, "ALERTS_FORBIDDEN");
}

type Recipient = { owner: string; email: string; lang: "fr" | "en"; token: string; since: string; state: unknown };

async function daily(res: VercelResponse): Promise<void> {
  if (!process.env.RESEND_API_KEY) throw unavailable();
  const call = rpc(), today = parisToday(new Date()), resend = new Resend(process.env.RESEND_API_KEY);
  const response = await fetch("https://tooltrim.com/llms-full.txt");
  if (!response.ok) throw unavailable();
  const names = parseCatalogue(await response.text());
  const report = { read: 0, sent: 0, failed: 0, skipped: 0 };
  for (let after: string | null = null; report.sent + report.failed < DAILY_LIMIT;) {
    const { data, error } = await call("list_stack_alert_recipients", { p_after: after, p_limit: PAGE });
    if (error || !Array.isArray(data)) throw unavailable();
    const recipients = data as Recipient[];
    for (const person of recipients) {
      if (report.sent + report.failed >= DAILY_LIMIT) break;
      report.read += 1;
      let items;
      try { items = stackAlerts({ state: validatePersonalStack(person.state), today, since: person.since, changes: PRICE_CHANGES }).filter((item) => names.has(item.slug)); }
      catch { report.skipped += 1; continue; }
      if (!items.length) continue;
      // Claimed before sending: two runs at once cannot write twice to the same person.
      const claim = await call("claim_stack_alerts", { p_owner: person.owner, p_keys: items.map((item) => item.key) });
      if (claim.error || !Array.isArray(claim.data)) { report.skipped += 1; continue; }
      const claimed = new Set(claim.data as string[]), fresh = items.filter((item) => claimed.has(item.key));
      if (!fresh.length) continue;
      let refused = false;
      try {
        const mail = buildAlertMail({ to: person.email, lang: person.lang, token: person.token, items: fresh, name: (slug) => names.get(slug)!.name });
        const result = await resend.emails.send(mail, { idempotencyKey: `tt-alert/v1/${person.owner}/${today}` });
        refused = Boolean(result.error);
        if (!refused) report.sent += 1;
      } catch { report.failed += 1; continue; } // Unknown outcome: better one missed reminder than two.
      if (refused) { report.failed += 1; await call("release_stack_alerts", { p_owner: person.owner, p_keys: fresh.map((item) => item.key) }); }
    }
    if (recipients.length < PAGE) break;
    after = recipients[recipients.length - 1].owner;
  }
  res.status(200).json(report);
}

export async function stackAlertsHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  try {
    const stop = req.query.stop;
    // Stopping must keep working even when the alerts themselves are switched off.
    if (stop !== undefined) {
      if (typeof stop !== "string" || !UUID.test(stop)) throw new AccountApiError(400, "INVALID_ALERTS_REQUEST");
      if (req.method !== "GET" && req.method !== "POST") { res.setHeader("Allow", "GET, POST"); throw new AccountApiError(405, "METHOD_NOT_ALLOWED"); }
      if (req.method === "POST") { const { error } = await rpc()("stop_stack_alerts", { p_token: stop }); if (error) throw unavailable(); }
      res.setHeader("Content-Type", "text/html; charset=utf-8"); res.setHeader("X-Robots-Tag", "noindex"); res.setHeader("Referrer-Policy", "no-referrer");
      // Same answer for an unknown link: it says nothing about who is subscribed.
      res.status(200).send(stopPage(req.query.lang === "fr" ? "fr" : "en", req.method === "POST" ? "done" : "ask"));
      return;
    }
    requireAccountsEnabled();
    if (process.env.STACK_ALERTS_ENABLED !== "true") throw unavailable();
    if (req.query.mode === "daily") {
      if (req.method !== "GET") { res.setHeader("Allow", "GET"); throw new AccountApiError(405, "METHOD_NOT_ALLOWED"); }
      requireCron(req); await daily(res); return;
    }
    if (req.method !== "GET" && req.method !== "PUT") { res.setHeader("Allow", "GET, PUT"); throw new AccountApiError(405, "METHOD_NOT_ALLOWED"); }
    const body = req.method === "PUT" ? await readAccountBody(req, 512, "INVALID_ALERTS_REQUEST") as Record<string, unknown> | null : null;
    if (req.method === "PUT" && (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).sort().join(",") !== "enabled,lang"
      || typeof body.enabled !== "boolean" || (body.lang !== "fr" && body.lang !== "en"))) throw new AccountApiError(400, "INVALID_ALERTS_REQUEST");
    const account = await requireAccount(req), args = { p_owner: account.userId, p_session: account.sessionId };
    if (body?.enabled && !account.email) throw new AccountApiError(403, "EMAIL_NOT_CONFIRMED");
    const { data, error } = body ? await rpc()("set_stack_alerts", { ...args, p_enabled: body.enabled, p_lang: body.lang }) : await rpc()("read_stack_alerts", args);
    if (error) throw error.code === "PT401" || error.code === "PT409" ? accountRpcError(error) : unavailable();
    if (typeof data !== "boolean") throw unavailable();
    res.status(200).json({ enabled: data });
  } catch (cause) {
    const error = cause instanceof AccountApiError ? cause : unavailable();
    res.status(error.status).json({ error: { code: error.code } });
  }
}
