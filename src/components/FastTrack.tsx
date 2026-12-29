import { useEffect, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import Button, { buttonAttrs } from "@/ds/Button/Button";
import { Notice, NoticeText, StatusLine } from "@/ds/Notice/Notice";
import { useLang } from "@/hooks/useLang";
import { ArrowRight, Clock } from "@/lib/icons";
import { trackEvent } from "@/lib/analytics";
import { FAST_TRACK_DAYS, FAST_TRACK_LANG_KEY, FAST_TRACK_PRICE, FAST_TRACK_PRODUCT_ID, formatDay, isDay } from "@/lib/fastTrack";
import { fastTrackCheckoutUrl, fastTrackOpen } from "@/lib/fastTrackSite";

const usePrice = () => { const { t } = useLang(); return t(`${FAST_TRACK_PRICE} $`, `$${FAST_TRACK_PRICE}`); };

/** Under the free offer: one quiet line. It is bought after the request is sent, never before. */
export function FastTrackHint() {
  const { t } = useLang();
  const price = usePrice();
  if (!fastTrackOpen) return null;
  return <StatusLine icon={<Clock />}>{t(`Option après l’envoi : réponse en ${FAST_TRACK_DAYS} jours ouvrés pour ${price}.`, `Optional once sent: an answer within ${FAST_TRACK_DAYS} business days for ${price}.`)}</StatusLine>;
}

/** After a free request is recorded. Ignoring it changes nothing. */
export function FastTrackOffer({ submissionId, toolUrl }: { submissionId: string; toolUrl: string }) {
  const { t, lang } = useLang();
  const price = usePrice();
  if (!fastTrackOpen || !submissionId) return null;
  const leave = () => {
    try { window.localStorage.setItem(FAST_TRACK_LANG_KEY, lang); } catch { /* The browser's language is used on return. */ }
    trackEvent("submit_fast_track_checkout", { price: FAST_TRACK_PRICE, currency: "USD" });
  };
  const href = fastTrackCheckoutUrl(submissionId, toolUrl);
  const creem = FAST_TRACK_PRODUCT_ID ? { "data-creem-checkout": "", "data-creem-url": href } : {};
  return (
    <Notice name="fast-track" icon={<Clock />} label={t("Coupe-file", "Fast track")}
      title={t(`Une réponse en ${FAST_TRACK_DAYS} jours ouvrés ?`, `An answer within ${FAST_TRACK_DAYS} business days?`)}
      actions={<a {...buttonAttrs("raised")} {...creem} href={href} onClick={leave}>{t(`Passer devant · ${price}`, `Skip the line · ${price}`)}</a>}>
      <NoticeText>{t(
        "Le coupe-file fait passer votre demande devant les autres. Remboursé si nous ne retenons pas votre outil. Le badge, le lien nofollow et notre décision ne changent pas.",
        "The fast track moves your request ahead of the others. Refunded if we do not select your tool. The badge, the nofollow link and our decision stay the same.",
      )}</NoticeText>
    </Notice>
  );
}

type Result = { toolName: string; dueOn: string; lang: "fr" | "en"; duplicate: boolean };
type State = { step: "checking" } | { step: "done"; result: Result } | { step: "failed"; unmatched: boolean };

/** Back from Creem. Nothing is confirmed until the server has read the payment itself. */
export function FastTrackReturn() {
  const { t, lang, prefix } = useLang();
  const [params] = useSearchParams();
  const location = useLocation();
  const checkoutId = params.get("checkout_id");
  const [state, setState] = useState<State>({ step: "checking" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ step: "checking" });
    void (async () => {
      try {
        const endpoint = "/api/verify-payment";
        const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal, body: JSON.stringify({ kind: "fast_track", checkoutId }) });
        const body = await response.json().catch(() => ({}));
        if (controller.signal.aborted) return;
        if (response.ok && body.verified === true && typeof body.toolName === "string" && isDay(body.dueOn)) {
          setState({ step: "done", result: { toolName: body.toolName, dueOn: body.dueOn, lang: body.lang === "en" ? "en" : "fr", duplicate: body.duplicate === true } });
        } else setState({ step: "failed", unmatched: response.status === 409 });
      } catch { if (!controller.signal.aborted) setState({ step: "failed", unmatched: false }); }
    })();
    return () => controller.abort();
  }, [checkoutId, attempt]);

  // The return address has no language: the request knows it.
  if (state.step === "done" && state.result.lang !== lang) return <Navigate to={`/${state.result.lang}/submit${location.search}`} replace />;

  return (
    <div className="stp-page"><section className="sp-success" aria-live="polite">
      <span className="tt-page-hero-eyebrow">{t("Coupe-file", "Fast track")}</span>
      {state.step === "checking" && <>
        <h1>{t("Vérification du paiement", "Payment verification")}</h1>
        <p>{t("Nous vérifions votre paiement auprès de Creem…", "We are verifying your payment with Creem…")}</p>
      </>}
      {state.step === "done" && <>
        <h1>{t("Votre demande passe devant.", "Your request moves to the front.")}</h1>
        <p>{t(`Nous vous répondrons au sujet de ${state.result.toolName} au plus tard le ${formatDay(state.result.dueOn, lang)}. Gardez le badge sur votre site d’ici là. Si nous ne retenons pas votre outil, nous vous remboursons.`, `We will get back to you about ${state.result.toolName} by ${formatDay(state.result.dueOn, lang)}. Keep the badge on your site until then. If we do not select your tool, we refund you.`)}</p>
        {state.result.duplicate && <p role="status">{t("Cette demande avait déjà un coupe-file : nous vous remboursons ce second paiement.", "This request already had a fast track: we will refund this second payment.")}</p>}
        <Link to={`${prefix}/tool/commutebar`} className="sp-success-link">{t("Voir une fiche publiée", "See a published review")}<ArrowRight size={15} /></Link>
      </>}
      {state.step === "failed" && <>
        <h1>{t("Paiement à vérifier", "Payment to check")}</h1>
        <p role="alert">{state.unmatched
          ? t("Nous n’avons pas pu relier ce paiement à votre demande. Ne payez pas une seconde fois : écrivez à contact@tooltrim.com avec votre reçu Creem.", "We could not link this payment to your request. Do not pay again: email contact@tooltrim.com with your Creem receipt.")
          : t("Le paiement n’a pas encore pu être vérifié. Votre demande gratuite reste enregistrée. Ne payez pas une seconde fois : relancez la vérification ou écrivez à contact@tooltrim.com avec votre reçu.", "Payment could not yet be verified. Your free request is still registered. Do not pay again: retry or email contact@tooltrim.com with your receipt.")}</p>
        <Notice tone="line" actions={!state.unmatched && <Button variant="primary" onClick={() => setAttempt((value) => value + 1)}>{t("Réessayer la vérification", "Retry verification")}</Button>}>
          <a className="sp-success-link" href="mailto:contact@tooltrim.com">contact@tooltrim.com</a>
        </Notice>
      </>}
    </section></div>
  );
}
