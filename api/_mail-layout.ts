/**
 * Les emails envoyés aux éditeurs après une soumission : une seule mise en page (30/12/2026).
 * Tableaux et styles en ligne pour les messageries, logo en PNG (Gmail et Outlook n'affichent pas le SVG).
 * Un message = une nouvelle, une date, une seule offre. Signé ToolTrim, au « vous ».
 */
export const escapeHtml = (value: unknown) => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

/** Every text here is HTML: whoever builds the mail escapes what people typed. */
export type MailOffer = { label: string; title: string; text: string; action: string; href: string; note?: string };
export type MailContent = {
  lang: "fr" | "en"; title: string; preview: string; paragraphs: string[];
  when: { label: string; value: string }; after: string; offer: MailOffer;
};

const INK = "#1D1D1F", BLUE = "#1E52F1", SOFT = "#F5F5F7";
const FONT = "Inter,Arial,Helvetica,sans-serif";
const p = (html: string, size = 16, margin = "0 0 16px") => `<p style="margin:${margin};font-size:${size}px;line-height:1.55;color:${INK};">${html}</p>`;
const table = (inner: string, style = "") => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;${style}"><tr>${inner}</tr></table>`;

export function mailHtml({ lang, title, preview, paragraphs, when, after, offer }: MailContent): string {
  const t = (fr: string, en: string) => lang === "fr" ? fr : en;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="color-scheme" content="light" />
<style>@media (max-width:480px){.tt-pad{padding:28px 22px!important}.tt-box{padding:20px!important}.tt-title{font-size:26px!important}.tt-action{display:block!important;text-align:center!important}}</style></head>
<body style="margin:0;padding:0;background:${SOFT};color:${INK};font-family:${FONT};">
<div style="display:none;max-height:0;overflow:hidden;">${preview}</div>
${table(`<td align="center" style="padding:32px 12px;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border-radius:20px;border-collapse:separate;"><tr><td class="tt-pad" style="padding:40px;text-align:left;font-family:${FONT};">
    <a href="https://tooltrim.com/${lang}" style="text-decoration:none;color:${INK};"><img src="https://tooltrim.com/logo-tooltrim-email.png" width="136" height="30" alt="ToolTrim" style="display:block;border:0;font-size:20px;" /></a>
    <h1 class="tt-title" style="margin:36px 0 16px;font-size:30px;line-height:1.15;font-weight:500;letter-spacing:-.6px;color:${INK};">${title}</h1>
    ${paragraphs.map((text) => p(text)).join("\n    ")}
    ${table(`<td class="tt-box" style="padding:20px 24px;background:${SOFT};border-radius:14px;">${p(when.label, 14, "0 0 4px")}<p style="margin:0;font-size:20px;line-height:1.3;color:${INK};">${when.value}</p></td>`, "margin:24px 0 16px;")}
    ${p(after, 14, "0 0 32px")}
    ${table(`<td class="tt-box" style="padding:24px;border:2px solid ${BLUE};border-radius:16px;">
      <p style="margin:0 0 8px;font-size:14px;line-height:1.4;color:${BLUE};">${offer.label}</p>
      <h2 style="margin:0 0 8px;font-size:20px;line-height:1.3;font-weight:500;letter-spacing:-.2px;color:${INK};">${offer.title}</h2>
      ${p(offer.text, 16, "0 0 20px")}
      <a class="tt-action" href="${escapeHtml(offer.href)}" style="display:inline-block;padding:14px 24px;background:${INK};border-radius:24px;color:#FFFFFF;font-size:16px;line-height:20px;text-decoration:none;">${offer.action}</a>
      ${offer.note ? p(offer.note, 14, "16px 0 0") : ""}</td>`)}
    ${p(t("Une question&nbsp;? Répondez à cet email.<br />L’équipe ToolTrim", "Any question? Reply to this email.<br />The ToolTrim team"), 16, "32px 0 0")}
  </td></tr></table>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;"><tr><td class="tt-pad" style="padding:24px 40px;text-align:left;font-family:${FONT};">
    ${p(t("Vous recevez cet email parce que vous avez soumis un outil à ToolTrim. Si vous ne voulez plus d’offre dans nos emails, répondez «&nbsp;stop&nbsp;».", "You are receiving this email because you submitted a tool to ToolTrim. If you no longer want offers in our emails, reply “stop”."), 12, "0 0 8px")}
    ${p(`<a href="https://tooltrim.com/${lang}/terms" style="color:${INK};">${t("Conditions", "Terms")}</a> &nbsp; <a href="https://tooltrim.com/${lang}/transparency" style="color:${INK};">${t("Transparence", "Transparency")}</a> &nbsp; <a href="https://tooltrim.com/${lang}/privacy-policy" style="color:${INK};">${t("Confidentialité", "Privacy")}</a>`, 12, "0")}
  </td></tr></table></td>`)}
</body></html>`;
}
