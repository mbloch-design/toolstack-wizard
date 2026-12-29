import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { ArrowRight, BarChart3, BookOpen, Boxes, Clock, Code2, Columns2, LayoutGrid, Lightbulb, ListChecks, Megaphone, MessagesSquare, PenTool, Receipt, Search, Sparkles, Video, Workflow, X } from "@/lib/icons";
import { useLang } from "@/hooks/useLang";
import { useCategories, usePosts, useToolSummaries, type ToolSummary } from "@/hooks/useSupabaseData";
import { guideSearchKey, useCatalogSearch } from "@/hooks/useCatalogSearch";
import ToolLogo from "@/components/ToolLogo";
import { useStackPins } from "@/hooks/useStackPins";
import { trackEvent } from "@/lib/analytics";
import { displayText } from "@/lib/typography";
import { CATALOG_NEEDS } from "@/data/catalogNeeds";
import { FEATURED_COMPARISONS } from "@/data/comparisons";
import { HOME_COMPARISONS } from "@/data/homeComparisons";
import { GOAL_STACKS, type StackTool } from "@/data/goalStacks";

/**
 * Recherche globale (refonte du 9 oct. 2026). Avant la frappe, elle guide
 * avec les entrées du site d'aujourd'hui : exemples de recherche, besoins,
 * duels et stacks par objectif. Pas de raccourci vers Ma stack : le bouton
 * est déjà dans la barre du haut, et ce n'est pas une intention de recherche. Pendant la frappe,
 * les résultats sont rangés par type. L'ancienne version proposait encore
 * « Plateformes », « Fonctionne avec » et « Collections ».
 */

type ResultKind = "tool" | "category" | "guide" | "comparison" | "stack" | "bestof";
type SearchResult = { id: string; label: string; meta: string; to: string; tool?: ToolSummary; kind: ResultKind };
type PageEntry = { k: "comparison" | "stack" | "bestof"; fr: string; en: string; p: { fr: string; en: string }; kw: string[] };
type ResultGroup = { id: string; title: string; items: SearchResult[] };

/** Minuscules sans accents, pour comparer « gestion de projet » et « Gestion de Projet ». */
const fold = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Exemples cliquables : ils montrent ce que la recherche comprend. */
const SEARCH_EXAMPLES = [
  { fr: "CRM gratuit", en: "free CRM" },
  { fr: "prise de rendez-vous", en: "project management" },
  { fr: "newsletter", en: "newsletter" },
  { fr: "facturation", en: "invoicing" },
];

/** One line glyph per need, in the same 28px tile as every other row of the
 * window: a single picto language (two 18px logos per need were unreadable
 * and mixed three visual systems). Logos stay where they are the subject,
 * in the duels. */
const NEED_GLYPHS: Record<string, typeof Search> = {
  productivite: ListChecks,
  creation: Video,
  design: PenTool,
  marketing: Megaphone,
  automatisation: Workflow,
  dev: Code2,
  communication: MessagesSquare,
  donnees: BarChart3,
  ia: Sparkles,
  admin: Receipt,
};
function NeedGlyph({ id }: { id: string }) {
  const Glyph = NEED_GLYPHS[id] || LayoutGrid;
  return <Glyph />;
}

/** Recherches récentes, comme Spotlight : enregistrées seulement quand une
 * recherche aboutit (résultat ouvert ou « Voir tous les résultats »), dans ce
 * navigateur uniquement. Les quatre dernières, sans doublon. */
const RECENT_KEY = "tooltrim:recent-searches";
const RECENT_MAX = 4;
function readRecent(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string").slice(0, RECENT_MAX) : [];
  } catch { return []; }
}
function writeRecent(list: string[]) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* Session only. */ }
}

const GROUP_LIMITS = { tool: 6, compare: 4, stack: 3, category: 3, guide: 3 };

