#!/usr/bin/env node
/**
 * Typography pass over every Storybook story, against the validated rule:
 *   sizes 64 · 42 · 21 · 17 · 16 · 14, and 12 only in capitals; actions in Inter Tight also take 15 (small
 *   actions) and 12 (tab labels, counts);
 *   weights: the role weights of tokens.css (--tt-w-*, one step finer in dark mode);
 *   families Uncut Sans, Inter, and Inter Tight for actions only (and the system's mono for code, 27/11/2026) (buttons, action links, segmented controls,
 *   the shell's navigation; arbitration of 11/11/2026, option 2);
 *   tracking: capitals +0.08 em, Uncut Sans −0.010 to −0.034 em, Inter −0.011 em at 16 and −0.004 em at 14,
 *   Inter Tight 0; no grey text.
 *
 *   npm run build-storybook && node scripts/audit-typo-ds.mjs
 */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const index = JSON.parse(readFileSync(join(root, "storybook-static/index.json"), "utf8"));
const stories = Object.values(index.entries).filter((entry) => entry.type === "story");
const PORT = Number(process.env.STORYBOOK_STATIC_PORT) || 6007;
const server = spawn("node", [join(root, "visual/serve.mjs")], { env: { ...process.env, STORYBOOK_STATIC_PORT: String(PORT) } });
await new Promise((resolve) => setTimeout(resolve, 600));
// Never audit someone else's server (19/11/2026: an old Storybook held 6007, every page came back empty and the audit
// said « 0 écarts »). The served index must be this build's, story for story; otherwise stop and say so.
const served = await fetch(`http://127.0.0.1:${PORT}/index.json`).then((res) => res.json()).catch(() => null);
const servedStories = served ? Object.values(served.entries ?? {}).filter((entry) => entry.type === "story").length : -1;
if (servedStories !== stories.length) {
  console.error(`Le port ${PORT} ne sert pas ce storybook-static (${servedStories} stories servies, ${stories.length} attendues). Libérez le port ou lancez avec STORYBOOK_STATIC_PORT=<port libre>.`);
  server.kill();
  process.exit(2);
}

const audit = () => {
  const dark = document.documentElement.classList.contains("dark");
  const weights = dark ? [260, 280, 340, 360, 370, 400, 410, 430, 440, 450] : [280, 300, 370, 390, 400, 420, 430, 440, 460, 470, 480];
  const out = [];
  const walker = document.createTreeWalker(document.querySelector("#storybook-root"), NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement; const text = walker.currentNode.textContent.trim();
    if (!el || !text || seen.has(el)) continue; seen.add(el);
    const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    if (r.width <= 1 || r.height <= 1 || s.visibility === "hidden" || el.closest("[aria-hidden='true'] svg")) continue;
    const size = Math.round(parseFloat(s.fontSize) * 10) / 10, weight = Number(s.fontWeight), family = s.fontFamily.split(",")[0].replace(/"/g, "").trim();
    const caps = s.textTransform === "uppercase", em = +((parseFloat(s.letterSpacing) || 0) / parseFloat(s.fontSize)).toFixed(3);
    const issues = [];
    if (![64, 42, 21, 17, 16, 14].includes(Math.round(size)) && !(Math.round(size) === 12 && caps)
      && !(family === "Inter Tight" && [15, 12].includes(Math.round(size)))) issues.push(`taille ${size}`);
    if (!weights.includes(weight)) issues.push(`graisse ${weight}`);
    // 27/11/2026 (R4, fiche skill): the system's mono (--tt-mono) is allowed for code and commands only, and only in 14.
    const mono = !!el.closest("code, pre, [data-mono]") && /monospace/i.test(s.fontFamily);
    if (!mono && !["Uncut Sans", "Inter", "Inter Tight"].includes(family)) issues.push(`famille ${family}`);
    if (caps) { if (Math.abs(em - 0.08) > 0.005) issues.push(`capitales ${em}em`); }
    else if (family === "Uncut Sans") { if (em > -0.01 || em < -0.034) issues.push(`Uncut ${em}em`); }
    else if (family === "Inter Tight") { if (Math.abs(em) > 0.002) issues.push(`Inter Tight ${em}em`); }
    else if (!mono) { const want = Math.round(size) >= 16 ? -0.011 : -0.004; if (Math.abs(em - want) > 0.002) issues.push(`Inter ${em}em`); }
    const [cr, cg, cb] = (s.color.match(/[\d.]+/g) || []).map(Number);
    if (Math.abs(cr - cg) < 6 && Math.abs(cg - cb) < 6 && cr > 70 && cr < 200) issues.push(`gris ${s.color}`);
    if (issues.length) out.push({ el: `${el.tagName.toLowerCase()}.${(typeof el.className === "string" ? el.className : "").split(/\s+/)[0].replace(/_[a-z0-9]{5}_\d+$/, "").replace(/^_/, "")}`, text: text.slice(0, 30), issues });
  }
  return out;
};

const browser = await chromium.launch();
const found = new Map();
for (const story of stories) for (const [width, theme] of [[390, "light"], [1280, "light"], [1280, "dark"]]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  await page.goto(`http://127.0.0.1:${PORT}/iframe.html?id=${story.id}&viewMode=story&globals=lang:fr;theme:${theme}`);
  await page.locator("#storybook-root > *").first().waitFor({ timeout: 10000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  // Self-check: TYPO_PROBE=1 slips a wrong text into the first story; the audit must report it.
  if (process.env.TYPO_PROBE && story === stories[0]) await page.evaluate(() => { const p = document.createElement("p"); p.textContent = "sonde"; p.style.cssText = "font: 15px Arial; color: #888"; document.querySelector("#storybook-root").append(p); });
  for (const f of await page.evaluate(audit)) for (const issue of f.issues) {
    const key = `${story.title} | ${f.el} | ${issue.replace(/rgb.*/, "")}`;
    if (!found.has(key)) found.set(key, { ...f, issue, where: new Set() });
    found.get(key).where.add(`${width}${theme === "dark" ? "d" : ""}`);
  }
  await page.close();
}
await browser.close(); server.kill();
const list = [...found.entries()].sort(([a], [b]) => a.localeCompare(b));
for (const [key, f] of list) console.log(`${key.padEnd(70)} « ${f.text} »  [${[...f.where].join(" ")}]`);
console.log(`\n${list.length} écarts distincts sur ${stories.length} stories.`);
process.exit(list.length ? 1 : 0);
