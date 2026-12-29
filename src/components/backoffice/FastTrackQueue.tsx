import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/hooks/useLang";
import Button from "@/ds/Button/Button";
import { Notice, NoticeText } from "@/ds/Notice/Notice";
import { formatDay, parisDay, type FastTrackRequest } from "@/lib/fastTrack";
import { FastTrackApiError, loadFastTrack, setFastTrackHandled } from "@/lib/fastTrackApi";
import { date } from "./backofficeDisplay";

/**
 * Back-office, « Coupe-file » (29/12/2026) : les demandes gratuites qui ont payé pour passer devant, la plus urgente
 * en haut, avec la date promise. « Réponse donnée » la range en bas ; le remboursement se fait dans Creem.
 */
export function FastTrackQueue() {
  const { lang, t } = useLang();
  const [requests, setRequests] = useState<FastTrackRequest[] | null>(null);
  const [error, setError] = useState<"denied" | "unavailable" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const token = async () => {
    const value = (await supabase.auth.getSession()).data.session?.access_token;
    if (!value) throw new FastTrackApiError(401);
    return value;
  };
  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    token().then((value) => loadFastTrack(value, controller.signal)).then((value) => { if (!controller.signal.aborted) setRequests(value); }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof FastTrackApiError && (cause.status === 401 || cause.status === 403) ? "denied" : "unavailable");
    });
    return () => controller.abort();
  }, [reload]);
  const toggle = async (item: FastTrackRequest) => {
    setBusy(item.submissionId);
    try { await setFastTrackHandled(await token(), item.submissionId, item.handledAt === null); setReload((value) => value + 1); }
    catch { setError("unavailable"); }
    finally { setBusy(null); }
  };

  if (error) return <Notice name="fast-track-error" role="alert" actions={<Button onClick={() => setReload((value) => value + 1)}>{t("Réessayer", "Try again")}</Button>}>
    <NoticeText>{error === "denied" ? t("Ce compte n'a pas accès aux demandes.", "This account cannot see requests.") : t("Les demandes ne sont pas disponibles pour le moment.", "Requests are not available right now.")}</NoticeText>
  </Notice>;
  if (!requests) return <p className="bo-meta" role="status">{t("Chargement des demandes…", "Loading requests…")}</p>;
  if (!requests.length) return <Notice name="fast-track-empty"><NoticeText>{t("Aucun coupe-file payé pour l'instant.", "No paid fast track yet.")}</NoticeText></Notice>;
  const today = parisDay(Date.now());
  const status = (item: FastTrackRequest) => item.handledAt !== null ? t("Réponse donnée", "Answered")
    : item.dueOn < today ? t("En retard", "Overdue") : item.dueOn === today ? t("Aujourd'hui", "Today") : t("Prioritaire", "Priority");
  return (
    <div className="bo-table-wrap bo-card">
      <table className="bo-table">
        <caption className="bo-sr">{t("Demandes coupe-file payées", "Paid fast track requests")}</caption>
        <thead><tr><th>{t("Demande", "Request")}</th><th>{t("Réponse au plus tard le", "Answer by")}</th><th><span className="bo-sr">{t("Action", "Action")}</span></th></tr></thead>
        <tbody>
          {requests.map((item) => (
            <tr key={item.submissionId}>
              <td>
                <strong>{/^https?:\/\//.test(item.toolUrl) ? <a href={item.toolUrl} target="_blank" rel="noreferrer">{item.toolName}</a> : item.toolName}</strong>
                <small>{item.email ?? t("Email inconnu", "Unknown email")} · {t("Payé le", "Paid on")} {date(new Date(item.paidAt).toISOString(), lang)}</small>
                {!item.notified && <small>{t("Les emails n'ont pas été envoyés.", "Emails were not sent.")}</small>}
              </td>
              <td><strong>{formatDay(item.dueOn, lang)}</strong><small>{status(item)}</small></td>
              <td><Button onClick={() => void toggle(item)} disabled={busy === item.submissionId}>{item.handledAt === null ? t("Réponse donnée", "Mark answered") : t("Remettre à traiter", "Reopen")}</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
