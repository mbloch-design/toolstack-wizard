import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import { preloadFullSummaries } from "@/lib/catalogRuntime";
import { isComparisonSnapshotCompatible } from "@/lib/comparisonSnapshotContract";
import { matchingToolPageSnapshot, type ToolPageSnapshot } from "@/lib/toolPageSnapshotContract";
import { catalogRemoteReadsEnabled } from "@/lib/catalogReadSource";
import { directRouteNeedsCatalog } from "@/lib/catalogStartupRoutes";
import { SsrToolContext, SsrToolPageSnapshotContext, SsrRelatedPostsContext, SsrComparePairContext, SsrPostContext } from "@/contexts/catalogSsrContexts";
import { SsrStackContext } from "@/hooks/useStackDetailData";
import "./index.css";
import { installToolTrimSystem } from "./styles/tooltrim-system.js";

// Système ToolTrim : l'étoile filante des appels qui mènent (mêmes sélecteurs
// que le bloc « Système ToolTrim appliqué au site » de index.css).
installToolTrimSystem({
  sparkSelector: ".tt-cta, .tt-page-hero-cta > .tt-button-primary, .ss-cta, .sl-final-cta, .sp-payment-cta, .hv2-cta, .td-hero-site-link, .td-decision-cta-main, .cp-guide-outbound-button--primary, .so-primary",
  tiltSelector: ".tt-pepite-media",
});

const container = document.getElementById("root")!;
const ssrToolEl = document.getElementById("__SSR_TOOL__");
const ssrToolSnapshotEl = document.getElementById("__SSR_TOOL_CATALOG__");
const ssrCompareEl = document.getElementById("__SSR_COMPARE__");
const ssrPostEl = document.getElementById("__SSR_POST__");
const ssrStackEl = document.getElementById("__SSR_STACK__");
// A malformed, stale, noncanonical or remote-mode snapshot is never a
// substitute for the complete catalogue. Only this route context gets it.
const validToolSnapshot: ToolPageSnapshot | undefined = (() => {
  if(!ssrToolEl || !ssrToolSnapshotEl) return undefined;
  try {
    const tool=JSON.parse(ssrToolEl.textContent || "null");
    const snapshot=JSON.parse(ssrToolSnapshotEl.textContent || "null");
    return matchingToolPageSnapshot(snapshot,location.pathname,tool,catalogRemoteReadsEnabled()) ? snapshot : undefined;
  } catch { return undefined; }
})();


function mountApp() {
  if (ssrToolEl) {
    // Server-rendered tool page (see entry-server.tsx / staticPrerenderPlugin):
    // hydrate the existing markup instead of wiping and re-rendering from
    // scratch, and seed useToolBySlug with the same data so the first client
    // render matches the server markup exactly.
    const ssrTool = JSON.parse(ssrToolEl.textContent || "null");
    const ssrRelatedPostsEl = document.getElementById("__SSR_RELATED_POSTS__");
    const ssrRelatedPosts = ssrRelatedPostsEl ? JSON.parse(ssrRelatedPostsEl.textContent || "[]") : [];
    hydrateRoot(
      container,
      <HelmetProvider>
        <SsrToolContext.Provider value={ssrTool}>
          <SsrToolPageSnapshotContext.Provider value={validToolSnapshot}>
            <SsrRelatedPostsContext.Provider value={ssrRelatedPosts}>
              <App />
            </SsrRelatedPostsContext.Provider>
          </SsrToolPageSnapshotContext.Provider>
        </SsrToolContext.Provider>
      </HelmetProvider>
    );
  } else if (ssrCompareEl) {
    // Server-rendered comparison page (see entry-server.tsx's
    // renderComparePage) — same idea, seeds useToolPair so client hydration
    // matches the server markup instead of refetching and flashing a loader.
    const ssrCompare = JSON.parse(ssrCompareEl.textContent || "null");
    hydrateRoot(
      container,
      <HelmetProvider>
        <SsrComparePairContext.Provider value={ssrCompare}>
          <App />
        </SsrComparePairContext.Provider>
      </HelmetProvider>
    );
  } else if (ssrStackEl) {
    const ssrStack = JSON.parse(ssrStackEl.textContent || "null");
    hydrateRoot(
      container,
      <HelmetProvider>
        <SsrStackContext.Provider value={ssrStack}>
          <App />
        </SsrStackContext.Provider>
      </HelmetProvider>
    );
  } else if (ssrPostEl) {
    // Server-rendered guide page (see entry-server.tsx's renderGuidePage) —
    // seeds usePostBySlug so client hydration matches the server markup
    // instead of refetching and flashing a loader.
    const ssrPost = JSON.parse(ssrPostEl.textContent || "null");
    hydrateRoot(
      container,
      <HelmetProvider>
        <SsrPostContext.Provider value={ssrPost}>
          <App />
        </SsrPostContext.Provider>
      </HelmetProvider>
    );
  } else {
    createRoot(container).render(
      <HelmetProvider>
        <App />
      </HelmetProvider>
    );
  }
}

// The direct home and global catalogue routes use createRoot rather than
// hydration. Wait for the complete catalogue before mounting them, so
// prerendered content is not replaced prematurely by a loading fallback.
// The known SSR catalogue families keep their rendered HTML visible while
// the same full catalogue is loaded.
// A direct guide or legal page with no catalogue consumer does not request it.
const directCatalog = directRouteNeedsCatalog(location.pathname);
const compareRoute = location.pathname.match(/^\/(fr|en)\/comparatif\/([^/]+)$/);
const compareSnapshot = ssrCompareEl && compareRoute && !catalogRemoteReadsEnabled() && (() => {
  try {return isComparisonSnapshotCompatible(JSON.parse(ssrCompareEl.textContent || "null")?.snapshot, compareRoute[2], compareRoute[1] as "fr" | "en");}
  catch {return false;}
})();
if (((directCatalog || ssrToolEl) && !validToolSnapshot) || (ssrCompareEl && !compareSnapshot) || ssrStackEl) {
  // On failure mount into the existing ErrorBoundary, whose chunk-error
  // recovery reloads once or provides an explicit retry. No partial data.
  void preloadFullSummaries().then(mountApp, mountApp);
} else {
  mountApp();
}
