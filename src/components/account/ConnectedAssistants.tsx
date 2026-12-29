import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/hooks/useLang";
import { listConnectedAssistants, removeConnectedAssistant, type ConnectedAssistant } from "@/lib/assistantAccess";

/** The assistants that read this account's stack, each with its way out. Mount it with the account's id as `key`. */
export default function ConnectedAssistants() {
  const { t, lang } = useLang();
  const [assistants, setAssistants] = useState<ConnectedAssistant[] | null>(null);
  const [failed, setFailed] = useState<"list" | "remove" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(async (alive: () => boolean = () => true) => {
    setFailed(null);
    try { const found = await listConnectedAssistants(); if (alive()) setAssistants(found); } catch { if (alive()) setFailed("list"); }
  }, []);
  useEffect(() => { let mounted = true; void load(() => mounted); return () => { mounted = false; }; }, [load]);
  async function remove(clientId: string) {
    setBusy(clientId); setFailed(null);
    try { await removeConnectedAssistant(clientId); setAssistants((all) => all?.filter((one) => one.clientId !== clientId) ?? null); }
    catch { setFailed("remove"); }
    finally { setBusy(null); }
  }
  return (
    <div>
      <h3>{t("Assistants connectés", "Connected assistants")}</h3>
      <p>{t("Ils lisent votre stack, sans pouvoir la modifier.", "They read your stack and cannot change it.")}</p>
      {!assistants && !failed && <p role="status">{t("Chargement…", "Loading…")}</p>}
      {assistants?.length === 0 && <p>{t("Aucun assistant ne lit votre stack.", "No assistant reads your stack.")}</p>}
      {!!assistants?.length && <ul className="ac-identities">
        {assistants.map(({ clientId, name, since }) => <li key={clientId}>
          <strong>{name}</strong>
          <span>{t("Depuis le", "Since")} {new Date(since).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB")}</span>
          <button className="ac-text-button" disabled={busy !== null} aria-label={t(`Retirer l’accès de ${name}`, `Remove access for ${name}`)} onClick={() => void remove(clientId)}>{t("Retirer l’accès", "Remove access")}</button>
        </li>)}
      </ul>}
      {failed && <p className="ac-error" role="alert">{failed === "list"
        ? t("La liste des assistants est indisponible.", "The list of assistants is unavailable.")
        : t("L’accès n’a pas été retiré. Réessayez.", "Access was not removed. Try again.")}</p>}
      {failed === "list" && <button className="ac-button" onClick={() => void load()}>{t("Réessayer", "Retry")}</button>}
    </div>
  );
}
