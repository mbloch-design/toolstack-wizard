#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { catalogueFileBudget } from "./catalog/file-count-budget.mjs";

const root = path.resolve("dist");
const MiB = 1024 * 1024;

// These ceilings capture the current architecture without pretending it is
// lightweight. They stop silent regressions while the larger prerender/data
// redesign is handled separately.
const budgets = {
  // 12_800 left 4 files of headroom; guide pages gained cover/tools/related
  // variants (2026-09-24), a handful of small shared critical CSS files.
  // 12_900 (2026-09-25): category pages aligned on /tools, about twenty
  // critical CSS variants across the 48 pages; shared catalogue modules are
  // already grouped in one chunk (vite.config.ts, "catalog-shared").
  // 13_000 (2026-09-25): 1179 tools (two added) and researched fiches with
  // full plan grids, each tool is about ten prerendered files.
  // 13_200 (2026-09-27): verified baseline 13_022, plus 3 new tools
  // (30 routes), 78 sourced media assets and 2 shared CSS variants = 13_132.
  // Keep the byte budgets unchanged; this is catalogue growth, not a bypass.
  // 13_250 (2026-09-27): five new tool records (50 routes), sourced
  // media and shared CSS; measured output 13_217. Byte limits unchanged.
  // PDF Agile and Piktochart additions: measured 13,251 files, 750.5 MiB HTML.
  // B12/Wix and two bilingual guides: measured 13,294 files, six new routes.
  // 2026-09-28: 150 sourced Maxon listings generate 1,500 additional
  // localized tool routes. Measured output: 14,816 files, 975.7 MiB total,
  // 873.5 MiB HTML. Retain a narrow margin rather than disabling the audit.
  // 2026-09-30: 100 researched fiches merged (full plan grids per language):
  // measured 14,886 files and 30.1 MiB CSS, the new critical CSS variants of
  // the pricing cards. Narrow margin kept.
  // 2026-09-30: Viso AI adds 47 bilingual prerender outputs; measured 14,933.
  // Keep a narrow 17-file margin for generated variants, without changing byte budgets.
  // 2026-10-01: 54 more researched fiches and 48 hashed catalogue shards
  // (was 29 by first letter): measured 14,972 files, 987.2 MiB total,
  // 880.1 MiB HTML, 32.5 MiB CSS. Sized for the ~120 dossiers still to merge.
  // 2026-10-20: ViralSnap and Sprokl add 20 localized tool routes.
  // 2026-10-20: four best-of pages (FR/EN) and critical CSS variants of the
  // pricing pilot. Measured 15,116 files after both; narrow margin kept.
  // 2026-10-20: Proton Pass and Keeper fiches. Measured 15,167 files.
  // 2026-11-10: three bilingual fiches and their sourced media. The local
  // audit measured 15,231 files before the three final OG assets were added.
  // Keep a small margin for shared CSS variants; byte ceilings still apply.
  // 2026-11-17: agents section (S1): /agents, /mcp, /skills and 79 sheets, FR/EN
  // (164 prerendered pages). Measured 15,441 files; byte ceilings unchanged.
  // 2026-11-11: 24 llms-full category shards (public/llms-full/{family}.txt),
  // so an agent fetches one family instead of the 2.6 MiB catalogue. Measured
  // 15,260 files and 852.7 MiB total, HTML unchanged at 735.0 MiB: the shards
  // add 24 files and 2.5 MiB, nothing per-page. Without this the audit failed
  // on file count and total bytes, which would have stopped the Vercel build.
  // 2026-11-25: eight sourced fiches for the high-demand /alternatives pages
  // (GameMaker, Defold, Cocos Creator, Appwrite, PocketBase, Convex, AWS
  // Secrets Manager, Akeyless) on top of main: measured 15,552 files.
  // Byte limits unchanged.
  // 2026-11-26: the tool pages show their alternatives in the catalogue's MediaCard (no carousel). Its
  // combinations (screenshot or logo, free price or not, rows of 2 to 4) add about 60 shared critical-CSS
  // files; each page still loads one critical file of the usual size. Measured 15,619 files.
  // 2026-11-26: six submitted fiches (Keybrum, Ln2CRM, Commenty, BillXpert,
  // BracketView, Makelead), about 9 files each, on top of main. Both together: measured 15,689 files.
  // 2026-11-26: skills restructure pilot (R4): the entry page, /skills/all, a need, two kits and a vendor guide,
  // FR/EN, plus three document skill sheets. Measured 15,5xx files; byte ceilings unchanged.
  // 2026-11-27: skill and MCP sheet rework (R4): the Fold component and the new sheet chunks add one file (15,541). Ceiling +5; byte ceilings unchanged.
  // 2026-12-03: five MCP sheets (Qonto, Pennylane, Brevo, Pipedrive, Google Workspace) and the skill-creator skill, FR/EN, plus its SKILL.md and ZIP: measured 15,554 files. Ceiling +10; byte ceilings unchanged.
  // 2026-12-03: 45 SKILL.md files published for the newly analysed skills (Stripe, Make, Webflow, Figma, Miro, Shopify,
  // Google Analytics) and the /agents/start guide, FR/EN: measured 15,611 files (+47, all accounted for). Ceiling +10; byte ceilings unchanged.
  // 2026-12-03: R4 merged with main (MediaCard alternatives, six submitted fiches): measured 15,832 files. The shared
  // critical-CSS assets rise from 1,142 to 1,228 as both sides' styles combine; CSS bytes stay under their ceiling. Ceiling +10.
  // 2026-12-25: ten bilingual catalogue additions and their generated routes/CSS.
  // Measured 15,946 files (810.9 MiB total); retain 10-file headroom, byte ceilings unchanged.
  // 2026-12-26: grow the file allowance with distinct catalogue records,
  // not with a manually raised fixed ceiling for every fiches release.
  // The MCP and skill sheets and the best-of guides follow the same rule.
  files: catalogueFileBudget(JSON.parse(fs.readFileSync("src/data/tools_v4.json", "utf8")), {
    sheets: ["research/mcp", "research/skills"].flatMap((dir) => fs.readdirSync(dir)).filter((file) => file.endsWith(".json")).length,
    guides: Object.keys(JSON.parse(fs.readFileSync("src/data/bestOfGuides.json", "utf8")).guides).length,
  }),
  // Four-listing release: measured total 850.2 MiB after Pixlr addition.
  // 2026-10-02 (US-NAV-01): search and menu buttons in the shared topbar add
  // about 2 KB of markup and critical CSS to each of the ~13,100 pages, plus
  // ten best-of guide pages: measured 1,018.2 MiB total, 907.9 MiB HTML,
  // 34.5 MiB CSS.
  // Rail redesign (same story): measured 1,042.4 MiB total, 931.5 MiB HTML;
  // the rail rules are written twice (manual and forced rail), see TODO.
  // 2026-10-02: the two brand logos were inlined as data URIs (Vite's 4 KB
  // limit) five times per page; served as files instead: measured 837.0 MiB
  // total, 726.1 MiB HTML (-205 MiB). Budgets lowered to keep the gain.
  // 2026-10-08: lossless head/JSON-LD compaction removes 24.62 MiB.
  // Measured 820.6 MiB total, 709.0 MiB HTML; retain existing headroom
  // while preventing the removed documentary/formatting bytes from returning.
  // Historical __SSR_TOOL__ fields removed: retain the measured gain.
  // 2026-10-20: written titles and metas (scripts/seo-meta) run longer than
  // the templates, repeated in og/twitter/JSON-LD: 717.1 MiB HTML after 265
  // fiches; 717.9 MiB HTML / 830.0 MiB total measured after 315 (about
  // +0.8 MiB per 50 fiches). Sized for all 1,247 fiches of the rewrite.
  // 2026-11-11: the 24 llms shards add 2.5 MiB. Measured 852.7 MiB in the
  // local dist but 853.9 MiB on Vercel for the same tree (HTML 735.9 vs
  // 735.0): the deployment counts slightly more than the local build. Ceiling
  // sized on the Vercel figure with ~2 MiB of headroom, not on the local one,
  // so a 0.1 MiB margin cannot fail the next build.
  // 2026-12-04: member reviews (component in the shared ds chunk, styles in the shared CSS) put the build with
  // accounts off at 856.3 MiB (base 855.9), 0.3 over. With accounts on, the block is client-only and adds no
  // HTML (852.9 MiB). Same ~2 MiB headroom above the local figure as on 2026-11-11.
  totalBytes: 858.5 * MiB,
  // Three bilingual comparison pages: measured HTML 752.2 MiB (six new routes).
  htmlBytes: 738 * MiB,
  javascriptBytes: 15 * MiB,
  // 32 MiB (2026-09-30): each researched fiche adds pricing-card critical CSS
  // variants (+0.2 MiB per 25 fiches, 30.7 MiB at 146); sized for the ~200
  // remaining fiches instead of a bump per batch.
  // 2026-10-02: Nick Launches adds two localized routes; measured 34.021 MiB.
  // Keep 80 KiB of headroom for the generated critical-CSS variants.
  // 2026-10-02 (US-NAV-01): shell search and menu buttons on every page,
  // measured 34.5 MiB.
  // 2026-11-26: the same ~60 critical-CSS variants of the MediaCard on tool pages, measured 38.3 MiB.
  // 2026-11-26: plus six submitted fiches and their critical CSS, measured 38.7 MiB
  // locally and 39.0 MiB in CI with the account flags on: the ceiling follows CI.
  // 2026-12-04: R4 merged with main (hub halo, guide, glossary and timeline styles in the shared critical CSS): 39.3 MiB
  // locally, 39.5 MiB in CI with the account flags on. Ceiling follows CI with the same margin.
  cssBytes: 39.8 * MiB,
  duplicateBytes: 3 * MiB,
};

