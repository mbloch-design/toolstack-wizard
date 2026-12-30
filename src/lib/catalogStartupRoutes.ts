/** Direct public routes with an inherently complete-catalogue first render.
 * Preload before createRoot replaces their prerendered HTML, avoiding a new
 * route-chunk→catalogue waterfall. This is not a data selector: a route not
 * listed here can still suspend and read the complete catalogue on demand.
 * Comparisons have an independent, validated snapshot/fallback decision. */
export function directRouteNeedsCatalog(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/" || /^\/(?:fr|en)$/.test(path)) return true;
  const match=path.match(/^\/(?:fr|en)\/(.+)$/);
  if (!match) return false;
  const route=match[1];
  if (/^(?:tool|category|explorer|agents|mcp|skills|plugins|libraries)(?:\/|$)/.test(route)) return true;
  if (/^(?:tools|search|ma-stack|my-stack|panier|cart|comparatifs|about|methodology)$/.test(route)) return true;
  if (/^stacks\/[^/]+$/.test(route)) return true;
  return /^guide\/(?:meilleurs-outils-(?:developpeur|designer|consultant|createur-contenu|ops-manager)-freelance|best-tools-freelance-(?:developer|designer|consultant|content-creator|ops-manager))$/.test(route);
}
