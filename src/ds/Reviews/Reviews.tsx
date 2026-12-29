import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Star, StarSolid } from "@/lib/icons";
import { typo } from "@/lib/agents";
import { REVIEW_BODY_MAX, REVIEW_BODY_MIN, type ItemReview, type ItemReviewsPage, type ReviewLang } from "@/lib/itemReviews";
import Button, { TextButton } from "../Button/Button";
import { TextAreaField } from "../Field/Field";
import styles from "./Reviews.module.css";

/*
 * Avis des membres (04/12/2026, demande de Michael : « un système d'avis sur les pages outils, skills et MCP ; on doit
 * être logué pour écrire »). Sous « Notre avis » : à gauche la note des membres et sa répartition par étoiles, à
 * droite la question, le bouton « Écrire un avis », puis les avis, les plus récents d'abord. Lire ne demande rien ;
 * écrire ouvre la connexion quand on n'est pas connecté. Un avis par membre et par fiche, qu'il peut modifier.
 */
export type ReviewsState = { status: "loading" } | { status: "error" } | { status: "ready"; data: ItemReviewsPage };
export type ReviewInput = { rating: number; body: string; lang: ReviewLang };

const STARS = [1, 2, 3, 4, 5] as const;

function Stars({ value, size = "s" }: { value: number; size?: "s" | "m" }) {
  const full = Math.round(value);
  // The one accent: ToolTrim blue on the sheet's note only; each review's stars stay in ink.
  const on = size === "m" ? styles.starAccent : styles.starOn;
  return (
    <span className={styles.stars} aria-hidden="true">
      {STARS.map((star) => star <= full
        ? <StarSolid key={star} className={`${size === "m" ? styles.starM : styles.starS} ${on}`} />
        : <Star key={star} className={`${size === "m" ? styles.starM : styles.starS} ${styles.starOff}`} />)}
    </span>
  );
}

function Avatar({ name, url }: { name: string; url: string | null }) {
  const [broken, setBroken] = useState(false);
  if (url && !broken) return <img className={styles.avatar} src={url} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />;
  return <span className={styles.avatar} aria-hidden="true">{[...name.trim()][0]?.toUpperCase() ?? "?"}</span>;
}

function StarPicker({ value, onChange, lang, error }: { value: number; onChange: (value: number) => void; lang: ReviewLang; error?: string }) {
  const name = useId();
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  return (
    <fieldset className={styles.picker} aria-describedby={error ? `${name}-error` : undefined}>
      <legend className={styles.pickerLegend}>{t("Ta note", "Your rating")}</legend>
      <div className={styles.pickerStars}>
        {STARS.map((star) => (
          <label key={star} className={styles.pickerStar} data-on={star <= value || undefined}>
            <input type="radio" name={name} value={star} checked={value === star} onChange={() => onChange(star)} className={styles.pickerInput} />
            {star <= value ? <StarSolid className={styles.pickerIcon} aria-hidden="true" /> : <Star className={styles.pickerIcon} aria-hidden="true" />}
            <span className={styles.visuallyHidden}>{t(`${star} sur 5`, `${star} out of 5`)}</span>
          </label>
        ))}
      </div>
      {error && <p className={styles.pickerError} id={`${name}-error`} role="alert">{error}</p>}
    </fieldset>
  );
}