if (!fs.existsSync(root)) {
  console.error("Build output audit failed: dist/ does not exist.");
  process.exit(1);
}

const files = [];
const walk = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else files.push({ absolute, relative: path.relative(root, absolute), size: fs.statSync(absolute).size });
  }
};
walk(root);

const byExtension = new Map();
const byHash = new Map();
let totalBytes = 0;

for (const file of files) {
  totalBytes += file.size;
  const extension = path.extname(file.relative).toLowerCase() || "[none]";
  const extensionStats = byExtension.get(extension) || { files: 0, bytes: 0 };
  extensionStats.files += 1;
  extensionStats.bytes += file.size;
  byExtension.set(extension, extensionStats);

  const hash = crypto.createHash("sha256").update(fs.readFileSync(file.absolute)).digest("hex");
  const matches = byHash.get(hash) || [];
  matches.push(file);
  byHash.set(hash, matches);
}

const duplicateGroups = [...byHash.values()].filter((group) => group.length > 1);
const duplicateBytes = duplicateGroups.reduce(
  (sum, group) => sum + group[0].size * (group.length - 1),
  0,
);
const htmlBytes = byExtension.get(".html")?.bytes || 0;
const javascriptBytes = byExtension.get(".js")?.bytes || 0;
const cssBytes = byExtension.get(".css")?.bytes || 0;
const legacyFaqFiles = files.filter((file) => /^(fr|en)\/tool\/[^/]+\/faq\/index\.html$/.test(file.relative));
const inlineCriticalStyles = files.filter((file) => {
  if (!file.relative.endsWith(".html")) return false;
  return fs.readFileSync(file.absolute, "utf8").includes('<style id="critical-css">');
});
const htmlWithoutCriticalCss = files.filter((file) => {
  if (!file.relative.endsWith(".html") || file.relative.startsWith("verification/")) return false;
  const html = fs.readFileSync(file.absolute, "utf8");
  return !html.includes('id="critical-css"');
});
const monolithicToolCatalogChunks = files.filter((file) =>
  /^assets\/data-tools-[^/]+\.js$/.test(file.relative),
);
const toolCatalogShards = files.filter((file) =>
  /^assets\/tool-catalog\/[^/]+\.json$/.test(file.relative),
);
const largestToolCatalogShard = toolCatalogShards.reduce(
  (largest, file) => Math.max(largest, file.size),
  0,
);
const monolithicStackCatalogChunks = files.filter((file) =>
  /^assets\/data-stacks-[^/]+\.js$/.test(file.relative),
);
const stackCatalogShards = files.filter((file) =>
  /^assets\/stack-catalog\/[^/]+\.json$/.test(file.relative),
);
const largestStackCatalogShard = stackCatalogShards.reduce(
  (largest, file) => Math.max(largest, file.size),
  0,
);
const formatMiB = (bytes) => `${(bytes / MiB).toFixed(1)} MiB`;

