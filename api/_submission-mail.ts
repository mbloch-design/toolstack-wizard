import { Resend } from 'resend';
import { randomUUID } from 'node:crypto';
import { claimMail, finishMail } from './_submission-store.js';
import type { SubmissionInput, MailJob, MailPayload } from './_submission-contract.js';
import { escapeHtml, mailHtml } from './_mail-layout.js';
import { FAST_TRACK_DAYS, FAST_TRACK_PRICE, FAST_TRACK_PRODUCT_ID, fastTrackPaymentUrl, formatDay, formatNearDay, waits } from '../src/lib/fastTrack.js';

type Confirmation = { submissionId: string; name: unknown; toolName: unknown; toolUrl: string; paid: boolean; lang: "fr" | "en"; now: number };
/** What the person receives once the form is sent: the free queue with the fast track, or the priority review with extra visibility. */
export function submissionConfirmation({ submissionId, name, toolName, toolUrl, paid, lang, now }: Confirmation): { subject: string; html: string } {
  const t = (fr: string, en: string) => lang === "fr" ? fr : en;
  const tool = escapeHtml(toolName), subjectTool = String(toolName ?? "").replace(/[\r\n]/g, " ");
  const hello = `${t("Bonjour", "Hello")} ${escapeHtml(name)},`;
  if (paid) return {
    subject: t(`Votre fiche prioritaire est lancée : ${subjectTool}`, `Your priority review is underway: ${subjectTool}`),
    html: mailHtml({
      lang, title: t("Votre fiche prioritaire est lancée.", "Your priority review is underway."),
      preview: t(`${tool} est en ligne sous 5 jours ouvrés.`, `${tool} goes live within 5 business days.`),
      paragraphs: [hello, t(`Nous rédigeons la fiche de <strong>${tool}</strong>. Avant de la publier, nous vous écrivons pour vérifier les faits avec vous.`, `We are writing the review of <strong>${tool}</strong>. Before it goes live, we will write to you to check the facts.`)],
      when: { label: t("Mise en ligne", "Going live"), value: t("Sous 5&nbsp;jours ouvrés", "Within 5&nbsp;business days") },
      after: t("Sans badge, avec un lien dofollow vers votre site, sauf outil contraire à nos conditions. Le paiement ne change ni la note, ni le verdict, ni le classement.", "No badge, with a dofollow link to your site, unless the tool breaches our terms. Payment never changes the score, verdict or ranking."),
      offer: {
        label: t("Visibilité renforcée · à partir de 99&nbsp;$", "Extra visibility · from $99"), title: t("Donnez plus de visibilité à votre outil", "Give your tool more visibility"),
        text: t("Mise en avant sur l’accueil et emplacements sponsorisés, clairement identifiés.", "A feature on the homepage and sponsored placements, clearly labeled."),
        action: t("Parlons de votre visibilité", "Let’s talk visibility"), href: `https://tooltrim.com/${lang}/contact?subject=partnership`,
      },
    }),
  };
  const until = formatDay(waits(now).freeUntil, lang);
  return {
    subject: t(`Demande reçue : ${subjectTool}`, `Request received: ${subjectTool}`),
    html: mailHtml({
      lang, title: t(`${tool} est dans la file d’attente.`, `${tool} is in the queue.`),
      preview: t(`Réponse d’ici au ${until} environ.`, `Answer by about ${until}.`),
      paragraphs: [hello, t("Votre demande est bien reçue. Nous examinons les outils gratuits dans leur ordre d’arrivée et publions ceux que nous retenons.", "Your request is in. We review free tools in the order they arrive and publish the ones we select.")],
      when: { label: t("Notre réponse", "Our answer"), value: t(`Vers le ${formatNearDay(waits(now).freeUntil, "fr")}`, `Around ${formatNearDay(waits(now).freeUntil, "en")}`) },
      after: t("Gardez le badge sur votre site jusque-là.", "Keep the badge on your site until then."),
      offer: FAST_TRACK_PRODUCT_ID ? {
        label: t(`Coupe-file · ${FAST_TRACK_PRICE}&nbsp;$`, `Fast track · $${FAST_TRACK_PRICE}`), title: t(`Votre réponse en ${FAST_TRACK_DAYS}&nbsp;jours ouvrés`, `Your answer in ${FAST_TRACK_DAYS}&nbsp;business days`),
        text: t("Votre demande passe devant les demandes gratuites. Remboursé si nous ne retenons pas votre outil.", "Your request moves ahead of the free ones. Refunded if we do not select your tool."),
        action: t(`Passer devant · ${FAST_TRACK_PRICE}&nbsp;$`, `Skip the line · $${FAST_TRACK_PRICE}`), href: fastTrackPaymentUrl(FAST_TRACK_PRODUCT_ID, submissionId, toolUrl),
        note: t("Le badge reste demandé et le lien reste en nofollow. Déjà payé&nbsp;? N’en tenez pas compte.", "The badge is still required and the link stays nofollow. Already paid? Please ignore this."),
      } : {
        label: t("Fiche prioritaire · 29&nbsp;$", "Priority review · $29"), title: t("En ligne sous 5&nbsp;jours ouvrés, sans badge", "Live within 5&nbsp;business days, no badge"),
        text: t("Avec un lien dofollow vers votre site, sauf outil contraire à nos conditions. La note n’en dépend jamais.", "With a dofollow link to your site, unless the tool breaches our terms. The score never depends on it."),
        action: t("Choisir la fiche · 29&nbsp;$", "Get the review · $29"), href: `https://tooltrim.com/${lang}/submit#submit-plans-title`,
      },
    }),
  };
}

