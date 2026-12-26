/*
 * The structure check of the agents section (R4, lot 14), shared by the CLI below and by e2e/rubrique.spec.ts:
 * heading hierarchy (no skipped level, a child never bigger than its parent, one style per level, one H1),
 * duplicated titles, horizontal overflow, hidden content, truncated text, French vouvoiement.
 * `inspectStructure` runs inside the page: it is self-contained. Returns { n, issues: string[] }.
 */
export const inspectStructure = () => {
      const issues = [];
      const hs = [...document.querySelectorAll("main h1,main h2,main h3,main h4,main h5")].map((h) => {
        const s = getComputedStyle(h);
        return { visible: h.getBoundingClientRect().width > 1, l: +h.tagName[1], px: parseFloat(s.fontSize), w: +s.fontWeight, ls: s.letterSpacing, t: h.textContent.trim().slice(0, 40) };
      });
      const stack = {};
      let last = null;
      for (const h of hs) {
        if (last && h.l > last.l + 1) issues.push(`saut H${last.l}→H${h.l} « ${h.t} »`);
        stack[h.l] = h;
        const parent = stack[h.l - 1];
        if (parent && (h.px > parent.px || (h.px === parent.px && h.w > parent.w)))
          issues.push(`H${h.l} « ${h.t} » (${h.px}/${h.w}) ≥ H${h.l - 1} « ${parent.t} » (${parent.px}/${parent.w})`);
        last = h;
      }
      const texts = hs.map((h) => h.t);
      const dup = [...new Set(texts.filter((t, i) => texts.indexOf(t) !== i))];
      if (dup.length) issues.push("titres en double : " + dup.join(" | "));
      const styles = {};
      hs.forEach((h) => (styles[h.l] ??= new Set()).add(`${h.px}/${h.w}`));
      for (const l in styles) if (styles[l].size > 1) issues.push(`H${l} : ${styles[l].size} styles (${[...styles[l]].join(", ")})`);
      if (document.querySelectorAll("main h1").length !== 1) issues.push(`H1 : ${document.querySelectorAll("main h1").length}`);
      if (document.documentElement.scrollWidth > innerWidth) issues.push(`débordement horizontal ${document.documentElement.scrollWidth}>${innerWidth}`);
      const neg = hs.filter((h) => parseFloat(h.ls) < 0 && h.px < 17 && h.visible).map((h) => h.t);
      if (neg.length) issues.push("interlettrage négatif sur petits titres : " + neg.join(" | "));
      const hidden = [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).opacity === "0" && e.getBoundingClientRect().height > 20 && e.textContent.trim() && !e.closest("[class*=copyCorner], [data-reveal]")).length;
      if (hidden) issues.push(`${hidden} éléments masqués (opacité 0)`);
      const ell = [...document.querySelectorAll("main *")].filter((e) => e.childElementCount === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === "ellipsis").map((e) => e.textContent.trim().slice(0, 30));
      if (ell.length) issues.push("textes tronqués : " + ell.slice(0, 5).join(" | "));
      const caps = [...document.querySelectorAll("main *")].filter((e) => e.childElementCount === 0 && getComputedStyle(e).textTransform === "uppercase" && parseFloat(getComputedStyle(e).fontSize) > 12 && e.textContent.trim()).map((e) => e.textContent.trim().slice(0, 25));
      if (caps.length) issues.push("capitales au-dessus de 12 px : " + [...new Set(caps)].slice(0, 6).join(" | "));
      const vous = ((document.querySelector("main")?.innerText || "").match(/(^|[^-\p{L}])(vous|votre|vos)\b/giu) || []).length;
      if (vous && location.pathname.startsWith("/fr/")) issues.push(`${vous} vouvoiement(s)`);
      // The hand on everything that can be clicked (the convention), unless disabled.
      const clickable = [...document.querySelectorAll('main a[href], main button, main summary, main [role="button"], main [role="tab"], main [role="menuitem"], main label[for], main select, main input[type="checkbox"], main input[type="radio"]')]
        .filter((e) => !e.disabled && e.getAttribute("aria-disabled") !== "true" && getComputedStyle(e).visibility !== "hidden" && e.getBoundingClientRect().width > 1 && getComputedStyle(e).cursor !== "pointer");
      if (clickable.length) issues.push(`${clickable.length} élément(s) cliquable(s) sans la main : ` + clickable.slice(0, 6).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0].replace(/_[a-z0-9]{5,}$/, "")} « ${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 24)} » (${getComputedStyle(e).cursor})`).join(" | "));
      // A fold's chevron sits at the right edge of its row, never glued to the text (the convention).
      const folds = [...document.querySelectorAll("main summary, main button[aria-expanded]")].filter((e) => e.getBoundingClientRect().width > 1 && e.querySelector("svg") && !e.hasAttribute("aria-haspopup") && e.getAttribute("role") !== "tab");
      const glued = folds.filter((e) => {
        const box = e.getBoundingClientRect(); const marks = [...e.querySelectorAll("svg")];
        const last = marks[marks.length - 1].getBoundingClientRect();
        return box.right - last.right > 4;
      });
      if (glued.length) issues.push(`${glued.length} repli(s) au chevron collé au texte : ` + glued.slice(0, 4).map((e) => `« ${(e.textContent || "").trim().slice(0, 28)} »`).join(" | "));
      // Overlap: no text box may cross a rule (hr, separator, a section's border) or another text box.
      const rules = [...document.querySelectorAll("main hr, main [role=separator]")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 1);
      const sectionRules = [...document.querySelectorAll("main [data-chapter], main [class*=colSource], main [class*=relatedBlock]")].filter((e) => parseFloat(getComputedStyle(e).borderTopWidth) > 0).map((e) => { const r = e.getBoundingClientRect(); return { top: r.top + window.scrollY, left: r.left, right: r.right }; });
      const boxes = [...document.querySelectorAll("main p, main li, main h1, main h2, main h3, main a, main button, main td, main th")].filter((e) => e.children.length === 0 || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r, e }) => r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[class*=copyCorner], [hidden], [aria-hidden=true]") && !(() => { for (let n = e; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).clipPath !== "none") return true; return false; })());
      const crossed = [];
      for (const { e, r } of boxes) {
        const top = r.top + window.scrollY, bottom = r.bottom + window.scrollY;
        for (const line of sectionRules) if (line.top > top + 2 && line.top < bottom - 2 && line.left < r.right && line.right > r.left) crossed.push((e.textContent || "").trim().slice(0, 28));
        for (const line of rules) { const lt = line.top + window.scrollY; if (lt > top + 2 && lt < bottom - 2 && line.left < r.right && line.right > r.left) crossed.push((e.textContent || "").trim().slice(0, 28)); }
      }
      if (crossed.length) issues.push(`${crossed.length} texte(s) croisé(s) par un filet : ` + [...new Set(crossed)].slice(0, 4).map((t) => `« ${t} »`).join(" | "));
      const overlapped = [];
      const leaves = boxes.filter(({ e }) => e.children.length === 0);
      for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
        const a = leaves[i].r, c = leaves[j].r;
        if (leaves[i].e.contains(leaves[j].e) || leaves[j].e.contains(leaves[i].e)) continue;
        const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
        if (w > 4 && h > 4) overlapped.push(`« ${(leaves[i].e.textContent || "").trim().slice(0, 18)} » / « ${(leaves[j].e.textContent || "").trim().slice(0, 18)} »`);
      }
      if (overlapped.length) issues.push(`${overlapped.length} texte(s) qui se chevauchent : ` + overlapped.slice(0, 3).join(" | "));
      // The model's rules on a sheet: four questions in the panel, no empty field shown, no hollow section.
      const panel = document.querySelector("main [class*=asideCard]");
      if (panel) {
        const questions = panel.querySelectorAll("[class*=essQuestion]").length;
        if (questions !== 4) issues.push(`panneau : ${questions} questions au lieu de 4`);
      }
      const emptyFields = [...document.querySelectorAll("main dt")].filter((dt) => { const dd = dt.parentElement?.querySelector("dd") ?? dt.nextElementSibling; return !dd || !(dd.textContent || "").trim(); }).map((dt) => (dt.textContent || "").trim());
      if (emptyFields.length) issues.push("champ(s) vide(s) affiché(s) : " + emptyFields.slice(0, 4).join(" | "));
      const hollow = [...document.querySelectorAll("main [data-chapter]")].filter((c) => c.dataset.chapter !== "head" && c.dataset.tone !== "notes").filter((c) => { const title = c.querySelector("h2"); const rest = (c.innerText || "").replace(title?.innerText || "", "").replace(c.querySelector("[class*=lead]")?.innerText || "", "").trim(); return rest.length < 20; }).map((c) => c.dataset.chapter);
      if (hollow.length) issues.push("section(s) creuse(s) : " + hollow.join(" | "));
      // One template: every server and skill sheet is on the directory layout (there is no other).
      if (/^\/(fr|en)\/(mcp|skills)\/[^/]+$/.test(location.pathname) && !/\/(skills\/(all|start)|mcp\/all)$/.test(location.pathname)) {
        const sheet = document.querySelector("main [data-agent-sheet]");
        if (!sheet || sheet.getAttribute("data-layout") !== "directory") issues.push("fiche hors du gabarit unique (data-layout=directory absent)");
      }
      // The language of the page: no French words on an English page, no English words on a French page (the vendor's English file, code and quoted labels left out).
      {
        const lang = location.pathname.split("/")[1];
        const FR = new Set(["le", "la", "les", "des", "une", "du", "est", "pour", "avec", "dans", "sur", "tu", "ton", "ta", "tes", "ne", "pas", "que", "qui", "aux", "cette", "mais", "sans", "chez"]);
        const EN = new Set(["the", "and", "with", "your", "you", "is", "are", "to", "of", "for", "this", "that", "not", "can", "will", "when", "from", "if", "but"]);
        const clone = document.querySelector("main")?.cloneNode(true);
        if (clone) {
          clone.querySelectorAll("pre, code, [class*=skillMd], [lang=en], [class*=uiLabel], svg, script, style").forEach((e) => e.remove());
          const text = (clone.textContent || "").replace(/«[^»]*»|“[^”]*”|\([^)]*\)/g, " ").toLowerCase();
          const words = text.split(/[^a-zàâçéèêëîïôûùüÿœ']+/u).map((w) => w.replace(/^.*'/, ""));
          const other = lang === "en" ? FR : EN;
          const found = {};
          for (const w of words) if (other.has(w)) found[w] = (found[w] || 0) + 1;
          const total = Object.values(found).reduce((x, y) => x + y, 0);
          if (total >= 4) issues.push(`${lang === "en" ? "français sur la page anglaise" : "anglais sur la page française"} : ` + Object.entries(found).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([w, n]) => `${w}×${n}`).join(" "));
        }
      }
      // Nothing visible leaves the edges of what contains it: a column of cards cut at the right edge is caught even when the page itself does not scroll (an overflow hides it).
      const clipped = [];
      for (const e of document.querySelectorAll("main *")) {
        if (e.closest("svg, [class*=srOnly], [class*=copyCorner], [aria-hidden=true], pre, [data-scroll]")) continue;
        const r = e.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        const cs = getComputedStyle(e);
        if (cs.visibility === "hidden" || cs.position === "fixed" || cs.textOverflow === "ellipsis") continue;
        let hiddenByClip = false;
        for (let n = e; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).clipPath !== "none") hiddenByClip = true;
        if (hiddenByClip) continue;
        let box = e.parentElement;
        while (box && box !== document.body && !/(hidden|clip)/.test(getComputedStyle(box).overflowX)) box = box.parentElement;
        if (!box || box === document.body) box = document.querySelector("main");
        // A scroller between the element and the clipping box lets it overflow on purpose.
        let scroller = false;
        for (let n = e.parentElement; n && n !== box; n = n.parentElement) if (/(auto|scroll)/.test(getComputedStyle(n).overflowX)) scroller = true;
        if (scroller) continue;
        const b = box.getBoundingClientRect();
        if (r.right > b.right + 1.5 || r.left < b.left - 1.5) clipped.push(`${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0].replace(/_[a-z0-9]{5,}$/, "")} (${Math.round(r.left)}–${Math.round(r.right)} dans ${Math.round(b.left)}–${Math.round(b.right)})`);
      }
      if (clipped.length) issues.push(`${clipped.length} élément(s) dépassent le bord de leur conteneur : ` + clipped.slice(0, 4).join(" | "));
      // No promise: a tile or a card that says « Bientôt » is a page that does not exist (only what exists is shown).
      const soon = [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^(Bientôt|Coming soon)$/i.test((e.textContent || "").trim()));
      if (soon.length) issues.push(`${soon.length} élément(s) « Bientôt » affiché(s) : une promesse vide`);
      return { n: hs.length, issues };
    };

export const RUBRIQUE_PATHS = ["/agents", "/skills", "/skills/all", "/mcp/all", "/agents/start", "/agents/connect", "/skills/docx", "/skills/pdf", "/skills/canva-create-flyer", "/skills/pptx", "/skills/xlsx", "/skills/notion-skills", "/skills/webflow-safe-publish", "/skills/figma-use", "/mcp", "/mcp/notion-mcp", "/mcp/stripe-mcp", "/mcp/google-analytics-mcp"];
export const RUBRIQUE_WIDTHS = [390, 900, 1280, 1600, 2000];

// CLI: node scripts/audit-rubrique-structure.mjs [baseUrl]  (default: the running dev server)
if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = await import("playwright");
  const base = process.argv[2] ?? "http://localhost:5335";
  const browser = await chromium.launch();
  let total = 0;
  for (const lang of ["fr", "en"]) for (const p of RUBRIQUE_PATHS) for (const w of RUBRIQUE_WIDTHS) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(`${base}/${lang}${p}`, { waitUntil: "networkidle" });
    await page.waitForSelector("main h1", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    const r = await page.evaluate(inspectStructure);
    console.log(`\n## /${lang}${p} @${w}px (${r.n} titres)`);
    for (const i of r.issues) console.log("- " + i);
    total += r.issues.length;
    await page.close();
  }
  await browser.close();
  console.log(`\n${total} écart(s)`);
  process.exit(total ? 1 : 0);
}