console.log(`Build output: ${files.length} files, ${formatMiB(totalBytes)}`);
console.log(`  Catalogue-adjusted file budget: ${budgets.files}`);
console.log(`  HTML: ${byExtension.get(".html")?.files || 0} files, ${formatMiB(htmlBytes)}`);
console.log(`  JavaScript: ${byExtension.get(".js")?.files || 0} files, ${formatMiB(javascriptBytes)}`);
console.log(`  CSS: ${byExtension.get(".css")?.files || 0} files, ${formatMiB(cssBytes)}`);
console.log(`  Exact duplicates: ${duplicateGroups.length} groups, ${formatMiB(duplicateBytes)} redundant`);
console.log(`  Legacy tool FAQ files: ${legacyFaqFiles.length}`);
console.log(`  Inline critical CSS blocks: ${inlineCriticalStyles.length}`);
console.log(`  ToolTrim HTML files without critical CSS: ${htmlWithoutCriticalCss.length}`);
console.log(`  Monolithic tool catalogue chunks: ${monolithicToolCatalogChunks.length}`);
console.log(`  Tool catalogue shards: ${toolCatalogShards.length}, largest ${formatMiB(largestToolCatalogShard)}`);
console.log(`  Monolithic stack catalogue chunks: ${monolithicStackCatalogChunks.length}`);
console.log(`  Stack catalogue shards: ${stackCatalogShards.length}, largest ${formatMiB(largestStackCatalogShard)}`);

