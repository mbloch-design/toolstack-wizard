import postcss from "postcss";

// Tailwind escapes special characters in a compiled selector with a literal
// backslash (e.g. class "pt-[68px]" -> selector ".pt-\[68px\]"). Extracts
// each class token (unescaped) from one CSS selector — only meaningful for
// "simple" selectors (just one or more chained classes, no combinators/
// pseudo-classes); returns null for anything more complex so callers skip it
// rather than risk a wrong match.
function classesOfSimpleSelector(selector: string): string[] | null {
  if (!/^(\.(?:[^.\s,]|\\.)+)+$/.test(selector)) return null;
  const tokens = selector.match(/\.(?:[^.\s,]|\\.)+/g) || [];
  return tokens.map((t) => t.slice(1).replace(/\\(.)/g, "$1"));
}

export interface IndexedRule { required: string[]; text: string; order: number }

/** Select matching rules in compiled source order, not DOM encounter order.
 * One rule may be reached through several classes; repeated rules at distinct
 * source positions must still remain because the later occurrence can win a
 * cascade tie. */
export function selectUsedClassRules(
  index: Map<string, IndexedRule[]>,
  classGroups: Iterable<Set<string>>,
  skipClass: (cls: string) => boolean = () => false,
): string[] {
  const matched = new Map<number, IndexedRule>();
  for (const group of classGroups) {
    for (const cls of group) {
      if (skipClass(cls)) continue;
      for (const candidate of index.get(cls) ?? []) {
        if (!matched.has(candidate.order) && candidate.required.every(c => group.has(c))) {
          matched.set(candidate.order, candidate);
        }
      }
    }
  }
  return [...matched.values()].sort((a, b) => a.order - b.order).map(rule => rule.text);
}

// Walks the compiled CSS (top-level rules, plus one level inside @media/
// @supports) and indexes every simple class selector under each class it
// requires. A media-scoped match keeps its @media(...) {...} wrapper in
// `text` instead of being flattened to an unconditional rule — learned the
// hard way: an earlier version stripped @media content entirely, which
// fixed one bug (`.td-sidebar-mobile{display:none}` only existing inside
// a desktop-only media query, wrongly applied everywhere) but broke
// another (the mobile override that collapses `.td-body-grid` to a single
// column never arrived, so the *desktop* 2-column grid briefly applied on
// mobile too, squeezing the sidebar to near-zero width — confirmed via a
// CDP layout-shift trace against production: CLS ~0.9, mobile only).
// Keeping the wrapper means the browser evaluates the real media query
// itself, immediately, exactly as it would once the deferred stylesheet
// loads — so both the always-hidden-on-desktop and the mobile-collapse
// rules apply correctly from the very first paint.
export function buildClassRuleIndex(css: string): Map<string, IndexedRule[]> {
  const index = new Map<string, IndexedRule[]>();
  let order = 0;
  function addRule(selectors: string, body: string, wrapBefore: string, wrapAfter: string) {
    // Split only top-level commas: commas inside :is(), :not(), :has(), or
    // quoted attributes must never create unconditional selector fragments.
    for (const selector of postcss.list.comma(selectors)) {
      const required = classesOfSimpleSelector(selector.trim());
      if (!required || required.length === 0) continue;
      const text = `${wrapBefore}${selector.trim()}${body}${wrapAfter}`;
      const candidate = { required, text, order: order++ };
      for (const c of required) {
        const list = index.get(c) ?? [];
        list.push(candidate);
        index.set(c, list);
      }
    }
  }

  let i = 0;
  while (i < css.length) {
    const brace = css.indexOf("{", i);
    if (brace === -1) break;
    const selectorsRaw = css.slice(i, brace).trim();
    let depth = 1;
    let j = brace + 1;
    for (; j < css.length && depth > 0; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}") depth--;
    }
    const body = css.slice(brace, j); // includes braces
    if (/^@(media|supports)\b/.test(selectorsRaw)) {
      const inner = body.slice(1, -1);
      let k = 0;
      while (k < inner.length) {
        const ibrace = inner.indexOf("{", k);
        if (ibrace === -1) break;
        const innerSelectors = inner.slice(k, ibrace).trim();
        let idepth = 1;
        let m = ibrace + 1;
        for (; m < inner.length && idepth > 0; m++) {
          if (inner[m] === "{") idepth++;
          else if (inner[m] === "}") idepth--;
        }
        if (innerSelectors && !innerSelectors.startsWith("@")) {
          addRule(innerSelectors, inner.slice(ibrace, m), `${selectorsRaw}{`, "}");
        }
        k = m;
      }
    } else if (selectorsRaw && !selectorsRaw.startsWith("@")) {
      addRule(selectorsRaw, body, "", "");
    }
    i = j;
  }
  return index;
}