export function SearchModal({ onClose: close, returnFocusTo }: { onClose: () => void; returnFocusTo?: HTMLElement | null }) {
  const { t, prefix, lang } = useLang();
  // Sortie courte (120 ms) avant de démonter : la fenêtre se retire au lieu
  // de disparaître d'un coup. Immédiate si l'utilisateur réduit les animations.
  const [closing, setClosing] = useState(false);
  const onClose = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { close(); return; }
    setClosing(true);
    window.setTimeout(close, 120);
  }, [close]);
  const navigate = useNavigate();
  const { tools } = useToolSummaries();
  const { categories } = useCategories();
  const { posts } = usePosts(lang);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  // Comparatifs, stacks et pages « meilleurs outils » (US-NAV-01 : la recherche
  // doit retrouver toutes les familles de pages). Chargé à l'ouverture
  // seulement, pour ne pas alourdir le bundle principal.
  const [pages, setPages] = useState<PageEntry[]>([]);
  useEffect(() => {
    let alive = true;
    import("@/data/searchPagesIndex.json").then((module) => { if (alive) setPages(module.default as PageEntry[]); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previousFocusRef.current = returnFocusTo ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !dialogRef.current) return;
      // a[href], pas [href] : les icônes du sprite (<use href>) passaient pour
      // le premier et le dernier élément, et la tabulation sortait du dialogue.
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])')).filter((element) => element.tabIndex >= 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus();
    };
  }, [onClose, returnFocusTo]);

  const toolBySlug = useMemo(() => new Map(tools.map((tool) => [tool.slug || tool.id, tool])), [tools]);
  // Système ToolTrim, les verbes : face à la stack de la personne, un résultat
  // dit seulement ce qui est sûr. Déjà dans la stack, ou alternative au
  // catalogue d'un outil de la stack. Rien sans stack.
  const { state: stackState } = useStackPins();
  const verdictOf = useCallback((tool: ToolSummary): { kind: "keep" | "swap"; label: string } | null => {
    const pinned = stackState.pinnedToolSlugs;
    if (!pinned.length) return null;
    const slug = tool.slug || tool.id;
    if (pinned.includes(slug)) return { kind: "keep", label: t("Dans ma stack", "In my stack") };
    const replaced = pinned.map((pin) => toolBySlug.get(pin)).find((other) => other && (other.alternatives?.includes(slug) || tool.alternatives?.includes(other.slug || other.id)));
    return replaced ? { kind: "swap", label: t(`Peut remplacer ${replaced.name}`, `Could replace ${replaced.name}`) } : null;
  }, [stackState.pinnedToolSlugs, t, toolBySlug]);
  const toolById = useMemo(() => new Map(tools.map((tool) => [tool.id, tool])), [tools]);
  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const postBySearchKey = useMemo(() => new Map(posts.map((post) => [guideSearchKey(post, lang), post])), [posts, lang]);

  const fallbackResults = useMemo<SearchResult[]>(() => {
    const normalized = query.trim().toLocaleLowerCase(lang);
    if (normalized.length < 2) return [];
    const toolResults = tools.filter((tool) => [tool.name, tool.slug, tool.shortDescription, tool.shortDescriptionEn].some((value) => value?.toLocaleLowerCase(lang).includes(normalized))).slice(0, 8).map((tool) => ({ id: `tool-${tool.id}`, label: tool.name, meta: categoryName(categories, tool.categoryId, lang), to: `${prefix}/tool/${tool.slug || tool.id}`, tool, kind: "tool" as const }));
    const categoryResults = categories.filter((category) => [category.name, category.nameEn].some((value) => value?.toLocaleLowerCase(lang).includes(normalized))).slice(0, 4).map((category) => ({ id: `category-${category.id}`, label: cleanLabel(lang === "en" ? category.nameEn || category.name : category.name), meta: t("Catégorie", "Category"), to: `${prefix}/category/${category.slug}`, kind: "category" as const }));
    const articleResults = posts.filter((post) => [post.title, post.excerpt, ...post.tags].some((value) => value?.toLocaleLowerCase(lang).includes(normalized))).slice(0, 5).map((post) => ({ id: `article-${guideSearchKey(post, lang)}`, label: post.title, meta: post.readTime, to: `${prefix}/guide/${post.slug}`, kind: "guide" as const }));
    return [...toolResults, ...categoryResults, ...articleResults];
  }, [categories, lang, posts, prefix, query, t, tools]);

  const { hits: intelligentHits, status: searchStatus } = useCatalogSearch({
    query,
    tools,
    categories,
    posts,
    lang,
    limit: 24,
  });

  const pageResults = useMemo<SearchResult[]>(() => {
    const tokens = fold(query.trim()).split(/\s+/).filter((token) => token.length >= 2 && token !== "vs");
    if (!tokens.length) return [];
    const metaOf = { comparison: t("Comparatif", "Comparison"), stack: t("Stack", "Stack"), bestof: t("Comparatif par besoin", "Comparison by need") };
    return pages
      .map((page) => {
        const label = lang === "en" ? page.en : page.fr;
        const haystack = fold([label, ...page.kw].join(" "));
        if (!tokens.every((token) => haystack.includes(token))) return null;
        // Un titre qui commence par la recherche passe devant.
        const score = (fold(label).startsWith(tokens[0]) ? 2 : 0) + (page.k === "bestof" ? 1 : 0);
        return { score, result: { id: `page-${page.k}-${page.p.en}`, label, meta: metaOf[page.k], to: `${prefix}${lang === "en" ? page.p.en : page.p.fr}`, kind: page.k } as SearchResult };
      })
      .filter((item): item is { score: number; result: SearchResult } => !!item)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.result);
  }, [lang, pages, prefix, query, t]);

  const baseResults = useMemo<SearchResult[]>(() => {
    if (!intelligentHits) return fallbackResults;
    return intelligentHits.flatMap((hit): SearchResult[] => {
      if (hit.kind === "tool") {
        const tool = toolById.get(hit.entityId) || toolBySlug.get(hit.slug);
        if (!tool) return [];
        return [{ id: hit.id, label: hit.label, meta: hit.meta, to: `${prefix}/tool/${hit.slug}`, tool, kind: "tool" }];
      }
      if (hit.kind === "category") {
        const category = categoryById.get(hit.entityId);
        if (!category) return [];
        return [{ id: hit.id, label: hit.label, meta: hit.meta, to: `${prefix}/category/${hit.slug}`, kind: "category" }];
      }
      const post = postBySearchKey.get(hit.entityId);
      if (!post) return [];
      return [{ id: hit.id, label: hit.label, meta: hit.meta, to: `${prefix}/guide/${hit.slug}`, kind: "guide" }];
    });
  }, [categoryById, fallbackResults, intelligentHits, postBySearchKey, prefix, toolById, toolBySlug]);

  // Résultats rangés par type, chacun limité : on lit d'abord « quoi », puis
  // « lequel ». Les flèches traversent les groupes dans cet ordre.
  const groups = useMemo<ResultGroup[]>(() => {
    const of = (kinds: ResultKind[], source: SearchResult[]) => source.filter((result) => kinds.includes(result.kind));
    return [
      { id: "tool", title: t("Outils", "Tools"), items: of(["tool"], baseResults).slice(0, GROUP_LIMITS.tool) },
      // Le titre du groupe dit déjà le type : la ligne ne le répète pas
      // (« Comparatif » sous chaque comparatif). Seul « par besoin » reste.
      { id: "compare", title: t("Comparatifs", "Comparisons"), items: of(["comparison", "bestof"], pageResults).slice(0, GROUP_LIMITS.compare).map((item) => ({ ...item, meta: item.kind === "bestof" ? item.meta : "" })) },
      { id: "stack", title: t("Stacks", "Stacks"), items: of(["stack"], pageResults).slice(0, GROUP_LIMITS.stack).map((item) => ({ ...item, meta: "" })) },
      { id: "category", title: t("Catégories", "Categories"), items: of(["category"], baseResults).slice(0, GROUP_LIMITS.category).map((item) => ({ ...item, meta: "" })) },
      { id: "guide", title: t("Guides", "Guides"), items: of(["guide"], baseResults).slice(0, GROUP_LIMITS.guide).map((item) => ({ ...item, meta: item.meta === "Guide" ? "" : item.meta })) },
    ].filter((group) => group.items.length > 0);
  }, [baseResults, pageResults, t]);
  const results = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  useEffect(() => setActiveIndex(-1), [results]);
  useEffect(() => {
    if (activeIndex >= 0) document.getElementById(`gs-option-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const isSearching = query.trim().length >= 2;

  const [recent, setRecent] = useState<string[]>(readRecent);
  const remember = (value: string) => {
    const next = [value, ...readRecent().filter((item) => item.toLocaleLowerCase(lang) !== value.toLocaleLowerCase(lang))].slice(0, RECENT_MAX);
    writeRecent(next);
  };
  const clearRecent = () => {
    writeRecent([]);
    setRecent([]);
    inputRef.current?.focus();
  };

  const goTo = useCallback((to: string) => {
    if (query.trim().length >= 2) {
      trackEvent("search_tool", { query: query.trim(), result_count: results.length });
      remember(query.trim());
    }
    navigate(to);
    onClose();
  }, [navigate, onClose, query, results.length]);
  const viewAllResults = useCallback(() => {
    const value = query.trim();
    if (value.length >= 2) goTo(`${prefix}/search?q=${encodeURIComponent(value)}`);
  }, [goTo, prefix, query]);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isSearching && event.key === "ArrowDown") {
      event.preventDefault();
      dialogRef.current?.querySelector<HTMLElement>(".gs-guide .gs-row")?.focus();
      return;
    }
    // The last stop is « See all results », a row like the others.
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => Math.min(index + 1, results.length)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => Math.max(index - 1, 0)); }
    if (event.key === "Enter") {
      event.preventDefault();
      const result = results[activeIndex];
      if (result) goTo(result.to);
      else viewAllResults();
    }
  };

  const tryExample = (value: string) => {
    setQuery(value);
    inputRef.current?.focus();
  };

  const isLoading = searchStatus === "loading" && results.length === 0;
  const statusMessage = !isSearching ? "" : isLoading ? t("Recherche en cours", "Searching")
    : results.length ? (lang === "fr" ? `${results.length} résultat${results.length > 1 ? "s" : ""}` : `${results.length} result${results.length > 1 ? "s" : ""}`)
    : t("Aucun résultat", "No results");

  return (
    <div className={`gs-overlay${closing ? " is-closing" : ""}`} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div ref={dialogRef} className="gs-dialog" role="dialog" aria-modal="true" aria-label={t("Recherche globale", "Global search")}>
        <div className="gs-searchbar">
          {/* Le champ est une surface à part entière : c'est l'action de la fenêtre. */}
          <label className="gs-field">
          <Search aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t("Un outil, un besoin, un duel…", "A tool, a need, a duel…")}
            aria-label={t("Rechercher", "Search")}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isSearching && results.length > 0}
            aria-controls="gs-listbox"
            aria-activedescendant={activeIndex >= 0 ? `gs-option-${activeIndex}` : undefined}
            autoComplete="off"
          />
          {query && (
            <button type="button" className="gs-clear" onClick={() => { setQuery(""); inputRef.current?.focus(); }} aria-label={t("Effacer la recherche", "Clear search")}>
              <X aria-hidden />
            </button>
          )}
          </label>
          {/* Mobile only (iOS « Annuler ») : on a large screen Esc and a click
              outside close the window, and a second round button next to the
              clear one read as a duplicate. */}
          <button type="button" className="gs-cancel" onClick={onClose}>{t("Annuler", "Cancel")}</button>
        </div>
        <p className="sr-only" role="status" aria-live="polite">{statusMessage}</p>

        <div className="gs-body">
          {isSearching ? (
            results.length > 0 ? (
              <div className="gs-results">
              <div id="gs-listbox" role="listbox" aria-label={t("Résultats", "Results")}>
                {groups.map((group) => {
                  const offset = results.indexOf(group.items[0]);
                  return (
                    <div key={group.id} className="gs-group" role="group" aria-labelledby={`gs-group-${group.id}`}>
                      <div id={`gs-group-${group.id}`} className="gs-label" role="presentation">{group.title}</div>
                      {group.items.map((result, i) => {
                        const index = offset + i;
                        return (
                          <button
                            key={result.id}
                            id={`gs-option-${index}`}
                            type="button"
                            role="option"
                            tabIndex={-1}
                            aria-selected={activeIndex === index}
                            className={activeIndex === index ? "gs-result is-active" : "gs-result"}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => goTo(result.to)}
                          >
                            {result.tool ? <ToolLogo tool={result.tool} size={28} className="gs-result-logo" /> : <span className="gs-result-icon" aria-hidden><KindIcon kind={result.kind} /></span>}
                            <span className="gs-result-text">
                              <strong><Highlight text={displayText(result.label, lang)} query={query} /></strong>
                              {result.meta && <small>{result.meta}</small>}
                            </span>
                            {(() => { const verdict = result.tool ? verdictOf(result.tool) : null; return verdict && <span className={`tt-verdict tt-verdict--${verdict.kind} gs-result-verdict`}>{verdict.label}</span>; })()}
                            <ArrowRight className="gs-result-arrow" aria-hidden />
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
                <button
                  type="button"
                  id={`gs-option-${results.length}`}
                  className={activeIndex === results.length ? "gs-result gs-view-all is-active" : "gs-result gs-view-all"}
                  onMouseEnter={() => setActiveIndex(results.length)}
                  onClick={viewAllResults}
                >
                  <span className="gs-result-icon" aria-hidden><Search /></span>
                  <span className="gs-result-text">
                    <strong>{t("Tous les résultats pour", "All results for")} « {query.trim()} »</strong>
                  </span>
                  <ArrowRight className="gs-result-arrow" aria-hidden />
                </button>
              </div>
            ) : (
              <div className="gs-empty" aria-live="polite">
                {isLoading || searchStatus === "loading" ? (
                  <p className="gs-empty-title">{t("Recherche en cours…", "Searching…")}</p>
                ) : (
                  <>
                    <p className="gs-empty-title">{t(`Rien pour « ${query.trim()} »`, `Nothing for “${query.trim()}”`)}</p>
                    <p className="gs-empty-text">{t("Essayez plutôt par besoin :", "Try by need instead:")}</p>
                    <NeedChips prefix={prefix} lang={lang} onPick={onClose} />
                  </>
                )}
              </div>
            )
          ) : (
            <div className="gs-guide">
              {/* Une seule grille (façon apple.com) : deux colonnes, des lignes
                  identiques, une colonne fixe pour le visuel puis le libellé ;
                  tout part du bord du texte du champ. */}
              {recent.length > 0 ? (
                <section aria-labelledby="gs-try">
                  <div className="gs-label-row">
                    <h2 id="gs-try" className="gs-label">{t("Récentes", "Recent")}</h2>
                    <button type="button" className="gs-label-action" onClick={clearRecent}>{t("Effacer", "Clear")}</button>
                  </div>
                  <ul className="gs-list">
                    {recent.map((value) => (
                      <li key={value}>
                        <button type="button" className="gs-row" onClick={() => tryExample(value)}>
                          <span className="gs-row-lead" aria-hidden><Clock /></span>
                          <span className="gs-row-label">{value}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <section aria-labelledby="gs-try">
                  <h2 id="gs-try" className="gs-label">{t("Essayez", "Try")}</h2>
                  <ul className="gs-list">
                    {SEARCH_EXAMPLES.map((example) => {
                      const value = lang === "en" ? example.en : example.fr;
                      return (
                        <li key={value}>
                          <button type="button" className="gs-row" onClick={() => tryExample(value)}>
                            <span className="gs-row-lead" aria-hidden><Search /></span>
                            <span className="gs-row-label">{value}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              <section aria-labelledby="gs-needs">
                <h2 id="gs-needs" className="gs-label">{t("Par besoin", "By need")}</h2>
                <ul className="gs-list">
                  {CATALOG_NEEDS.map((need) => (
                    <li key={need.id}>
                      <Link to={`${prefix}/tools?need=${need.id}`} onClick={onClose} className="gs-row">
                        <span className="gs-row-lead" aria-hidden><NeedGlyph id={need.id} /></span>
                        <span className="gs-row-label">{lang === "en" ? need.en : need.fr}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="gs-duels">
                <h2 id="gs-duels" className="gs-label">{t("Lequel garder ?", "Which one to keep?")}</h2>
                <ul className="gs-list">
                  {HOME_COMPARISONS.slice(0, 4).map((slugPair) => {
                    const comparison = FEATURED_COMPARISONS.find((item) => item.slugPair === slugPair);
                    const toolA = comparison && toolBySlug.get(comparison.toolA);
                    const toolB = comparison && toolBySlug.get(comparison.toolB);
                    if (!comparison || !toolA || !toolB) return null;
                    return (
                      <li key={slugPair}>
                        <Link to={`${prefix}/comparatif/${slugPair}`} onClick={onClose} className="gs-row">
                          <span className="gs-row-lead gs-row-logos" aria-hidden>
                            <ToolLogo tool={toolA} size={20} />
                            <ToolLogo tool={toolB} size={20} />
                          </span>
                          <span className="gs-row-label">{toolA.name} <span className="gs-row-vs">vs</span> {toolB.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section aria-labelledby="gs-stacks">
                <h2 id="gs-stacks" className="gs-label">{t("Partir d’une stack", "Start from a stack")}</h2>
                <ul className="gs-list">
                  {GOAL_STACKS.map((stack) => (
                    <li key={stack.slug}>
                      <Link to={`${prefix}/stacks/${stack.slug}`} onClick={onClose} className="gs-row">
                        <span className="gs-row-lead" aria-hidden><Boxes /></span>
                        <span className="gs-row-label">{lang === "fr" ? stack.objectiveFr : stack.objectiveEn}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </div>
        <div className="gs-hints" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd>{t("naviguer", "navigate")}</span>
          <span><kbd>↵</kbd>{t("ouvrir", "open")}</span>
          <span><kbd>esc</kbd>{t("fermer", "close")}</span>
        </div>
      </div>
    </div>
  );
}

/** The typed part of a name, set apart like Spotlight: the eye finds why the
    row matched. Accent- and case-insensitive; no match leaves the text as is. */
function Highlight({ text, query }: { text: string; query: string }) {
  const needle = fold(query.trim());
  if (needle.length < 2) return <>{text}</>;
  const at = fold(text).indexOf(needle);
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<mark className="gs-hit">{text.slice(at, at + needle.length)}</mark>{text.slice(at + needle.length)}</>;
}

function NeedChips({ prefix, lang, onPick }: { prefix: string; lang: string; onPick: () => void }) {
  return (
    <ul className="gs-list">
      {CATALOG_NEEDS.map((need) => (
        <li key={need.id}>
          <Link to={`${prefix}/tools?need=${need.id}`} onClick={onPick} className="gs-row">
            <span className="gs-row-lead" aria-hidden><NeedGlyph id={need.id} /></span>
            <span className="gs-row-label">{lang === "en" ? need.en : need.fr}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function KindIcon({ kind }: { kind: ResultKind }) {
  if (kind === "guide") return <BookOpen />;
  if (kind === "comparison") return <Columns2 />;
  if (kind === "stack") return <Boxes />;
  if (kind === "bestof") return <Lightbulb />;
  return <LayoutGrid />;
}

function categoryName(categories: any[], categoryId: string, lang: string) {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return "";
  return cleanLabel(lang === "en" ? category.nameEn || category.name : category.name);
}

function cleanLabel(value: string) {
  return value.replace(/\p{Extended_Pictographic}/gu, "").replace(/️/g, "").trim();
}
