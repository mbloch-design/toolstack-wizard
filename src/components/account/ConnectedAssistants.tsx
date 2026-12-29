import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/hooks/useLang";
import { ASSISTANT_REVIEWS_ENABLED } from "@/config/features";
import { Checkbox } from "@/ds/Field/Field";
import { listConnectedAssistants, removeConnectedAssistant, saveAssistantRights, type AssistantRights, type ConnectedAssistant } from "@/lib/assistantAccess";

/** The connected assistants, what each may do, and its way out. Mount it with the account's id as `key`. */
export default function ConnectedAssistants() {
  const { t, lang } = useLang();
  const [assistants, setAssistants] = useState<ConnectedAssistant[] | null>(null);
  const [failed, setFailed] = useState<"list" | "change" | "remove" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(async (alive: () => boolean = () => true) => {
    setFailed(null);
    try { const found = await listConnectedAssistants(); if (alive()) setAssistants(found); } catch { if (alive()) setFailed("list"); }
  }, []);
  useEffect(() => { let mounted = true; void load(() => mounted); return () => { mounted = false; }; }, [load]);
  async function change(assistant: ConnectedAssistant, next: Partial<AssistantRights>) {
    const { clientId, readStack, writeReviews } = { ...assistant, ...next };
    setBusy(clientId); setFailed(null);
    try { await saveAssistantRights(clientId, { readStack, writeReviews }); setAssistants((all) => all?.map((one) => (one.clientId === clientId ? { ...one, readStack, writeReviews } : one)) ?? null); }
    catch { setFailed("change"); }
    finally { setBusy(null); }
  }
  async function remove(clientId: string) {
    setBusy(clientId); setFailed(null);
    try { await removeConnectedAssistant(clientId); setAssistants((all) => all?.filter((one) => one.clientId !== clientId) ?? null); }
    catch { setFailed("remove"); }
    finally { setBusy(null); }
  }
  return (
    <div>
      <h3>{t("Assistants connectés", "Connected assistants")}</h3>
      <p>{t("Vous choisissez ce que chacun peut faire. Aucun ne peut modifier votre stack ni votre compte.", "You choose what each one can do. None can change your stack or your account.")}</p>
      {!assistants && !failed && <p role="status">{t("Chargement…", "Loading…")}</p>}
      {assistants?.length === 0 && <p>{t("Aucun assistant n’est connecté.", "No assistant is connected.")}</p>}
      {!!assistants?.length && <ul className="ac-identities">
        {assistants.map((assistant) => { const { clientId, name, since, readStack, writeReviews } = assistant; return <li key={clientId}>
          <strong>{name}</strong>
          <span>{t("Depuis le", "Since")} {new Date(since).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB")}</span>
          <Checkbox checked={readStack} disabled={busy !== null} onChange={(event) => void change(assistant, { readStack: event.target.checked })} label={t("Lire Ma stack", "Read My stack")} />
          {(ASSISTANT_REVIEWS_ENABLED || writeReviews) && <Checkbox checked={writeReviews} disabled={busy !== null} onChange={(event) => void change(assistant, { writeReviews: event.target.checked })} label={t("Publier des avis à ma place", "Publish reviews for me")} />}
          <button className="ac-text-button" disabled={busy !== null} aria-label={t(`Retirer l’accès de ${name}`, `Remove access for ${name}`)} onClick={() => void remove(clientId)}>{t("Retirer l’accès", "Remove access")}</button>
        </li>; })}
      </ul>}
      {failed && <p className="ac-error" role="alert">{failed === "list"
        ? t("La liste des assistants est indisponible.", "The list of assistants is unavailable.")
        : failed === "change" ? t("Le choix n’a pas été enregistré. Réessayez.", "Your choice was not saved. Try again.")
        : t("L’accès n’a pas été retiré. Réessayez.", "Access was not removed. Try again.")}</p>}
      {failed === "list" && <button className="ac-button" onClick={() => void load()}>{t("Réessayer", "Retry")}</button>}
    </div>
  );
}
