#!/usr/bin/env node
/**
 * R4 (25/11/2026): a cheap editorial check of the skills' advice, run by a script, not read by a model.
 * Without argument: every research/skills/*.json that has an `advice`. With a JSON file { slug: advice }: a draft.
 * Checks lengths, sentence counts, no digit (price, quota, duration), no « testé », tutoiement only (« vous », « votre », « vos » are errors), no quotes in a request.
 */
import fs from "node:fs";
import path from "node:path";

const arg = process.argv[2];
const drafts = arg ? JSON.parse(fs.readFileSync(arg, "utf8"))
  : Object.fromEntries(fs.readdirSync("research/skills").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join("research/skills", f), "utf8"))).filter((s) => s.advice).map((s) => [s.slug, s.advice]));

const sentences = (text) => (text.match(/[.!?…](\s|$)/g) ?? []).length || 1;
const words = (text) => text.trim().split(/\s+/).length;
const errors = [];
const openings = new Map();
for (const [slug, a] of Object.entries(drafts)) {
  const open = a.verdict.fr.split(/\s+/).slice(0, 2).join(" ").toLowerCase();
  if (openings.has(open)) errors.push(`${slug} : verdict ouvert comme ${openings.get(open)} (« ${open} »)`); else openings.set(open, slug);
  const bad = (msg) => errors.push(`${slug} : ${msg}`);
  const texts = [["verdict", a.verdict], ["what", a.what], ["tagline", a.tagline], ["without", a.without], ["with", a.with], ...a.facts.map((x, i) => [`facts[${i}]`, x]), ["intro", a.intro], ["verify", a.verify], ["for", a.for], ["not_for", a.not_for],
    ...a.contains.map((x, i) => [`contains[${i}]`, x]), ...a.limits.map((x, i) => [`limits[${i}]`, x]),
    ...a.pitfalls.flatMap((x, i) => [[`pitfalls[${i}].title`, x.title], [`pitfalls[${i}]`, x], [`pitfalls[${i}].workaround`, x.workaround]]), ...a.situations.flatMap((x, i) => [[`situations[${i}].title`, x.title], [`situations[${i}].gain`, x.gain], [`situations[${i}].ask`, x.ask]]),
    ...a.tips.flatMap((x, i) => [[`tips[${i}].title`, x.title], [`tips[${i}]`, x]])];
  for (const [label, pair] of texts) for (const lang of ["fr", "en"]) {
    const text = pair?.[lang] ?? "";
    if (!text) { bad(`${label}.${lang} vide`); continue; }
    if (/\d/.test(text)) bad(`${label}.${lang} contient un chiffre (prix, quota, durée ?) : « ${text.slice(0, 50)} »`);
    if (/\b(test[ée]e?s?|tested|j'ai essay|i tried)\b/i.test(text)) bad(`${label}.${lang} dit « testé »`);
    if (/[$€£]|\b(euros?|dollars?)\b/i.test(text)) bad(`${label}.${lang} cite un prix`);
    if (lang === "fr" && /(?<![-\w])(vous|votre|vos)(?![-\w])/i.test(text)) bad(`${label}.${lang} vouvoie (« tu », « ton », « tes » attendus)`);
    if (label.endsWith(".ask") && /[«»“”"]/.test(text)) bad(`${label}.${lang} a des guillemets`);
  }
  for (const lang of ["fr", "en"]) {
    if (a.verdict[lang].length > 300 || sentences(a.verdict[lang]) > 2) bad(`verdict.${lang} : 2 phrases et 330 signes au plus (${a.verdict[lang].length})`);
    a.situations.forEach((x, i) => {
      if (x.title[lang].length > 40) bad(`situations[${i}].title.${lang} : 40 signes au plus (${x.title[lang].length})`);
      if (words(x.gain[lang]) > 8) bad(`situations[${i}].gain.${lang} : 8 mots au plus`);
      if (x.ask[lang].length > 160) bad(`situations[${i}].ask.${lang} : 160 signes au plus`);
    });
    if (a.intro[lang].length > 300 || sentences(a.intro[lang]) > 3) bad(`intro.${lang} : 3 phrases et 300 signes au plus`);
    if (/marqu[ée]e|la demande le justifie|déclench|trigger|contexte/i.test(a.what[lang] + a.verdict[lang] + a.intro[lang])) bad(`en-tête ${lang} : jargon (marquée, déclencher, contexte, « la demande le justifie »)`);
    if (a.tagline[lang].length > 80 || sentences(a.tagline[lang]) > 1) bad(`tagline.${lang} : une phrase, 80 signes au plus`);
    for (const key of ["without", "with"]) if (a[key][lang].length > 200) bad(`${key}.${lang} : 200 signes au plus`);
    a.facts.forEach((x, i) => { if (x[lang].length > 45) bad(`facts[${i}].${lang} : 45 signes au plus`); });
    if (a.what[lang].length > 240 || sentences(a.what[lang]) > 2) bad(`what.${lang} : 2 phrases et 240 signes au plus`);
    if (/passez votre tour|skip it\b/i.test(a.verdict[lang]) || /^(utile si|useful if)/i.test(a.verdict[lang])) bad(`verdict.${lang} : tournure interdite (moule « Utile si / passez votre tour »)`);
    a.contains.forEach((x, i) => { if (x[lang].length > 150) bad(`contains[${i}].${lang} : 150 signes au plus`); });
    a.limits.forEach((x, i) => { if (x[lang].length > 150) bad(`limits[${i}].${lang} : 150 signes au plus`); });
    a.pitfalls.forEach((x, i) => {
      if (words(x.title[lang]) > 6) bad(`pitfalls[${i}].title.${lang} : 6 mots au plus`);
      if (sentences(x[lang]) > 2 || x[lang].length > 260) bad(`pitfalls[${i}].${lang} : 2 phrases et 260 signes au plus`);
      if (x.workaround[lang].length > 200) bad(`pitfalls[${i}].workaround.${lang} : 200 signes au plus`);
    });
    a.tips.forEach((x, i) => {
      if (words(x.title[lang]) > 6) bad(`tips[${i}].title.${lang} : 6 mots au plus`);
      if (sentences(x[lang]) > 2 || x[lang].length > 260) bad(`tips[${i}].${lang} : 2 phrases et 260 signes au plus (${x[lang].length})`);
    });
  }
}
// Tutoiement everywhere the sheets speak French (skills and MCP servers), not only in the advice block.
const frStrings = (node, trail, out = []) => {
  if (Array.isArray(node)) node.forEach((x, i) => frStrings(x, `${trail}[${i}]`, out));
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) { if (k === "fr" && typeof v === "string") out.push([trail, v]); else frStrings(v, `${trail}.${k}`, out); }
  return out;
};
if (!arg) for (const dir of ["research/skills", "research/mcp"]) for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  for (const [trail, text] of frStrings(JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")), file)) if (/(?<![-\w])(vous|votre|vos)(?![-\w])/i.test(text)) errors.push(`${trail} : vouvoiement (« tu », « ton », « tes » attendus)`);
}
// The promise of /skills (26/11/2026): « Les skills recommandés sont analysés ». Every skill shown by default (listed: nothing to install, and analysed) carries an analysis, so its level.
if (!arg) {
  const index = JSON.parse(fs.readFileSync("src/data/agents/skills_index.json", "utf8"));
  // A third-party audit that warns or fails (skills.sh) forbids « Sûr » (seo-audit, the Canva flyer, the Webflow and Figma skills).
  const sheets = Object.fromEntries(fs.readdirSync("research/skills").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join("research/skills", f), "utf8"))).map((s) => [s.slug, s]));
  for (const skill of index) if (skill.safety === "safe" && (sheets[skill.slug]?.metrics?.audits ?? []).some((audit) => audit.result !== "pass")) errors.push(`${skill.slug} : niveau « Sûr » alors qu'un audit tiers alerte`);
  for (const skill of index) if (skill.listed && !skill.safety) errors.push(`${skill.slug} : affiché par défaut (listed) sans analyse par script`);
}
// The same for the agents section's own tables: guides, kits, the cards' sentences and the AI stacks (26/11/2026).
if (!arg) for (const file of ["skill-guides", "skill-kits", "card-lines", "ai-stacks"]) {
  for (const [trail, text] of frStrings(JSON.parse(fs.readFileSync(`research/agents/${file}.json`, "utf8")), file)) if (/(?<![-\w])(vous|votre|vos)(?![-\w])/i.test(text)) errors.push(`${trail} : vouvoiement (« tu », « ton », « tes » attendus)`);
}
for (const e of errors) console.error(e);
console.log(`${Object.keys(drafts).length} avis contrôlé(s), ${errors.length} alerte(s).`);
process.exit(errors.length ? 1 : 0);
