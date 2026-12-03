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
const JARGON = [/\bDashboard\b/, /\brequêtes?\b/i, /\brépertoires?\b/i, /\bendpoints?\b/i, /\btokens?\b/i, /\bpayloads?\b/i, /\bwebhooks?\b/i, /\bAPI\b/, /\bSDK\b/, /\bsandbox\b/i];
const JARGON_EN = [/\bendpoints?\b/i, /\btokens?\b/i, /\bpayloads?\b/i, /\bwebhooks?\b/i, /\bAPI\b/, /\bSDK\b/, /\bsandbox\b/i];
const VOUS = /(^|[.!?…]\s+)Faites(?![\p{L}-])|(^|[^-\p{L}])(vous|votre|vos|veuillez|dites|prenez|mettez|choisissez|vérifiez|cliquez|ouvrez|lancez|copiez|collez|demandez|donnez|utilisez|créez|ajoutez|activez|relisez|connectez|regardez|passez|laissez|gardez)(?![\p{L}-])/iu;
// « Connecteur » is the word the reader sees in Claude and ChatGPT: allowed, but explained on each sheet (« le connecteur, c'est le lien entre ton assistant et Notion »).
const CONNECTOR = { fr: /\bconnecteurs?\b/i, en: /\bconnectors?\b/i };
const EXPLAINED = { fr: /connecteur[^.]{0,30}c['’]est (?:le )?lien/i, en: /connector[^.]{0,30}is the link/i };
// The folded technical details: the banned words are tolerated there, not in the text everyone reads.
const TECHNICAL = /^(troubleshoot|plan_words|setup|plan_note|tech_notes)\b/;
// Interface labels that Claude shows in French: the English alone is an error, the English in parentheses after the French is fine.
const ENGLISH_LABELS = /(Customize > Skills|Settings > Capabilities|Create and edit files)/;
// Labels not confirmed in French (see the Slack batch): never quoted.
const UNCONFIRMED = /(Approbation requise|Toujours autoriser|Always allow|Approval required)/;
// The language test: no French on an English page, no English on a French page (labels in parentheses, quotes and backticks are left out).
const FR_WORDS = new Set(["le", "la", "les", "des", "une", "du", "est", "pour", "avec", "dans", "sur", "tu", "ton", "ta", "tes", "il", "elle", "ne", "pas", "que", "qui", "au", "aux", "ce", "cette", "mais", "ou", "où", "par", "sans", "chez", "vos", "votre"]);
const EN_WORDS = new Set(["the", "and", "with", "your", "you", "is", "are", "to", "of", "for", "in", "this", "that", "not", "can", "will", "when", "from", "if", "but", "by"]);
const stripLabels = (text) => text.replace(/`[^`]*`/g, " ").replace(/\([^)]*\)/g, " ").replace(/«[^»]*»/g, " ").replace(/“[^”]*”/g, " ").replace(/"[^"]*"/g, " ");
const hits = (text, words) => [...new Set(stripLabels(text).toLowerCase().split(/[^a-zàâçéèêëîïôûùüÿœ']+/u).map((w) => w.replace(/^.*'/, "")).filter((w) => words.has(w)))];
const SENTENCE_END = /(?<=[.!?…])\s+(?=[«“"A-ZÀ-ÖØ-Þ0-9])/u;
// Messages to the assistant, not editorial text: a request to copy is as long as the request is (the length check skips them).
const PROMPT = /(^|\.)(advice\.situations\.\d+\.ask|examples\.\d+|first_requests\.|install_guide\..*prompt|advice\.situations\.\d+\.prompt)/;
// Sentences kept over 20 words, validated by the editor (dated, with the reason).
const KEPT = new Set([
  "mcp/calendly-mcp.json#advice.intro", "mcp/calendly-mcp.json#advice.pitfalls.2",
  "mcp/hubspot-mcp.json#not_for", "mcp/hubspot-mcp.json#advice.intro", "mcp/hubspot-mcp.json#advice.pitfalls.3",
  "mcp/stripe-mcp.json#control.2", "mcp/stripe-mcp.json#advice.tips.3",
  "mcp/canva-mcp.json#meta_description", "mcp/canva-mcp.json#advice.tips.4", "mcp/notion-mcp.json#summary",
  "skills/notion-knowledge-capture.json#advice.what", "skills/notion-knowledge-capture.json#advice.tips.1", "skills/notion-skills.json#advice.verdict", "skills/notion-skills.json#advice.what",
  "skills/pptx.json#advice.what", "skills/pptx.json#advice.tips.0",
  "skills/seo-audit.json#advice.verify", "skills/theme-factory.json#advice.what",
  "skills/docx.json#summary_points.0", "skills/xlsx.json#advice.verify", "skills/xlsx.json#advice.tips.1",
]); // validated by the editor on 02/12/2026: clear as written, cutting them would only lose the sense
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
    // A skill « pour développeurs » (it has install rows and is not meant for everyone) or an MCP server installed on the computer speaks their language: API, webhook, token are allowed.
    const developerSkill = (dir === "skills" && sheet.audience !== "everyone" && (sheet.install ?? []).length > 0) || (dir === "mcp" && sheet.transport === "local"); // the sheet shows « Pour développeurs » or « Installation technique »
    const all = pairs(sheet);
    for (const lang of ["fr", "en"]) {
      const mentions = all.filter((p) => CONNECTOR[lang].test(p[lang]));
      if (mentions.length && !all.some((p) => EXPLAINED[lang].test(p[lang]))) errors.push(`${where(mentions[0].path)} (${lang}): « ${lang === "fr" ? "connecteur" : "connector"} » jamais expliqué sur la fiche (« le connecteur, c'est le lien entre ton assistant et X »)`);
    }
    for (const { path, fr, en } of all) {
      for (const [lang, text] of [["fr", fr], ["en", en]]) {
        for (const sentence of sentences(text)) {
          const n = words(sentence);
          const waived = PROMPT.test(path) || KEPT.has(`${dir}/${file}#${path}`);
          if (waived && n <= ERROR_WORDS + 5) { /* kept or a request to copy */ } else if (n > ERROR_WORDS) errors.push(`${where(path)} (${lang}): ${n} mots — « ${sentence.slice(0, 70)}… »`);
          else if (n > WARN_WORDS) warnings.push(`${where(path)} (${lang}): ${n} mots — « ${sentence.slice(0, 70)}… »`);
          const key = `${lang}:${sentence.toLowerCase()}`;
          if (n > 3) { if (seen.has(key) && seen.get(key) !== path) errors.push(`${where(path)} (${lang}): phrase déjà dite en ${seen.get(key)} — « ${sentence.slice(0, 60)} »`); seen.set(key, path); }
        }
        const bad = TECHNICAL.test(path) || developerSkill ? [] : (lang === "fr" ? JARGON : JARGON_EN).filter((re) => re.test(text)).map((re) => text.match(re)[0]);
        if (bad.length) errors.push(`${where(path)} (${lang}): jargon « ${[...new Set(bad)].join(", ")} »`);
        if (lang === "fr" && VOUS.test(text)) errors.push(`${where(path)} (fr): vouvoiement`);
      }
    }
    // The model's rules (R4, 02/12/2026): 3 tips at most, a verdict of 3 sentences at most, a fold of 4 problems at most in « problem ? solution » form.
    const advice = sheet.advice ?? {};
    if ((advice.tips ?? []).length > 3) errors.push(`${where("advice.tips")}: ${(advice.tips ?? []).length} astuces, 3 au maximum`);
    if (advice.verdict && advice.verdict.fr.split(SENTENCE_END).length > 3) errors.push(`${where("advice.verdict")}: ${advice.verdict.fr.split(SENTENCE_END).length} phrases, 3 au maximum`);
    const foldItems = (advice.pitfalls ?? []).length + (dir === "mcp" && sheet.permissions ? (sheet.troubleshoot ?? []).length : 0);
    if (foldItems > 4) errors.push(`${where("troubleshoot")}: ${foldItems} éléments dans « Si ça ne marche pas », 4 au maximum`);
    if (dir === "mcp" && sheet.permissions) for (const [i, line] of (sheet.troubleshoot ?? []).entries()) if (!line.fr.includes("?")) errors.push(`${where(`troubleshoot.${i}`)}: pas au format « problème ? solution » (une note technique va dans tech_notes)`);
    for (const { path, fr, en } of all) {
      const frInEn = hits(en, FR_WORDS), enInFr = hits(fr, EN_WORDS);
      if (frInEn.length >= 2) errors.push(`${where(path)} (en): du français sur la page anglaise (« ${frInEn.slice(0, 4).join(", ")} »)`);
      if (enInFr.length >= 2) errors.push(`${where(path)} (fr): de l'anglais sur la page française (« ${enInFr.slice(0, 4).join(", ")} »)`);
      if (UNCONFIRMED.test(fr) || UNCONFIRMED.test(en)) errors.push(`${where(path)}: libellé d'interface non confirmé en français, ne pas le citer`);
      const bare = fr.replace(/`[^`]*`/g, "").replace(/\([^)]*\)/g, "");
      if (ENGLISH_LABELS.test(bare)) errors.push(`${where(path)} (fr): libellé d'interface en anglais seul, mettre le français confirmé puis l'anglais entre parenthèses`);
    }
    // Our analysis against the third-party audits: a warning about web addresses or the internet while we found no network call.
    for (const audit of sheet.metrics?.audits ?? []) {
      if (audit.result !== "pass" && /adresses|URL|pages web|internet/i.test(audit.reason?.fr ?? "") && (sheet.analysis?.network ?? []).length === 0) errors.push(`${where("analysis.network")}: l'audit ${audit.name} signale « ${audit.reason.fr.slice(0, 50)}… » mais notre analyse ne trouve aucun appel internet`);
    }
    // One voice for the points of « Ce que ça change pour toi »: « Il … » / « It … » (never the infinitive).
    if (dir === "skills" && sheet.layout === "directory") for (const [i, point] of (sheet.summary_points ?? []).entries()) {
      if (!/^Il /.test(point.fr) || !/^It /.test(point.en)) errors.push(`${where(`summary_points.${i}`)}: une seule voix, « Il … » (pas d'infinitif)`);
    }
    // A section never hollow: a skill in the directory layout has the points of « Ce que ça change pour toi ».
    if (dir === "skills" && sheet.layout === "directory" && !sheet.summary_points?.length) errors.push(`${where("summary_points")}: section « Ce que ça change pour toi » sans aucun point`);
    for (const [i, trap] of (sheet.advice?.pitfalls ?? []).entries()) {
      if (!trap.workaround?.fr || !trap.workaround?.en) errors.push(`${where(`advice.pitfalls.${i}`)}: piège sans « La parade »`);
    }
  }
}

console.log(`Contrôle éditorial de la rubrique : ${errors.length} erreur(s), ${warnings.length} avertissement(s).`);
for (const w of warnings) console.log(`  avertissement  ${w}`);
for (const e of errors) console.log(`  erreur         ${e}`);
process.exit(errors.length ? 1 : 0);
