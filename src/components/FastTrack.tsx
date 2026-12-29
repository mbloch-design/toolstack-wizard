import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import Button, { buttonAttrs } from "@/ds/Button/Button";
import HeadStart, { OfferCard, OfferStack } from "@/ds/HeadStart/HeadStart";
import { Notice, StatusLine } from "@/ds/Notice/Notice";
import { useLang } from "@/hooks/useLang";
import { ArrowRight, Clock, Link2, Zap } from "@/lib/icons";
import { trackEvent } from "@/lib/analytics";
import { FAST_TRACK_DAYS, FAST_TRACK_LANG_KEY, FAST_TRACK_PAID_KEY, FAST_TRACK_PENDING_KEY, FAST_TRACK_PRICE, FAST_TRACK_PRODUCT_ID, FAST_TRACK_SITE_KEY, PRIORITY_PROMO, formatDay, formatNearDay, isDay, waits } from "@/lib/fastTrack";
import { fastTrackCheckoutUrl, fastTrackOpen } from "@/lib/fastTrackSite";

const usePrice = () => { const { t } = useLang(); return t(`${FAST_TRACK_PRICE}\u00a0$`, `$${FAST_TRACK_PRICE}`); };

/** The priority review, wherever it is offered after a free request: what it adds. Paid means published, unless the tool breaches the terms; the score never depends on it. */
const usePriorityOffer = (priorityPrice: string, onPriority: () => void, short = false) => {
  const { t } = useLang();
  return {
    icon: <Link2 />,
    label: t("Fiche prioritaire", "Priority review"),
    title: t("Un lien dofollow vers votre site", "A dofollow link to your site"),
    text: t("Depuis un site DR 43. Fiche en ligne sous 5 jours ouvrés, sans badge, sauf outil contraire à nos conditions.", "From a DR 43 site. Live within 5 business days, with no badge, unless the tool breaches our terms."),
    action: <Button variant="raised" size="lg" onClick={onPriority}>{short ? t(`Choisir la fiche · ${priorityPrice}`, `Get the review · ${priorityPrice}`) : t(`Choisir la fiche prioritaire · ${priorityPrice}`, `Get the priority review · ${priorityPrice}`)}</Button>,
  };
};

const hasPaid = (submissionId: string) => {
  try { return submissionId !== "" && window.localStorage.getItem(FAST_TRACK_PAID_KEY) === submissionId; } catch { return false; }
};

/**
 * The page after a free request is recorded: two ways to wait for our answer, with their dates, then the priority review, with what it adds. Both are computed from the announced
 * delays: no countdown, no seats left, no invented number of people ahead. The free queue stays one click away.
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
  const priorityOffer = usePriorityOffer(priorityPrice, onPriority);
  const priority = <Button variant="quiet" onClick={onPriority}>{t(`Voir la fiche prioritaire · ${priorityPrice}`, `See the priority review · ${priorityPrice}`)}</Button>;

  if (paid) return <>
    <span className="tt-page-hero-eyebrow">{t("Coupe-file", "Fast track")}</span>
    <h1>{t("Votre demande passe devant.", "Your request moves to the front.")}</h1>
    <p>{t("Votre paiement est confirmé. La date de réponse est dans votre email de confirmation. Gardez le badge sur votre site d’ici là.", "Your payment is confirmed. The answer date is in your confirmation email. Keep the badge on your site until then.")}</p>
  </>;

  if (!offer || staying) return <>
    <span className="tt-page-hero-eyebrow">{t("Demande reçue", "Request received")}</span>
    <h1 ref={heading} tabIndex={-1}>{t(`${name} reste dans la file gratuite.`, `${name} stays in the free queue.`)}</h1>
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
    try { window.localStorage.setItem(FAST_TRACK_LANG_KEY, lang); window.localStorage.setItem(FAST_TRACK_PENDING_KEY, submissionId); window.localStorage.setItem(FAST_TRACK_SITE_KEY, toolUrl); } catch { /* The browser's language is used on return. */ }
    trackEvent("submit_fast_track_checkout", { price: FAST_TRACK_PRICE, currency: "USD" });
  };
  return <>
    <span className="tt-page-hero-eyebrow">{t("Votre demande est bien reçue", "Your request is in")}</span>
    <h1 ref={heading} tabIndex={-1}>{t(`${name} est dans la file d’attente.`, `${name} is in the queue.`)}</h1>
    <div style={{ marginTop: "var(--space-lg)" }}>
      <HeadStart name="fast-track" label={t("Coupe-file", "Fast track")}
        slow={{ icon: <Clock />, label: t("File gratuite", "Free queue"), when: t(`Réponse d’ici au ${near(freeUntil)} environ`, `Answer by about ${near(freeUntil)}`), text: t("Nous examinons les demandes gratuites dans leur ordre d’arrivée.", "We review free requests in the order they arrive.") }}
        fast={{ icon: <Zap />, label: t("Coupe-file", "Fast track"), when: t(`Réponse le ${near(dueOn)} au plus tard`, `Answer by ${near(dueOn)}`), text: t("Nous examinons votre demande en priorité.", "We review your request as a priority.") }}
        action={<a {...buttonAttrs("primary", "lg")} {...creem} href={href} onClick={leave}>{t(`Accélérer l’examen de ma fiche · ${price}`, `Speed up my review · ${price}`)}</a>}
        promise={t("Remboursé si nous ne retenons pas votre outil.", "Refunded if we do not select your tool.")}
        terms={t(`Le coupe-file avance notre réponse, sous ${FAST_TRACK_DAYS} jours ouvrés après paiement. La publication vient ensuite, seulement si votre outil est retenu. Badge toujours demandé, lien nofollow.`, `The fast track moves up our answer, within ${FAST_TRACK_DAYS} business days of payment. Publication comes after, only if your tool is selected. Badge still required, nofollow link.`)}
        exit={<Button variant="quiet" onClick={() => show(true)}>{t("Rester dans la file gratuite", "Stay in the free queue")}</Button>}
        other={priorityOffer} />
    </div>
  </>;
}

