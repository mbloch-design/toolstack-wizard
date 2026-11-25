#!/usr/bin/env node
/**
 * R4 (25/11/2026): a cheap editorial check of the skills' advice, run by a script, not read by a model.
 * Without argument: every research/skills/*.json that has an `advice`. With a JSON file { slug: advice }: a draft.
 * Checks lengths, sentence counts, no digit (price, quota, duration), no « testé », vouvoiement, no quotes in a request.
 */
import fs from "node:fs";
import path from "node:path";

const arg = process.argv[2];
const drafts = arg ? JSON.parse(fs.readFileSync(arg, "utf8"))
  : Object.fromEntries(fs.readdirSync("research/skills").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join("research/skills", f), "utf8"))).filter((s) => s.advice).map((s) => [s.slug, s.advice]));

const sentences = (text) => (text.match(/[.!?…](\s|$)/g) ?? []).length || 1;
const words = (text) => text.trim().split(/\s+/).length;
const errors = [];
for (const [slug, a] of Object.entries(drafts)) {
  const bad = (msg) => errors.push(`${slug} : ${msg}`);
  const texts = [["verdict", a.verdict], ...a.situations.flatMap((x, i) => [[`situations[${i}].title`, x.title], [`situations[${i}].gain`, x.gain], [`situations[${i}].ask`, x.ask]]),
    ...a.tips.flatMap((x, i) => [[`tips[${i}].title`, x.title], [`tips[${i}]`, x]])];
  for (const [label, pair] of texts) for (const lang of ["fr", "en"]) {
    const text = pair?.[lang] ?? "";
    if (!text) { bad(`${label}.${lang} vide`); continue; }
    if (/\d/.test(text)) bad(`${label}.${lang} contient un chiffre (prix, quota, durée ?) : « ${text.slice(0, 50)} »`);
    if (/\b(test[ée]e?s?|tested|j'ai essay|i tried)\b/i.test(text)) bad(`${label}.${lang} dit « testé »`);
    if (/[$€£]|\b(euros?|dollars?)\b/i.test(text)) bad(`${label}.${lang} cite un prix`);
    if (lang === "fr" && /\b(tu|ton|ta|tes|toi)\b/i.test(text)) bad(`${label}.${lang} tutoie`);
    if (label.endsWith(".ask") && /[«»“”"]/.test(text)) bad(`${label}.${lang} a des guillemets`);
  }
  for (const lang of ["fr", "en"]) {
    if (a.verdict[lang].length > 330 || sentences(a.verdict[lang]) > 2) bad(`verdict.${lang} : 2 phrases et 330 signes au plus (${a.verdict[lang].length})`);
    a.situations.forEach((x, i) => {
      if (x.title[lang].length > 40) bad(`situations[${i}].title.${lang} : 40 signes au plus (${x.title[lang].length})`);
      if (words(x.gain[lang]) > 8) bad(`situations[${i}].gain.${lang} : 8 mots au plus`);
      if (x.ask[lang].length > 160) bad(`situations[${i}].ask.${lang} : 160 signes au plus`);
    });
    a.tips.forEach((x, i) => {
      if (words(x.title[lang]) > 6) bad(`tips[${i}].title.${lang} : 6 mots au plus`);
      if (sentences(x[lang]) > 2 || x[lang].length > 260) bad(`tips[${i}].${lang} : 2 phrases et 260 signes au plus (${x[lang].length})`);
    });
  }
}
for (const e of errors) console.error(e);
console.log(`${Object.keys(drafts).length} avis contrôlé(s), ${errors.length} alerte(s).`);
process.exit(errors.length ? 1 : 0);