function ReviewForm({ lang, itemName, initial, onSubmit, onCancel }: {
  lang: ReviewLang; itemName: string; initial: ItemReview | null; onSubmit: (input: ReviewInput) => Promise<void>; onCancel: () => void;
}) {
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [body, setBody] = useState(initial?.body ?? "");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const length = [...body.trim()].length;
  const ratingError = tried && rating === 0 ? t("Choisis une note de 1 à 5 étoiles.", "Pick a rating from 1 to 5 stars.") : undefined;
  const bodyError = tried && length < REVIEW_BODY_MIN ? t(`Écris au moins ${REVIEW_BODY_MIN} caractères.`, `Write at least ${REVIEW_BODY_MIN} characters.`) : undefined;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true); setFailed(false);
    if (rating === 0 || length < REVIEW_BODY_MIN || length > REVIEW_BODY_MAX) return;
    setBusy(true);
    try { await onSubmit({ rating, body: body.trim(), lang }); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };
  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-label={t(`Ton avis sur ${itemName}`, `Your review of ${itemName}`)}>
      <StarPicker value={rating} onChange={setRating} lang={lang} error={ratingError} />
      <TextAreaField label={t("Ton avis", "Your review")} value={body} onChange={(event) => setBody(event.target.value)} maxLength={REVIEW_BODY_MAX}
        count={{ value: length, max: REVIEW_BODY_MAX }} error={bodyError}
        help={t("Ce qui marche, ce qui pourrait être mieux, pour qui c'est fait.", "What works, what could be better, who it is for.")} />
      {failed && <p className={styles.note} role="alert">{t("L'avis n'a pas pu être enregistré. Réessaie dans un instant.", "The review could not be saved. Try again in a moment.")}</p>}
      <div className={styles.formActions}>
        <Button type="submit" variant="primary" disabled={busy}>{busy ? t("Publication…", "Publishing…") : initial ? t("Enregistrer", "Save") : t("Publier", "Publish")}</Button>
        <TextButton tone="quiet" onClick={onCancel} disabled={busy}>{t("Annuler", "Cancel")}</TextButton>
      </div>
    </form>
  );
}

function ReviewItem({ review, lang, own, actions }: { review: ItemReview; lang: ReviewLang; own?: boolean; actions?: ReactNode }) {
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  const name = review.author.name ?? t("Membre ToolTrim", "ToolTrim member");
  const date = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(review.updatedAt));
  return (
    <article className={styles.review} data-own={own || undefined} aria-label={t(`Avis de ${name}`, `Review by ${name}`)}>
      <Avatar name={name} url={review.author.avatarUrl} />
      <div className={styles.reviewMain}>
        <header className={styles.reviewHead}>
          <p className={styles.author}>{own ? t("Ton avis", "Your review") : name}</p>
          <p className={styles.meta}><Stars value={review.rating} /><span className={styles.visuallyHidden}>{t(`${review.rating} sur 5`, `${review.rating} out of 5`)}</span><time dateTime={review.updatedAt}>{date}</time></p>
          {review.writtenBy === "assistant" && <p className={styles.note}>{t("Écrit par un assistant", "Written by an assistant")}</p>}
        </header>
        <p className={styles.body} lang={review.lang}>{review.body}</p>
        {own && review.hidden && <p className={styles.note}>{t("Masqué par la modération : toi seul le vois.", "Hidden by moderation: only you can see it.")}</p>}
        {actions && <div className={styles.reviewActions}>{actions}</div>}
      </div>
    </article>
  );
}