type Result = { toolName: string; dueOn: string; lang: "fr" | "en"; duplicate: boolean };
type State = { step: "checking" } | { step: "done"; result: Result } | { step: "failed"; unmatched: boolean };

/** Back from Creem. Nothing is confirmed until the server has read the payment itself. */
export function FastTrackReturn({ priorityPrice }: { priorityPrice: string }) {
  const { t, lang, prefix } = useLang();
  const [params] = useSearchParams();
  const location = useLocation();
  const checkoutId = params.get("checkout_id");
  const [state, setState] = useState<State>({ step: "checking" });
  const [attempt, setAttempt] = useState(0);
  const navigate = useNavigate();
  const promo = PRIORITY_PROMO.code !== "";
  const priorityOffer = usePriorityOffer(promo ? PRIORITY_PROMO[lang === "en" ? "en" : "fr"] : priorityPrice, () => {
    let toolUrl = "";
    try { toolUrl = window.localStorage.getItem(FAST_TRACK_SITE_KEY) ?? ""; } catch { /* The site is typed again. */ }
    // In the browser's history, never in the address.
    navigate(`${prefix}/submit`, { state: { priority: { toolName: state.step === "done" ? state.result.toolName : "", toolUrl, promo } } });
  }, promo);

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
        {state.result.duplicate && <p role="status">{t("Cette demande avait déjà un coupe-file : nous vous remboursons ce second paiement.", "This request already had a fast track: we will refund this second payment.")}</p>}
        <div style={{ marginTop: "var(--space-lg)" }}><OfferStack>
          <OfferCard lead icon={<Zap />} label={t(`Coupe-file · ${state.result.toolName}`, `Fast track · ${state.result.toolName}`)}
            title={t(`Réponse le ${formatDay(state.result.dueOn, lang)} au plus tard`, `Answer by ${formatDay(state.result.dueOn, lang)}`)}
            text={t("Gardez le badge sur votre site d’ici là. Si nous ne retenons pas votre outil, nous vous remboursons.", "Keep the badge on your site until then. If we do not select your tool, we refund you.")} />
          {/* A second purchase: the page says so. The trial discount replaces a refund of the first one. */}
          <OfferCard {...priorityOffer} text={`${priorityOffer.text} ${t("S’ajoute au coupe-file déjà payé.", "Comes on top of the fast track you paid for.")}`}
            title={promo ? t(`Un lien dofollow, à -${PRIORITY_PROMO.percent}\u00a0%`, `A dofollow link, ${PRIORITY_PROMO.percent}% off`) : priorityOffer.title}
            note={promo ? t(`${PRIORITY_PROMO.fr} au lieu de ${priorityPrice} avec votre code ${PRIORITY_PROMO.code}, déjà appliqué.`, `${PRIORITY_PROMO.en} instead of ${priorityPrice} with your code ${PRIORITY_PROMO.code}, already applied.`) : undefined} />
        </OfferStack></div>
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
