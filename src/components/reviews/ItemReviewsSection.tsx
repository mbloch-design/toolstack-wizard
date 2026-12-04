import { useCallback, useContext, useEffect, useRef, useState, type ContextType } from "react";
import { useLang } from "@/hooks/useLang";
import { StackAccountReactContext } from "@/contexts/StackAccountContext";
import { useOptionalAccountExperience } from "@/components/account/AccountExperienceProvider";
import Reviews, { type ReviewInput, type ReviewsState } from "@/ds/Reviews/Reviews";
import { REVIEWS_PAGE, type ItemReview, type ReviewKind } from "@/lib/itemReviews";
import { deleteItemReview, loadItemReviews, saveItemReview } from "@/lib/itemReviewsApi";

/**
 * Avis des membres sur une fiche (outil, skill, MCP). Les avis ne se chargent qu'à l'approche du bloc : une fiche lue
 * en haut ne coûte aucun appel. Rien n'est affiché tant que les comptes sont éteints (ni lecture ni écriture).
 */
export default function ItemReviewsSection(props: { kind: ReviewKind; slug: string; name: string }) {
  const account = useContext(StackAccountReactContext);
  const experience = useOptionalAccountExperience();
  // Outside the site's shell (author previews, isolated tests) there is no account: no block.
  if (!account?.enabled || !experience) return null;
  return <Section {...props} account={account} openAuth={experience.openAuth} />;
}

type Account = NonNullable<ContextType<typeof StackAccountReactContext>>;
function Section({ kind, slug, name, account, openAuth }: { kind: ReviewKind; slug: string; name: string; account: Account; openAuth: (mode: "signin") => void }) {
  const { lang } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<ReviewsState>({ status: "loading" });
  const [mine, setMine] = useState<ItemReview | null>(null);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const userId = account.user?.id ?? null;
  const ready = account.authInitialized;

  useEffect(() => {
    const node = root.current;
    if (!node || near) return;
    if (typeof IntersectionObserver === "undefined") { setNear(true); return; }
    const observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) setNear(true); }, { rootMargin: "600px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    if (!near || !ready) return;
    const controller = new AbortController();
    setState({ status: "loading" }); setPage(1); setMine(null);
    (async () => {
      const token = userId ? await account.getAccessToken() : null;
      const result = await loadItemReviews(kind, slug, token, 1, controller.signal);
      setState({ status: "ready", data: result }); setMine(result.mine);
    })().catch(() => { if (!controller.signal.aborted) setState({ status: "error" }); });
    return () => controller.abort();
    // getAccessToken is stable on the coordinator; the identity is userId.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, ready, kind, slug, userId]);

  const more = useCallback(async () => {
    if (state.status !== "ready") return;
    setLoadingMore(true);
    try {
      const next = await loadItemReviews(kind, slug, null, page + 1);
      setState({ status: "ready", data: { ...state.data, reviews: [...state.data.reviews, ...next.reviews.filter((r) => !state.data.reviews.some((s) => s.id === r.id))] } });
      setPage(page + 1);
    } catch { /* The button stays; the reader can try again. */ }
    finally { setLoadingMore(false); }
  }, [kind, slug, page, state]);

  const refresh = useCallback(async (own: ItemReview | null) => {
    setMine(own);
    // The public list is cached a minute at the edge: place the member's own change in it at once.
    setState((previous) => {
      if (previous.status !== "ready") return previous;
      const before = previous.data.reviews.find((review) => review.id === mine?.id) ?? mine;
      const reviews = previous.data.reviews.filter((review) => review.id !== mine?.id);
      const distribution = { ...previous.data.distribution };
      let count = previous.data.count;
      let total = (previous.data.average ?? 0) * count;
      if (before && !before.hidden) { distribution[before.rating as 1] = Math.max(0, distribution[before.rating as 1] - 1); count -= 1; total -= before.rating; }
      if (own && !own.hidden) { distribution[own.rating as 1] += 1; count += 1; total += own.rating; reviews.unshift(own); }
      return { status: "ready", data: { count, average: count > 0 ? total / count : null, distribution, reviews } };
    });
  }, [mine]);

  const visible = state.status === "ready" ? state.data : null;
  const hasMore = visible ? visible.reviews.length < visible.count && visible.reviews.length >= page * REVIEWS_PAGE : false;
  return (
    // Nothing in the prerendered page: the block is client-only and would add ~1.5 KB to every sheet's HTML.
    <div ref={root}>
      {near && <Reviews lang={lang} itemName={name} state={state} signedIn={Boolean(userId)} mine={mine}
        onWrite={() => openAuth("signin")}
        onSubmit={async (input: ReviewInput) => {
          const token = await account.getAccessToken();
          if (!token) { openAuth("signin"); throw new Error("ACCOUNT_SESSION_INVALID"); }
          await refresh(await saveItemReview(kind, slug, token, input));
        }}
        onDelete={async () => {
          const token = await account.getAccessToken();
          if (!token) { openAuth("signin"); return; }
          await deleteItemReview(kind, slug, token);
          await refresh(null);
        }}
        onMore={hasMore ? more : undefined} loadingMore={loadingMore} />}
    </div>
  );
}
