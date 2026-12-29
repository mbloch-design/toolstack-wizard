import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import AccountPageFrame from "@/components/account/AccountPageFrame";
import { useAccountExperience } from "@/components/account/AccountExperienceProvider";
import { ASSISTANT_REVIEWS_ENABLED, STACK_ASSISTANT_ENABLED } from "@/config/features";
import { Checkbox } from "@/ds/Field/Field";
import { useLang } from "@/hooks/useLang";
import { useStackAccount } from "@/hooks/useStackAccount";
import { trackEvent } from "@/lib/analytics";
import { accountPath } from "@/lib/accountPaths";
import { answerAssistantRequest, assistantDestination, leaveTo, readAssistantRequest, saveAssistantRights, type AssistantRequest } from "@/lib/assistantAccess";

/** Supabase knows one address for the whole site: it leads to the page in the person's language, with the request. */
export function AssistantConsentEntry() {
  const { search } = useLocation();
  const lang = typeof navigator !== "undefined" && /^fr\b/i.test(navigator.language) ? "fr" : "en";
  return <Navigate to={`${accountPath(lang, "assistant")}${search}`} replace />;
}

/** An assistant asks for access: who asks, where the answer goes, what the person lets it do, and two answers of equal weight. */
export default function AssistantConsentPage() {
  const { t, prefix } = useLang();
  const account = useStackAccount();
  const { openAuth } = useAccountExperience();
  const [params] = useSearchParams();
  const id = params.get("authorization_id") ?? "";
  const userId = account.syncStatus === "session-expired" ? undefined : account.user?.id;
  const [request, setRequest] = useState<Extract<AssistantRequest, { kind: "ask" }> | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [readStack, setReadStack] = useState(true);
  // Publishing in someone's name is never ticked for them, even if they ticked it in the window.
  const [writeReviews, setWriteReviews] = useState(false);
  // Made in the last hour: the connection is what brought the person to an account.
  const newAccount = useRef(false);
  newAccount.current = Date.now() - Date.parse(account.user?.created_at ?? "") < 60 * 60 * 1000;
  useEffect(() => {
    setRequest(null); setFailed(false); setReadStack(true); setWriteReviews(false);
    if (!STACK_ASSISTANT_ENABLED || !id || !userId) return;
    let mounted = true;
    const isNew = newAccount.current;
    readAssistantRequest(id).then((found) => {
      if (!mounted) return;
      if (found.kind === "leave") leaveTo(found.url); else { setRequest(found); trackEvent("assistant_consent_view", { new_account: isNew }); }
    }).catch(() => { if (mounted) setFailed(true); });
    return () => { mounted = false; };
  }, [id, userId]);
  async function answer(agree: boolean) {
    setBusy(true);
    try {
      // The rights first: an assistant connected without them could do nothing, never too much.
      if (agree) await saveAssistantRights(request!.clientId, { readStack, writeReviews });
      const next = await answerAssistantRequest(id, agree);
      // How many finish, and whether the account was made on the way. Never which assistant, nor anything of the exchange.
      trackEvent(agree ? "assistant_stack_connected" : "assistant_consent_refused", { new_account: newAccount.current, ...(agree ? { stack: readStack, reviews: writeReviews } : {}) });
      leaveTo(next);
    } catch { setFailed(true); setBusy(false); }
  }
  const frame = (content: React.ReactNode) => <AccountPageFrame narrow title={t("Connecter un assistant", "Connect an assistant")}>{content}</AccountPageFrame>;

  if (!STACK_ASSISTANT_ENABLED || !account.enabled) return frame(<p>{t("La connexion d’un assistant à votre compte n’est pas encore ouverte.", "Connecting an assistant to your account is not open yet.")} <Link to={`${prefix}/agents/connect`}>{t("Connecter ToolTrim sans compte", "Connect ToolTrim without an account")}</Link></p>);
  if (!account.authInitialized) return frame(<p role="status">{t("Chargement du compte…", "Loading account…")}</p>);
  if (!id || failed) return frame(<p className="ac-error" role="alert">{t("Cette demande n’est plus valable. Relancez la connexion depuis votre assistant.", "This request is no longer valid. Start the connection again from your assistant.")}</p>);
  if (!userId) return frame(<>
    <p>{t("Un assistant demande à se connecter à votre compte. Connectez-vous pour voir sa demande et y répondre.", "An assistant is asking to connect to your account. Sign in to see its request and answer it.")}</p>
    <div className="ac-actions">
      <button className="ac-button ac-button--primary" onClick={() => openAuth("signin")}>{t("Se connecter", "Sign in")}</button>
      <button className="ac-button" onClick={() => openAuth("signup")}>{t("Créer un compte", "Create an account")}</button>
    </div>
  </>);
  if (!request) return frame(<p role="status">{t("Lecture de la demande…", "Reading the request…")}</p>);

  const destination = assistantDestination(request.destination)!;
  return frame(<>
    <p>{t(`« ${request.name} » demande à se connecter au compte ${request.email}.`, `“${request.name}” is asking to connect to the account ${request.email}.`)}</p>
    <p className="ac-note">{destination.local
      ? t("Ce nom est donné par l’assistant lui-même. La réponse part vers une application de cet ordinateur.", "The assistant chose this name itself. The answer goes to an application on this computer.")
      : t(`Ce nom est donné par l’assistant lui-même. La réponse part vers : ${destination.host}`, `The assistant chose this name itself. The answer goes to: ${destination.host}`)}</p>
    <h2>{t("Ce que vous lui permettez", "What you let it do")}</h2>
    <Checkbox checked={readStack} disabled={busy} onChange={(event) => setReadStack(event.target.checked)} label={t("Lire Ma stack", "Read My stack")}
      note={t("Vos outils, les coûts saisis, leur usage, vos choix sur les doublons et votre métier.", "Your tools, the costs you entered, how much you use them, your choices on overlaps and your trade.")} />
    {ASSISTANT_REVIEWS_ENABLED && <Checkbox checked={writeReviews} disabled={busy} onChange={(event) => setWriteReviews(event.target.checked)} label={t("Publier des avis à ma place", "Publish reviews for me")}
      note={t("Après avoir utilisé un outil avec vous, il publie un avis sans vous le faire relire. L’avis est public, avec votre nom d’affichage et la mention « écrit par un assistant ». Un seul par outil, trois par jour au plus.", "After using a tool with you, it publishes a review without asking you to read it first. The review is public, with your display name and the words “written by an assistant”. One per tool, three a day at most.")} />}
    <p className="ac-note">{t("Il verra aussi l’adresse e-mail de votre compte.", "It will also see your account’s email address.")}</p>
    <h2>{t("Il ne pourra pas", "It will not be able to")}</h2>
    <ul>
      <li>{t("Modifier votre stack ou votre compte, ni changer ou supprimer un avis", "Change your stack or your account, or edit or delete a review")}</li>
      <li>{t("Voir votre tarif journalier", "See your day rate")}</li>
    </ul>
    <p className="ac-note">{t("Acceptez seulement si vous venez de lancer cette connexion. Vous pourrez changer ces choix ou retirer l’accès dans les paramètres du compte.", "Agree only if you have just started this connection. You can change these choices or remove access in your account settings.")}</p>
    <div className="ac-actions">
      <button className="ac-button ac-button--primary" disabled={busy || (!readStack && !writeReviews)} onClick={() => void answer(true)}>{t("Autoriser", "Allow")}</button>
      <button className="ac-button" disabled={busy} onClick={() => void answer(false)}>{t("Refuser", "Refuse")}</button>
    </div>
  </>);
}