for (const group of duplicateGroups
  .sort((a, b) => b[0].size * (b.length - 1) - a[0].size * (a.length - 1))
  .slice(0, 5)) {
  console.log(
    `    ${group.length}x ${formatMiB(group[0].size)}: ${group.map((file) => file.relative).join(", ")}`,
  );
}

const failures = [
  [files.length, budgets.files, "file count", (value) => String(value)],
  [totalBytes, budgets.totalBytes, "total output", formatMiB],
  [htmlBytes, budgets.htmlBytes, "HTML output", formatMiB],
  [javascriptBytes, budgets.javascriptBytes, "JavaScript output", formatMiB],
  [cssBytes, budgets.cssBytes, "CSS output", formatMiB],
  [duplicateBytes, budgets.duplicateBytes, "exact duplicate bytes", formatMiB],
  [legacyFaqFiles.length, 0, "legacy tool FAQ files", (value) => String(value)],
  [inlineCriticalStyles.length, 0, "inline critical CSS blocks", (value) => String(value)],
  [htmlWithoutCriticalCss.length, 0, "ToolTrim HTML files without critical CSS", (value) => String(value)],
  [monolithicToolCatalogChunks.length, 0, "monolithic tool catalogue chunks", (value) => String(value)],
  [toolCatalogShards.length < 1 ? 1 : 0, 0, "missing tool catalogue shards", (value) => String(value)],
  [largestToolCatalogShard, 1 * MiB, "largest tool catalogue shard", formatMiB],
  [monolithicStackCatalogChunks.length, 0, "monolithic stack catalogue chunks", (value) => String(value)],
  [stackCatalogShards.length < 1 ? 1 : 0, 0, "missing stack catalogue shards", (value) => String(value)],
  [largestStackCatalogShard, 1 * MiB, "largest stack catalogue shard", formatMiB],
].filter(([value, limit]) => value > limit);

if (failures.length > 0) {
  for (const [value, limit, label, format] of failures) {
    console.error(`Budget exceeded — ${label}: ${format(value)} > ${format(limit)}`);
  }
  process.exit(1);
}

console.log("Build output budgets PASS");
