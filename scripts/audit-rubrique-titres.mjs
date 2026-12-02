import { chromium } from "playwright";

const base = "http://localhost:5335";
const pages = ["/fr/agents", "/fr/skills", "/fr/skills/all", "/fr/skills/start", "/fr/skills/docx", "/fr/mcp", "/fr/mcp/notion-mcp", "/en/agents"];
const widths = [390, 900, 1280];

const browser = await chromium.launch();
for (const p of pages) {
  for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(base + p, { waitUntil: "networkidle" });
    await page.waitForSelector("main h1", { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      const issues = [];
      const hs = [...document.querySelectorAll("main h1,main h2,main h3,main h4,main h5")].map((h) => {
        const s = getComputedStyle(h);
        return { l: +h.tagName[1], px: parseFloat(s.fontSize), w: +s.fontWeight, ls: s.letterSpacing, t: h.textContent.trim().slice(0, 40) };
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
      const neg = hs.filter((h) => parseFloat(h.ls) < 0 && h.px < 24).map((h) => h.t);
      if (neg.length) issues.push("interlettrage négatif sur petits titres : " + neg.join(" | "));
      const hidden = [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).opacity === "0" && e.getBoundingClientRect().height > 20).length;
      if (hidden) issues.push(`${hidden} éléments masqués (opacité 0)`);
      const ell = [...document.querySelectorAll("main *")].filter((e) => e.childElementCount === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === "ellipsis").map((e) => e.textContent.trim().slice(0, 30));
      if (ell.length) issues.push("textes tronqués : " + ell.slice(0, 5).join(" | "));
      const caps = [...document.querySelectorAll("main *")].filter((e) => e.childElementCount === 0 && getComputedStyle(e).textTransform === "uppercase" && e.textContent.trim()).map((e) => e.textContent.trim().slice(0, 25));
      if (caps.length) issues.push("capitales : " + [...new Set(caps)].slice(0, 6).join(" | "));
      const vous = ((document.querySelector("main")?.innerText || "").match(/(^|[^-\p{L}])(vous|votre|vos)\b/giu) || []).length;
      if (vous && location.pathname.startsWith("/fr")) issues.push(`${vous} vouvoiement(s)`);
      return { n: hs.length, issues };
    });
    console.log(`\n## ${p} @${w}px (${r.n} titres)`);
    for (const i of r.issues) console.log("- " + i);
    await page.close();
  }
}
await browser.close();
