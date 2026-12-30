import { useEffect, useRef, useState, type ComponentType } from "react";
import { useLang } from "@/hooks/useLang";
import { preloadFullSummaries } from "@/lib/catalogRuntime";
import { Link } from "@/lib/routerLinks";

type SearchProps = { onClose: () => void; returnFocusTo?: HTMLElement | null };
let loaded: ComponentType<SearchProps> | null = null;
let pending: Promise<ComponentType<SearchProps>> | null = null;
function loadSearch() {
  if (loaded) return Promise.resolve(loaded);
  // Do both loads concurrently, while the existing accessible dialog owns
  // focus. SearchModal never suspends the surrounding page on first render.
  if (!pending) pending = Promise.all([import("@/components/SearchModal"), preloadFullSummaries()]).then(([module]) => {
    loaded = module.SearchModal;
    return loaded;
  }).finally(() => { pending = null; });
  return pending;
}

/** This component is mounted only after search intent. The shell's SSR and
 * initial paint do not need the modal implementation or its search graph. */
export default function DeferredSearchModal({ onClose, returnFocusTo }: SearchProps) {
  const [Modal, setModal] = useState<ComponentType<SearchProps> | null>(() => loaded);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (Modal) return;
    let active = true;
    loadSearch().then(component => { if (active) setModal(() => component); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [Modal, attempt]);
  if (Modal) return <Modal onClose={onClose} returnFocusTo={returnFocusTo} />;
  return <SearchLoadingDialog onClose={onClose} returnFocusTo={returnFocusTo} failed={failed} retry={() => { setFailed(false); setAttempt(value => value + 1); }} />;
}

function SearchLoadingDialog({ onClose, returnFocusTo, failed, retry }: SearchProps & { failed: boolean; retry: () => void }) {
  const { t, prefix } = useLang();
  const cancel = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      if (event.key !== "Tab") return;
      const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? []);
      if (!controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (!dialog.current?.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault(); (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      if (returnFocusTo?.isConnected) returnFocusTo.focus();
    };
  }, [onClose, returnFocusTo]);
  return <div className="gs-overlay" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={dialog} className="gs-dialog" role="dialog" aria-modal="true" aria-label={t("Recherche globale", "Global search")}>
      <div className="gs-body">
        <p role={failed ? "alert" : "status"}>{failed ? t("La recherche n’a pas pu être chargée.", "Search could not be loaded.") : t("Chargement de la recherche…", "Loading search…")}</p>
        <button ref={cancel} type="button" className="tt-button-secondary" onClick={onClose}>{t("Annuler", "Cancel")}</button>
        {failed && <>
          <button type="button" className="tt-button-secondary" onClick={retry}>{t("Réessayer", "Retry")}</button>
          <Link className="tt-button-secondary" to={`${prefix}/search`} onClick={onClose}>{t("Ouvrir la page de recherche", "Open search page")}</Link>
        </>}
      </div>
    </div>
  </div>;
}