export function buildSubmissionJobs(input:SubmissionInput):Record<'internal'|'confirmation',MailJob>{
 const {name,email,subject,message,toolName,toolUrl,submitterRole,badgeUrl,lang}=input;
 const isPaidSubmission=input.paid;const requiresBadge=!input.paid;const isToolSubmission=true;
  const submissionLang: "fr" | "en" = lang === "fr" ? "fr" : "en";
  const internalOfferLabel = isPaidSubmission ? "PAYANT 29 $" : "GRATUIT + BADGE";
  const reviewLane = isPaidSubmission ? "Fiche prioritaire, réponse et mise en ligne sous 5 jours" : requiresBadge ? "Sélection éditoriale standard — badge vérifié" : "Sélection éditoriale standard";
  const safeSubjectToolName = String(toolName ?? "").replace(/[\r\n]/g, " ");
  const toolDetails = isToolSubmission ? `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;border-collapse:separate;">
        <tr><td style="padding:18px 20px;background:${isPaidSubmission ? "#111111" : "#F1F1ED"};color:${isPaidSubmission ? "#FFFFFF" : "#1D1D1F"};border-radius:10px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.8px;">${internalOfferLabel}</p>
          <p style="margin:0;font-size:18px;font-weight:700;">Formulaire terminé · prêt à traiter</p>
        </td></tr>
      </table>
      <p><strong>Outil :</strong> ${escapeHtml(toolName)}</p>
      <p><strong>Site officiel :</strong> ${escapeHtml(toolUrl)}</p>
      <p><strong>Lien avec l'outil :</strong> ${escapeHtml(submitterRole)}</p>
      <p><strong>File de revue :</strong> ${reviewLane}</p>
      ${requiresBadge ? `<p><strong>URL du badge :</strong> ${escapeHtml(badgeUrl)}</p>` : ""}
      <hr />
    ` : "";


 const internal:MailPayload={
    from: "ToolTrim Contact <contact@tooltrim.com>",
    to: "contact@tooltrim.com",
    replyTo: email,
    subject: isToolSubmission
      ? `[${internalOfferLabel}][3/3] ${safeSubjectToolName} — Formulaire validé`
      : `[Contact] ${String(subject).replace(/[\r\n]/g, " ")}`,
    html: `
      <p><strong>De :</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
      <p><strong>Sujet :</strong> ${escapeHtml(subject)}</p>
      <hr />
      ${toolDetails}
      <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
    `,
  };
 const confirmation:MailPayload={from:'ToolTrim <contact@tooltrim.com>',to:email,replyTo:'contact@tooltrim.com',...submissionConfirmation({submissionId:input.submissionId,name,toolName,toolUrl,paid:isPaidSubmission,lang:submissionLang,now:Date.now()})};
 return {internal:{key:`tt-submit/v1/${input.submissionId}/internal`,state:'pending',payload:internal},confirmation:{key:`tt-submit/v1/${input.submissionId}/confirmation`,state:'pending',payload:confirmation}};
}
export async function deliverSubmission(id:string):Promise<void>{
 for(const kind of ['internal','confirmation'] as const){
  const owner=randomUUID();
  const job=await claimMail(id,kind,owner);
  if(!job?.payload)continue;
  let result:{providerId:string}|{uncertain:true}={uncertain:true};
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
   const resend=new Resend(process.env.RESEND_API_KEY);
   const sent=await Promise.race([resend.emails.send(job.payload,{idempotencyKey:job.key}),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('email_timeout')),8000);})]);
   if(!sent.error&&typeof sent.data?.id==='string'&&sent.data.id)result={providerId:sent.data.id};
  }catch{/* An ambiguous outcome keeps its first attempt and provider key. */}
  finally{if(timer)clearTimeout(timer);}
  await finishMail(id,kind,owner,result);
 }
}
