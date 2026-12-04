#!/usr/bin/env node
/**
 * R5 — keep the MCP and skill sheets fresh (04/12/2026).
 *
 * Two checks, written for a person, in French:
 *   1. Age: a server sheet is due again 90 days after the oldest of verified_on (the facts) and advice.checked_on (the
 *      advice); a skill sheet 90 days after checked_on, or verified_on. Works offline.
 *   2. Pages (--fetch): every source page the sheets cite is read again, reduced to its text, and compared with the
 *      text kept in research/freshness/pages/. A page whose text changed is listed with the lines that appeared and
 *      disappeared: that is where the advice may have to change (example: Google Analytics added writing tools).
 *
 * Nothing on the site changes (Michael, 04/12/2026: « Rien de plus, on est alertés »): the dates shown stay the dates of
 * our last reading, and only a person who has read the pages again moves them.
 *
 *   node scripts/check-agent-freshness.mjs                      age only
 *   node scripts/check-agent-freshness.mjs --fetch              age and pages, nothing written
 *   node scripts/check-agent-freshness.mjs --fetch --update     also keep the new texts (research/freshness/)
 *   --report <file>   the report in Markdown (the monthly workflow posts it as an issue)
 *   --today AAAA-MM-JJ   the day to count from (tests)
 *
 * Exit code 0 whatever is found: the report is the alert. 2 when the sheets cannot be read.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const DUE_AFTER_DAYS = 90;
const ROOT = process.cwd();
const STORE = path.join(ROOT, "research/freshness");
const THIN = 400;
const MAX_CHARS = 80_000;

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const jsonFiles = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => path.join(dir, f)) : [];
const days = (from, to) => Math.floor((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** The sheets and what they cite: one entry per sheet, with the day it was last read again. */
export function loadSheets(root = ROOT) {
  const sheets = [];
  for (const file of jsonFiles(path.join(root, "research/mcp"))) {
    const s = readJson(file);
    const dates = [s.verified_on, s.advice?.checked_on].filter(Boolean).sort();
    sheets.push({ kind: "mcp", slug: s.slug, name: s.name, checked: dates[0], urls: urlsOf(s) });
  }
  for (const file of jsonFiles(path.join(root, "research/skills"))) {
    const s = readJson(file);
    if (!s.advice) continue; // a skill without its full sheet cites only its listing, checked with the catalogue
    sheets.push({ kind: "skill", slug: s.slug, name: s.name, checked: s.checked_on ?? s.verified_on, urls: urlsOf(s) });
  }
  return sheets;
}

function urlsOf(sheet) {
  const urls = [sheet.docs_url, ...(sheet.sources ?? []).map((x) => x.url), ...(sheet.advice?.sources ?? []).map((x) => x.url)];
  return [...new Set(urls.filter((u) => typeof u === "string" && /^https:\/\//.test(u)))];
}

/** Sheets due again, oldest first. */
export function dueSheets(sheets, today) {
  return sheets
    .map((s) => ({ ...s, age: s.checked ? days(s.checked, today) : Infinity }))
    .filter((s) => s.age >= DUE_AFTER_DAYS)
    .sort((a, b) => b.age - a.age);
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", mdash: "—", ndash: "–" };

/** A page reduced to the text a reader sees: no scripts, menus or footers, one block per line. */
export function pageText(html) {
  let s = String(html)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<head[\s\S]*?<\/head>/gi, " ")
    .replace(/<(script|style|noscript|svg|template|iframe|nav|footer)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(p|div|li|ul|ol|h[1-6]|br|tr|td|th|section|article|pre|blockquote|dt|dd|table|main|aside|header)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code) => {
      if (code[0] === "#") { const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
      return ENTITIES[code.toLowerCase()] ?? m;
    });
  const lines = [];
  for (const raw of s.split("\n")) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (line && line !== lines.at(-1)) lines.push(line);
  }
  return lines.join("\n").slice(0, MAX_CHARS);
}

/** The lines that appeared and disappeared between two readings. */
export function lineDiff(before, after) {
  const a = new Set(before.split("\n")), b = new Set(after.split("\n"));
  return { added: [...b].filter((l) => !a.has(l)), removed: [...a].filter((l) => !b.has(l)) };
}

export function pageFile(url) {
  const u = new URL(url);
  const stem = `${u.host}${u.pathname}`.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 100);
  return `${stem}-${crypto.createHash("sha256").update(url).digest("hex").slice(0, 8)}.txt`;
}

async function fetchText(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000), headers: { "user-agent": "ToolTrimFreshness/1.0 (+https://tooltrim.com)", "accept-language": "en,fr;q=0.8" } });
      if (!res.ok) { if (attempt) return { error: `HTTP ${res.status}` }; continue; }
      return { text: pageText(await res.text()) };
    } catch (e) {
      if (attempt) return { error: e.name === "TimeoutError" ? "délai dépassé" : String(e.message || e) };
    }
  }
  return { error: "inconnue" };
}

async function pool(items, size, run) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (next < items.length) { const i = next++; out[i] = await run(items[i]); } }));
  return out;
}

