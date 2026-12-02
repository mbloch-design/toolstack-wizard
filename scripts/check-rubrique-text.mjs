/*
 * The editorial check of the agents section (R4, lot 14): the texts in research/mcp and research/skills, as the writing
 * rules ask (lot 12): one idea per sentence, 20 words at most (warning above 20, error above 30), no jargon outside the
 * glossary, never the same sentence twice on a sheet, « tu » never « vous », and every trap ends on « La parade ».
 * Errors fail (exit 1); warnings are listed. `--warnings` is not needed: both are always printed.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const WARN_WORDS = 20;
const ERROR_WORDS = 30;
// Words the reader does not use. The glossary (what the page itself explains: MCP, skill, OAuth) is not listed here.
const JARGON = [/\bconnecteurs?\b/i, /\brequêtes?\b/i, /\brépertoires?\b/i, /\bendpoints?\b/i, /\btokens?\b/i, /\bpayloads?\b/i, /\bwebhooks?\b/i, /\bAPI\b/, /\bSDK\b/, /\bsandbox\b/i];
const JARGON_EN = [/\bconnectors?\b/i, /\bendpoints?\b/i, /\btokens?\b/i, /\bpayloads?\b/i, /\bwebhooks?\b/i, /\bAPI\b/, /\bSDK\b/, /\bsandbox\b/i];
const VOUS = /(^|[^-\p{L}])(vous|votre|vos|veuillez)(?![\p{L}-])/iu;
const SKIP_KEYS = new Set(["source", "sources", "install", "docs_url", "name", "slug", "icon", "scene", "tools", "clients", "agents", "server", "host_tool", "capabilities"]);

const words = (sentence) => sentence.trim().split(/\s+/).filter(Boolean).length;
const sentences = (text) => text.split(/(?<=[.!?…])\s+(?=[«“"A-ZÀ-ÖØ-Þ0-9])/u).map((s) => s.trim()).filter(Boolean);

/** Every { fr, en } pair in a sheet, with its path. */
function pairs(node, path = [], out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((item, i) => pairs(item, [...path, i], out)); return out; }
  if (typeof node.fr === "string" && typeof node.en === "string") out.push({ path: path.join("."), fr: node.fr, en: node.en });
  for (const [key, value] of Object.entries(node)) if (!SKIP_KEYS.has(key)) pairs(value, [...path, key], out);
  return out;
}

const errors = [];
const warnings = [];
for (const dir of ["mcp", "skills"]) {
  for (const file of readdirSync(join("research", dir)).filter((f) => f.endsWith(".json")).sort()) {
    const sheet = JSON.parse(readFileSync(join("research", dir, file), "utf8"));
    const where = (path) => `${dir}/${file} › ${path}`;
    const seen = new Map();
    // A tip or a trap is written as { title, fr, en, workaround }: its own fr/en are the text.
    for (const { path, fr, en } of pairs(sheet)) {
      for (const [lang, text] of [["fr", fr], ["en", en]]) {
        for (const sentence of sentences(text)) {
          const n = words(sentence);
          if (n > ERROR_WORDS) errors.push(`${where(path)} (${lang}): ${n} mots — « ${sentence.slice(0, 70)}… »`);
          else if (n > WARN_WORDS) warnings.push(`${where(path)} (${lang}): ${n} mots — « ${sentence.slice(0, 70)}… »`);
          const key = `${lang}:${sentence.toLowerCase()}`;
          if (n > 3) { if (seen.has(key) && seen.get(key) !== path) errors.push(`${where(path)} (${lang}): phrase déjà dite en ${seen.get(key)} — « ${sentence.slice(0, 60)} »`); seen.set(key, path); }
        }
        const bad = (lang === "fr" ? JARGON : JARGON_EN).filter((re) => re.test(text)).map((re) => text.match(re)[0]);
        if (bad.length) errors.push(`${where(path)} (${lang}): jargon « ${[...new Set(bad)].join(", ")} »`);
        if (lang === "fr" && VOUS.test(text)) errors.push(`${where(path)} (fr): vouvoiement`);
      }
    }
    for (const [i, trap] of (sheet.advice?.pitfalls ?? []).entries()) {
      if (!trap.workaround?.fr || !trap.workaround?.en) errors.push(`${where(`advice.pitfalls.${i}`)}: piège sans « La parade »`);
    }
  }
}

console.log(`Contrôle éditorial de la rubrique : ${errors.length} erreur(s), ${warnings.length} avertissement(s).`);
for (const w of warnings) console.log(`  avertissement  ${w}`);
for (const e of errors) console.log(`  erreur         ${e}`);
process.exit(errors.length ? 1 : 0);
