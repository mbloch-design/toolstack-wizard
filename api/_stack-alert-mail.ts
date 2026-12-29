import type { AlertItem } from "../src/lib/stackAlerts.js";
import { longDay } from "../src/lib/stackRenewals.js";

/** Le message d'alerte de Ma stack : une phrase par outil, un bouton, un lien d'arrêt. Aucune promotion, aucun lien affilié. */
export const ALERT_FROM = "ToolTrim <alertes@tooltrim.com>";
const SITE = "https://tooltrim.com";
const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
const isTokenShape = (value: string) => /^[0-9a-f-]{36}$/.test(value);

export type AlertMail = { from: string; to: string; replyTo: string; subject: string; html: string; text: string; headers: Record<string, string> };

export function buildAlertMail({ to, lang, token, items, name }: { to: string; lang: "fr" | "en"; token: string; items: AlertItem[]; name: (slug: string) => string }): AlertMail {
  if (!items.length || !isTokenShape(token)) throw new Error("INVALID_ALERT_MAIL");
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const day = (date: string) => longDay(date, lang);
  const money = (amount: number, currency: string) => new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount);
  const rows = items.map((item) => {
    const tool = name(item.slug), url = `${SITE}/${lang}/ma-stack?outil=${encodeURIComponent(item.slug)}&rappel=email`;
    if (item.kind === "renewal") {
      const when = item.days === 0 ? t("aujourd'hui", "today") : item.days === 1 ? t("demain", "tomorrow") : t(`le ${day(item.date)}`, `on ${day(item.date)}`);
      return { url, title: item.repeat === "yearly" ? t(`${tool} se renouvelle ${when}`, `${tool} renews ${when}`) : t(`${tool} : votre offre se termine ${when}`, `${tool}: your offer ends ${when}`),
        detail: t("Garder ou arrêter ? C'est le bon moment pour décider.", "Keep or stop? Now is the right time to decide.") };
    }
    const { change } = item, per = change.period === "monthly" ? t("/mois", "/mo") : t("/an", "/yr");
    return { url, title: change.after > change.before ? t(`${tool} augmente`, `${tool} costs more`) : t(`${tool} baisse`, `${tool} costs less`),
      detail: t(`Formule ${change.plan} : ${money(change.before, change.currency)} avant, ${money(change.after, change.currency)}${per} depuis le ${day(change.effectiveOn)}`, `${change.plan} plan: ${money(change.before, change.currency)} before, ${money(change.after, change.currency)}${per} since ${day(change.effectiveOn)}`)
        + (change.market ? t(` (tarif ${change.market.fr}).`, ` (${change.market.en} price).`) : ".") };
  });
  const subject = (items.length === 1 ? rows[0].title : t(`${rows[0].title}, et ${items.length - 1} autre${items.length > 2 ? "s" : ""} à regarder`, `${rows[0].title}, and ${items.length - 1} more to check`)).replace(/[\r\n]+/g, " ");
  const stop = `${SITE}/api/stack-alerts?stop=${token}&lang=${lang}`;
  const why = t("Vous recevez ce message car vous avez demandé les alertes de Ma stack.", "You are receiving this because you asked for My stack alerts.");
  const cta = t("Ouvrir Ma stack", "Open My stack");
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#F6F5F4;color:#0F0F0F;font-family:'Uncut Sans',Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F6F5F4;padding:40px 16px;"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E6E6E6;border-radius:12px;">
<tr><td style="padding:24px 32px;border-bottom:1px solid #E6E6E6;"><img src="${SITE}/logo-tooltrim-email.svg" width="136" height="30" alt="ToolTrim" style="display:block;border:0;"></td></tr>
<tr><td style="padding:16px 32px 32px;">
${rows.map((row) => `<div style="padding:20px 0;border-bottom:1px solid #E6E6E6;"><p style="margin:0 0 6px;font-size:19px;line-height:1.3;font-weight:600;"><a href="${escapeHtml(row.url)}" style="color:#0F0F0F;text-decoration:none;">${escapeHtml(row.title)}</a></p><p style="margin:0;font-size:15px;line-height:1.55;color:#6F6F68;">${escapeHtml(row.detail)}</p></div>`).join("\n")}
<p style="margin:28px 0 0;"><a href="${escapeHtml(rows[0].url)}" style="display:inline-block;padding:13px 20px;background:#0F0F0F;border-radius:7px;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;">${cta}</a></p>
</td></tr></table>
<p style="max-width:560px;margin:24px auto 0;font-size:13px;line-height:1.6;color:#6F6F68;">${why}<br><a href="${escapeHtml(stop)}" style="color:#0F0F0F;">${t("Ne plus recevoir ces alertes", "Stop these alerts")}</a></p>
</td></tr></table></body></html>`;
  const text = `${rows.map((row) => `${row.title}\n${row.detail}\n${row.url}`).join("\n\n")}\n\n${why}\n${t("Ne plus recevoir ces alertes", "Stop these alerts")} : ${stop}\n`;
  return { from: ALERT_FROM, to, replyTo: "contact@tooltrim.com", subject, html, text,
    headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
}

/** La page d'arrêt. L'ouvrir n'arrête rien : les messageries visitent les liens toutes seules. Seul le bouton arrête. */
export function stopPage(lang: "fr" | "en", state: "ask" | "done"): string {
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const title = state === "ask" ? t("Arrêter les alertes ?", "Stop the alerts?") : t("C'est arrêté", "Alerts stopped");
  const body = state === "ask" ? t("Votre compte et votre stack restent en place.", "Your account and your stack stay in place.")
    : t("Vous ne recevrez plus d'alerte de Ma stack. Vous pouvez les remettre à tout moment depuis Ma stack.", "You will get no more My stack alerts. You can turn them back on any time from My stack.");
  const button = "display:inline-block;padding:13px 20px;background:#0F0F0F;border:0;border-radius:7px;color:#FFFFFF;font:700 15px Arial,Helvetica,sans-serif;text-decoration:none;cursor:pointer;";
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${title} · ToolTrim</title></head>
<body style="margin:0;background:#F6F5F4;color:#0F0F0F;font-family:'Uncut Sans',Arial,Helvetica,sans-serif;"><main style="max-width:440px;margin:15vh auto 0;padding:32px;background:#FFFFFF;border:1px solid #E6E6E6;border-radius:12px;">
<h1 style="margin:0 0 12px;font-size:28px;line-height:1.15;font-weight:600;">${title}</h1><p style="margin:0 0 24px;font-size:16px;line-height:1.55;color:#6F6F68;">${body}</p>
${state === "ask" ? `<form method="post"><button style="${button}">${t("Arrêter les alertes", "Stop the alerts")}</button></form>` : `<a href="/${lang}/ma-stack" style="${button}">${t("Retour à Ma stack", "Back to My stack")}</a>`}
</main></body></html>`;
}
