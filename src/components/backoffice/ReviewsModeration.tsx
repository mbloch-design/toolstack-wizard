import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/hooks/useLang";
import Button from "@/ds/Button/Button";
import { Notice, NoticeText } from "@/ds/Notice/Notice";
import type { ModerationReview } from "@/lib/itemReviews";
import { ItemReviewsApiError, loadModerationReviews, setReviewHidden } from "@/lib/itemReviewsApi";
import { date } from "./backofficeDisplay";

/**
 * Back-office, « Avis des membres » (04/12/2026) : les derniers avis, masqués compris. Masquer retire l'avis de la
 * moyenne et de la fiche ; son auteur le voit encore, avec la mention. Rétablir le remet en ligne.
 */
export function ReviewsModeration() {
  const { lang, t } = useLang();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ total: number; reviews: ModerationReview[] } | null>(null);
  const [error, setError] = useState<"denied" | "unavailable" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const token = async () => (await supabase.auth.getSession()).data.session?.access_token ?? null;

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    (async () => {
      const value = await token();
      if (!value) throw new ItemReviewsApiError(401, "ACCOUNT_SESSION_INVALID");
      const result = await loadModerationReviews(value, page, controller.signal);
      setData(result);
    })().catch((cause) => {
      if (controller.signal.aborted) return;
      setError(cause instanceof ItemReviewsApiError && (cause.status === 401 || cause.status === 403) ? "denied" : "unavailable");
    });
    return () => controller.abort();
  }, [page, reload]);

  const toggle = async (review: ModerationReview) => {
    setBusy(review.id);
    try {
      const value = await token();
      if (!value) throw new Error("session");
      await setReviewHidden(value, review.id, !review.hidden);
      setData((previous) => previous && { ...previous, reviews: previous.reviews.map((r) => (r.id === review.id ? { ...r, hidden: !review.hidden } : r)) });
    } catch { setError("unavailable"); }
    finally { setBusy(null); }
  };

  if (error) return <Notice name="reviews-error" role="alert" actions={<Button onClick={() => setReload((value) => value + 1)}>{t("Réessayer", "Try again")}</Button>}>
    <NoticeText>{error === "denied" ? t("Ce compte n'a pas accès à la modération.", "This account cannot moderate.") : t("Les avis ne sont pas disponibles pour le moment.", "Reviews are not available right now.")}</NoticeText>
  </Notice>;
  if (!data) return <p className="bo-meta" role="status">{t("Chargement des avis…", "Loading reviews…")}</p>;
  if (data.total === 0) return <Notice name="reviews-empty"><NoticeText>{t("Aucun avis pour l'instant.", "No reviews yet.")}</NoticeText></Notice>;
  const pages = Math.max(1, Math.ceil(data.total / 50));
  const path = (review: ModerationReview) => `/${lang}/${review.kind === "tool" ? "tool" : review.kind === "mcp" ? "mcp" : "skills"}/${review.slug}`;
  return (
    <div>
      <div className="bo-table-wrap bo-card">
        <table className="bo-table">
          <caption className="bo-sr">{t("Derniers avis des membres", "Latest member reviews")}</caption>
          <thead><tr><th>{t("Avis", "Review")}</th><th><span className="bo-sr">{t("Action", "Action")}</span></th></tr></thead>
          <tbody>
            {data.reviews.map((review) => (
              <tr key={review.id}>
                <td>
                  <strong>{review.rating}/5 · <a href={path(review)} target="_blank" rel="noreferrer">{review.slug}</a> ({review.kind})</strong>
                  <small>{review.author.name ?? t("Sans nom", "No name")} · {date(review.updatedAt, lang)}{review.writtenBy === "assistant" ? ` · ${t("Écrit par un assistant", "Written by an assistant")}` : ""}{review.hidden ? ` · ${t("Masqué", "Hidden")}` : ""}</small>
                  <small>{review.body}</small>
                </td>
                <td>
                  <Button onClick={() => void toggle(review)} disabled={busy === review.id}>
                    {review.hidden ? t("Rétablir", "Restore") : t("Masquer", "Hide")}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav className="bo-pagination" aria-label={t("Pagination des avis", "Review pagination")}>
        <p>{data.total} {t("avis", "reviews")} · {t("Page", "Page")} {page}/{pages}</p>
        <div>
          <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("Précédente", "Previous")}</Button>
          <Button disabled={page >= pages} onClick={() => setPage(page + 1)}>{t("Suivante", "Next")}</Button>
        </div>
      </nav>
    </div>
  );
}