/** Reads every cited page again and sorts them: changed, new, thin (loaded by JavaScript), unreachable. */
export async function checkPages(sheets, { today, update = false, read = fetchText, store = STORE } = {}) {
  const PAGES = path.join(store, "pages"), INDEX = path.join(store, "index.json");
  const usedBy = new Map();
  for (const s of sheets) for (const u of s.urls) usedBy.set(u, [...(usedBy.get(u) ?? []), s.slug]);
  const index = fs.existsSync(INDEX) ? readJson(INDEX) : {};
  const urls = [...usedBy.keys()].sort();
  const results = await pool(urls, 6, async (url) => ({ url, ...(await read(url)) }));
  const found = { changed: [], fresh: [], thin: [], failed: [], same: 0 };
  for (const r of results) {
    const entry = index[r.url] ?? { file: pageFile(r.url) };
    entry.used_by = usedBy.get(r.url);
    if (r.error) { found.failed.push({ url: r.url, error: r.error, used_by: entry.used_by }); index[r.url] = entry; continue; }
    if (r.text.length < THIN) found.thin.push({ url: r.url, used_by: entry.used_by });
    const file = path.join(PAGES, entry.file);
    const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    if (before === null) { found.fresh.push({ url: r.url, used_by: entry.used_by }); entry.first_read = today; }
    else if (before !== r.text) { found.changed.push({ url: r.url, used_by: entry.used_by, ...lineDiff(before, r.text) }); }
    else { found.same++; index[r.url] = entry; continue; }
    entry.changed_on = today;
    if (update) { fs.mkdirSync(PAGES, { recursive: true }); fs.writeFileSync(file, r.text); }
    index[r.url] = entry;
  }
  if (update) {
    for (const url of Object.keys(index)) if (!usedBy.has(url)) { fs.rmSync(path.join(PAGES, index[url].file), { force: true }); delete index[url]; }
    fs.mkdirSync(store, { recursive: true });
    fs.writeFileSync(INDEX, JSON.stringify(Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b))), null, 2) + "\n");
  }
  return found;
}

const short = (line) => (line.length > 160 ? `${line.slice(0, 157)}…` : line).replace(/\|/g, "\\|");
const frDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function report({ today, sheets, due, pages }) {
  const out = [`# Fraîcheur des fiches MCP et skills, ${frDate(today)}`, ""];
  out.push(`${sheets.length} fiches suivies. Une fiche est à revérifier ${DUE_AFTER_DAYS} jours après sa dernière relecture.`, "");
  out.push(`## Fiches à revérifier (${due.length})`, "");
  if (!due.length) out.push("Aucune.", "");
  for (const s of due) out.push(`- **${s.name}** (\`${s.slug}\`) : relue le ${s.checked ? frDate(s.checked) : "?"}, il y a ${s.age} jours.`);
  if (due.length) out.push("");
  if (pages) {
    out.push(`## Pages des éditeurs qui ont changé (${pages.changed.length})`, "");
    if (!pages.changed.length) out.push("Aucune.", "");
    for (const p of pages.changed) {
      out.push(`### ${p.url}`, "", `Citée par : ${p.used_by.join(", ")}.`, "");
      if (p.added.length) out.push("Nouveau sur la page :", ...p.added.slice(0, 8).map((l) => `- ${short(l)}`), ...(p.added.length > 8 ? [`- … et ${p.added.length - 8} autres lignes`] : []), "");
      if (p.removed.length) out.push("Retiré de la page :", ...p.removed.slice(0, 8).map((l) => `- ${short(l)}`), ...(p.removed.length > 8 ? [`- … et ${p.removed.length - 8} autres lignes`] : []), "");
    }
    if (pages.fresh.length) out.push(`## Premières lectures (${pages.fresh.length})`, "", "Pages lues pour la première fois : leur texte sert de point de départ à la prochaine comparaison.", "", ...pages.fresh.map((p) => `- ${p.url}`), "");
    if (pages.thin.length) out.push(`## À lire à la main (${pages.thin.length})`, "", "Le texte de ces pages se charge par JavaScript : la comparaison automatique n'y voit presque rien.", "", ...pages.thin.map((p) => `- ${p.url} (${p.used_by.join(", ")})`), "");
    if (pages.failed.length) out.push(`## Pages inaccessibles (${pages.failed.length})`, "", "Page déplacée, supprimée ou qui refuse les robots : la vérifier dans un navigateur.", "", ...pages.failed.map((p) => `- ${p.url} : ${p.error} (${p.used_by.join(", ")})`), "");
    out.push(`${pages.same} page(s) inchangée(s).`, "");
  }
  out.push("## Quoi faire", "", "1. Pour chaque page changée, lire ce qui est nouveau ou retiré et corriger la fiche si un fait, une situation, un conseil ou un piège ne tient plus.",
    "2. Sur chaque fiche relue, mettre `verified_on` et `advice.checked_on` à la date du jour, même si rien n'a changé.",
    "3. `npm run guard:agent-access`, puis `node scripts/project-agents.mjs`.", "");
  return out.join("\n");
}

async function main(argv) {
  const arg = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  const today = arg("--today") ?? new Date().toISOString().slice(0, 10);
  let sheets;
  try { sheets = loadSheets(); } catch (e) { console.error(`Fiches illisibles : ${e.message}`); return 2; }
  const due = dueSheets(sheets, today);
  const pages = argv.includes("--fetch") ? await checkPages(sheets, { today, update: argv.includes("--update") }) : null;
  const text = report({ today, sheets, due, pages });
  const file = arg("--report");
  if (file) fs.writeFileSync(file, text);
  console.log(text);
  if (process.env.GITHUB_OUTPUT) {
    const alert = due.length + (pages ? pages.changed.length + pages.failed.length : 0);
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `alert=${alert}\nchanged=${pages ? pages.changed.length + pages.fresh.length : 0}\n`);
  }
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await main(process.argv.slice(2));
