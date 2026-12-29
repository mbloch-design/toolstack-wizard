import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import Button, { buttonAttrs } from "@/ds/Button/Button";
import HeadStart from "@/ds/HeadStart/HeadStart";
import { Notice, StatusLine } from "@/ds/Notice/Notice";
import { useLang } from "@/hooks/useLang";
import { ArrowRight, Clock } from "@/lib/icons";
import { trackEvent } from "@/lib/analytics";
import { FAST_TRACK_DAYS, FAST_TRACK_LANG_KEY, FAST_TRACK_PAID_KEY, FAST_TRACK_PENDING_KEY, FAST_TRACK_PRICE, FAST_TRACK_PRODUCT_ID, formatDay, formatNearDay, isDay, waits } from "@/lib/fastTrack";
import { fastTrackCheckoutUrl, fastTrackOpen } from "@/lib/fastTrackSite";

const usePrice = () => { const { t } = useLang(); return t(`${FAST_TRACK_PRICE}\u00a0$`, `$${FAST_TRACK_PRICE}`); };

/** Under the free offer: one quiet line. It is bought after the request is sent, never before. */
export function FastTrackHint() {
  const { t } = useLang();
  const price = usePrice();
  if (!fastTrackOpen) return null;
  return <StatusLine icon={<Clock />}>{t(`Option après l’envoi : réponse en ${FAST_TRACK_DAYS}\u00a0jours ouvrés pour ${price}.`, `Optional once sent: an answer within ${FAST_TRACK_DAYS} business days for ${price}.`)}</StatusLine>;
}

const hasPaid = (submissionId: string) => {
  try { return submissionId !== "" && window.localStorage.getItem(FAST_TRACK_PAID_KEY) === submissionId; } catch { return false; }
};

/**
 * The page after a free request is recorded: one image, the line, and two ways to wait with their dates. Both are computed from the announced
 * delays: no countdown, no seats left, no invented number of people ahead. The free line stays one click away.
 */
export function FreeRequestSent({ submissionId, toolName, toolUrl, priorityPrice, onPriority }: { submissionId: string; toolName: string; toolUrl: string; priorityPrice: string; onPriority: () => void }) {
  const { t, lang, prefix } = useLang();
  const price = usePrice();
  const [staying, setStaying] = useState(false);
  const [now] = useState(() => Date.now());
  const [paid, setPaid] = useState(() => hasPaid(submissionId));
  // Back from the payment page, the browser may restore this page as it was.
  useEffect(() => {
    const check = () => setPaid(hasPaid(submissionId));
    window.addEventListener("pageshow", check); window.addEventListener("focus", check);
    return () => { window.removeEventListener("pageshow", check); window.removeEventListener("focus", check); };
  }, [submissionId]);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) heading.current?.focus(); }, [staying]);
  const show = (stay: boolean) => { moved.current = true; setStaying(stay); };
  const name = toolName || t("Votre outil", "Your tool");
  const offer = fastTrackOpen && Boolean(submissionId);
  const priority = <Button variant="quiet" onClick={onPriority}>{t(`Publication garantie en 5 jours ouvrés · ${priorityPrice}`, `Guaranteed live in 5 business days · ${priorityPrice}`)}</Button>;

  if (paid) return <>
    <span className="tt-page-hero-eyebrow">{t("Coupe-file", "Fast track")}</span>
    <h1>{t("Votre demande passe devant.", "Your request moves to the front.")}</h1>
    <p>{t("Votre paiement est confirmé. La date de réponse est dans votre email de confirmation. Gardez le badge sur votre site d’ici là.", "Your payment is confirmed. The answer date is in your confirmation email. Keep the badge on your site until then.")}</p>
  </>;

  if (!offer || staying) return <>
    <span className="tt-page-hero-eyebrow">{t("Demande reçue", "Request received")}</span>
    <h1 ref={heading} tabIndex={-1}>{t(`${name} garde sa place.`, `${name} keeps its place in line.`)}</h1>
    <p>{t("Comptez environ 4 à 6 semaines : nous évaluons les outils dans l’ordre et ne publions que ceux que nous retenons. Gardez le badge sur votre site tant que votre demande est en attente.", "Allow about 4 to 6 weeks: we review tools in order and publish only the ones we select. Keep the badge on your site while your request is pending.")}</p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-sm) var(--space-lg)", marginTop: "var(--space-lg)" }}>
      {offer && <Button variant="quiet" onClick={() => show(false)}>{t(`Revoir le coupe-file · ${price}`, `See the fast track again · ${price}`)}</Button>}
      {priority}
    </div>
    <Link to={`${prefix}/tool/commutebar`} className="sp-success-link">{t("Voir une fiche publiée", "See a published review")}<ArrowRight size={15} /></Link>
  </>;

  const { dueOn, freeUntil } = waits(now);
  const near = (day: string) => formatNearDay(day, lang).replace(" ", "\u00a0");
  const href = fastTrackCheckoutUrl(submissionId, toolUrl);
  const creem = FAST_TRACK_PRODUCT_ID ? { "data-creem-checkout": "", "data-creem-url": href } : {};
  const leave = () => {
    try { window.localStorage.setItem(FAST_TRACK_LANG_KEY, lang); window.localStorage.setItem(FAST_TRACK_PENDING_KEY, submissionId); } catch { /* The browser's language is used on return. */ }
    trackEvent("submit_fast_track_checkout", { price: FAST_TRACK_PRICE, currency: "USD" });
  };
  return <>
    <span className="tt-page-hero-eyebrow">{t("Votre demande est bien reçue", "Your request is in")}</span>
    <h1 ref={heading} tabIndex={-1}>{t(`${name} fait la queue.`, `${name} is standing in line.`)}</h1>
    <div style={{ marginTop: "var(--space-lg)" }}>
      <HeadStart name="fast-track" label={t("Coupe-file", "Fast track")}
        slow={{ label: t("File gratuite", "Free line"), when: t(`Réponse d’ici au ${near(freeUntil)} environ`, `Answer by about ${near(freeUntil)}`), text: t("Premier arrivé, premier servi. Sauf si quelqu’un vous passe devant.", "First come, first served. Unless someone skips ahead.") }}
        fast={{ label: t("Coupe-file", "Fast track"), when: t(`Réponse le ${near(dueOn)} au plus tard`, `Answer by ${near(dueOn)}`), text: t("Ce quelqu’un, ça peut être vous.", "That someone could be you.") }}
        action={<a {...buttonAttrs("primary", "lg")} {...creem} href={href} onClick={leave}>{t(`Passer devant · ${price}`, `Skip the line · ${price}`)}</a>}
        promise={t("Remboursé si nous ne retenons pas votre outil.", "Refunded if we do not select your tool.")}
        terms={t(`Réponse sous ${FAST_TRACK_DAYS} jours ouvrés après paiement. Badge toujours demandé, lien nofollow, publication non garantie.`, `Answer within ${FAST_TRACK_DAYS} business days of payment. Badge still required, nofollow link, publication not guaranteed.`)}
        exit={<Button variant="quiet" onClick={() => show(true)}>{t("Rester dans la file gratuite", "Stay in the free line")}</Button>} />
    </div>
  </>;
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
          try {
            const pending = window.localStorage.getItem(FAST_TRACK_PENDING_KEY);
            if (pending) window.localStorage.setItem(FAST_TRACK_PAID_KEY, pending);
          } catch { /* The server still recognises a second payment. */ }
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
