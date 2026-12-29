import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import AccountPageFrame from "@/components/account/AccountPageFrame";
import { useAccountExperience } from "@/components/account/AccountExperienceProvider";
import { STACK_ASSISTANT_ENABLED } from "@/config/features";
import { useLang } from "@/hooks/useLang";
import { useStackAccount } from "@/hooks/useStackAccount";
import { accountPath } from "@/lib/accountPaths";
import { answerAssistantRequest, assistantDestination, leaveTo, readAssistantRequest, type AssistantRequest } from "@/lib/assistantAccess";

/** Supabase knows one address for the whole site: it leads to the page in the person's language, with the request. */
export function AssistantConsentEntry() {
  const { search } = useLocation();
  const lang = typeof navigator !== "undefined" && /^fr\b/i.test(navigator.language) ? "fr" : "en";
  return <Navigate to={`${accountPath(lang, "assistant")}${search}`} replace />;
}

/** An assistant asks to read Ma stack: who asks, where the answer goes, what it will see, and two answers of equal weight. */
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
  useEffect(() => {
    setRequest(null); setFailed(false);
    if (!STACK_ASSISTANT_ENABLED || !id || !userId) return;
    let mounted = true;
    readAssistantRequest(id).then((found) => {
      if (!mounted) return;
      if (found.kind === "leave") leaveTo(found.url); else setRequest(found);
    }).catch(() => { if (mounted) setFailed(true); });
    return () => { mounted = false; };
  }, [id, userId]);
  async function answer(agree: boolean) {
    setBusy(true);
    try { leaveTo(await answerAssistantRequest(id, agree)); } catch { setFailed(true); setBusy(false); }
  }
  const frame = (content: React.ReactNode) => <AccountPageFrame narrow title={t("Connecter un assistant", "Connect an assistant")}>{content}</AccountPageFrame>;

  if (!STACK_ASSISTANT_ENABLED || !account.enabled) return frame(<p>{t("La lecture de Ma stack par un assistant n’est pas encore ouverte.", "Letting an assistant read My stack is not open yet.")} <Link to={`${prefix}/agents/connect`}>{t("Connecter ToolTrim sans compte", "Connect ToolTrim without an account")}</Link></p>);
  if (!account.authInitialized) return frame(<p role="status">{t("Chargement du compte…", "Loading account…")}</p>);
  if (!id || failed) return frame(<p className="ac-error" role="alert">{t("Cette demande n’est plus valable. Relancez la connexion depuis votre assistant.", "This request is no longer valid. Start the connection again from your assistant.")}</p>);
  if (!userId) return frame(<>
    <p>{t("Un assistant demande à lire votre stack. Connectez-vous pour voir sa demande et y répondre.", "An assistant is asking to read your stack. Sign in to see its request and answer it.")}</p>
    <div className="ac-actions">
      <button className="ac-button ac-button--primary" onClick={() => openAuth("signin")}>{t("Se connecter", "Sign in")}</button>
      <button className="ac-button" onClick={() => openAuth("signup")}>{t("Créer un compte", "Create an account")}</button>
    </div>
  </>);
  if (!request) return frame(<p role="status">{t("Lecture de la demande…", "Reading the request…")}</p>);

  const destination = assistantDestination(request.destination)!;
  return frame(<>
    <p>{t(`« ${request.name} » demande à lire la stack de ${request.email}.`, `“${request.name}” is asking to read the stack of ${request.email}.`)}</p>
    <p className="ac-note">{destination.local
      ? t("Ce nom est donné par l’assistant lui-même. La réponse part vers une application de cet ordinateur.", "The assistant chose this name itself. The answer goes to an application on this computer.")
      : t(`Ce nom est donné par l’assistant lui-même. La réponse part vers : ${destination.host}`, `The assistant chose this name itself. The answer goes to: ${destination.host}`)}</p>
    <h2>{t("Il pourra lire", "It will be able to read")}</h2>
    <ul>
      <li>{t("Vos outils, les coûts saisis, leur usage, vos choix sur les doublons et votre métier", "Your tools, the costs you entered, how much you use them, your choices on overlaps and your trade")}</li>
      <li>{t("L’adresse e-mail de votre compte", "Your account’s email address")}</li>
    </ul>
    <h2>{t("Il ne pourra pas", "It will not be able to")}</h2>
    <ul>
      <li>{t("Modifier votre stack, votre compte ou vos avis", "Change your stack, your account or your reviews")}</li>
      <li>{t("Voir votre tarif journalier", "See your day rate")}</li>
    </ul>
    <p className="ac-note">{t("Acceptez seulement si vous venez de lancer cette connexion. Vous pourrez retirer l’accès dans les paramètres du compte.", "Agree only if you have just started this connection. You can remove access in your account settings.")}</p>
    <div className="ac-actions">
      <button className="ac-button ac-button--primary" disabled={busy} onClick={() => void answer(true)}>{t("Autoriser la lecture", "Allow reading")}</button>
      <button className="ac-button" disabled={busy} onClick={() => void answer(false)}>{t("Refuser", "Refuse")}</button>
    </div>
  </>);
}