export default function Reviews({ lang, itemName, state, signedIn, mine = null, onWrite, onSubmit, onDelete, onMore, loadingMore = false, initiallyWriting = false }: {
  lang: ReviewLang;
  /** The sheet's name (« Notion »), said in the question and the empty state. */
  itemName: string;
  state: ReviewsState;
  signedIn: boolean;
  /** The signed-in member's own review on this sheet, hidden ones included. */
  mine?: ItemReview | null;
  /** Signed out: open the sign-in (the page knows how). Signed in, the form opens here. */
  onWrite: () => void;
  onSubmit: (input: ReviewInput) => Promise<void>;
  onDelete: () => Promise<void>;
  /** Present while more reviews can be read. */
  onMore?: () => void;
  loadingMore?: boolean;
  /** Storybook: show the form open. */
  initiallyWriting?: boolean;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const titleId = useId();
  const [writing, setWriting] = useState(initiallyWriting);
  const [deleting, setDeleting] = useState(false);
  const data = state.status === "ready" ? state.data : null;
  const others = data ? data.reviews.filter((review) => review.id !== mine?.id) : [];
  const count = data?.count ?? 0;
  const average = data?.average ?? null;
  const number = (value: number, digits = 0) => value.toLocaleString(lang === "en" ? "en-GB" : "fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const write = () => (signedIn ? setWriting(true) : onWrite());
  const remove = async () => { setDeleting(true); try { await onDelete(); } finally { setDeleting(false); } };

  return (
    <section className={styles.reviews} aria-labelledby={titleId} data-reviews={state.status}>
      <h2 id={titleId} className={styles.title}>{t("Avis des membres", "Member reviews")}</h2>
      <div className={styles.grid}>
        <div className={styles.summary} aria-live="polite">
          <p className={styles.eyebrow}>{t("Note des membres", "Member rating")}</p>
          <p className={styles.average}>
            <span className={styles.figure}>{average === null ? "–" : number(average, 1)}</span>
            <span className={styles.outOf}>{t("sur 5", "out of 5")}</span>
          </p>
          <Stars value={average ?? 0} size="m" />
          <p className={styles.count}>{state.status === "loading" ? t("Chargement des avis…", "Loading reviews…") : count === 0 ? t("Aucun avis pour l'instant", "No reviews yet") : lang === "en" ? `${number(count)} review${count > 1 ? "s" : ""}` : `${number(count)} avis`}</p>
          {!!data?.assistants.count && <p className={styles.note}>{lang === "en"
            ? `Not counted: ${number(data.assistants.count)} review${data.assistants.count > 1 ? "s" : ""} written by an assistant, ${number(data.assistants.average ?? 0, 1)} out of 5`
            : typo(`Non compté${data.assistants.count > 1 ? "s" : ""} : ${number(data.assistants.count)} avis écrit${data.assistants.count > 1 ? "s" : ""} par un assistant, ${number(data.assistants.average ?? 0, 1)} sur 5`)}</p>}
          <ul className={styles.bars} aria-label={t("Répartition des notes", "Rating breakdown")}>
            {[5, 4, 3, 2, 1].map((star) => {
              const value = data?.distribution[star as 1 | 2 | 3 | 4 | 5] ?? 0;
              return (
                <li key={star} className={styles.bar}>
                  <span className={styles.barLabel} aria-hidden="true">{star}<StarSolid className={`${styles.starS} ${styles.starOff}`} /></span>
                  <span className={styles.track} aria-hidden="true"><span className={styles.fill} style={{ inlineSize: `${count ? (value / count) * 100 : 0}%` }} /></span>
                  <span className={styles.barCount}><span className={styles.visuallyHidden}>{t(`${star} étoile${star > 1 ? "s" : ""} : `, `${star} star${star > 1 ? "s" : ""}: `)}</span>{number(value)}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={styles.side}>
          {writing ? (
            <ReviewForm lang={lang} itemName={itemName} initial={mine} onCancel={() => setWriting(false)}
              onSubmit={async (input) => { await onSubmit(input); setWriting(false); }} />
          ) : mine ? (
            <ReviewItem review={mine} lang={lang} own actions={<>
              <TextButton onClick={() => setWriting(true)}>{t("Modifier", "Edit")}</TextButton>
              <TextButton tone="danger" onClick={remove} disabled={deleting}>{deleting ? t("Suppression…", "Deleting…") : t("Supprimer", "Delete")}</TextButton>
            </>} />
          ) : (
            <div className={styles.prompt}>
              <p className={styles.question}>{t(`Ton expérience avec ${itemName} ?`, `How was your experience with ${itemName}?`)}</p>
              <Button variant="secondary" onClick={write} aria-haspopup={signedIn ? undefined : "dialog"}>{t("Écrire un avis", "Write a review")}</Button>
              {!signedIn && <p className={styles.promptNote}>{t("Il faut être connecté pour écrire un avis.", "You need to be signed in to write a review.")}</p>}
            </div>
          )}

          {state.status === "error" && <p className={styles.note} role="status">{t("Les avis ne sont pas disponibles pour le moment.", "Reviews are not available right now.")}</p>}
          {state.status === "ready" && count === 0 && !mine && !writing && (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>{t(`Sois le premier à donner ton avis sur ${itemName}.`, `Be the first to review ${itemName}.`)}</p>
              <p className={styles.note}>{t("Dis ce qui marche et ce qui pourrait être mieux.", "Say what works and what could be better.")}</p>
            </div>
          )}
          {others.length > 0 && <div className={styles.list}>{others.map((review) => <ReviewItem key={review.id} review={review} lang={lang} />)}</div>}
          {onMore && <div className={styles.more}><TextButton arrow onClick={onMore} disabled={loadingMore}>{loadingMore ? t("Chargement…", "Loading…") : t("Voir plus d'avis", "Show more reviews")}</TextButton></div>}
        </div>
      </div>
    </section>
  );
}
