#!/usr/bin/env node
/**
 * ZIPs of whole skill folders (R4, 26/11/2026): one per skill and one pack per category, only when the folder's own
 * LICENSE allows redistribution (Apache-2.0 or MIT). The folder sits at the ZIP's root, as Claude asks for an import.
 *
 *   node scripts/build-skill-zips.mjs <repoDir> <packId> <slug>...   (reads <repoDir>/skills/<slug>/, writes public/skill-files/)
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [repoDir, packId, ...slugs] = process.argv.slice(2);
const licenseOf = (slug) => {
  const text = fs.readFileSync(path.join(repoDir, "skills", slug, "LICENSE.txt"), "utf8");
  return /Apache License/i.test(text) ? "Apache-2.0" : /Permission is hereby granted, free of charge/i.test(text) ? "MIT" : null;
};
const zip = (cwd, out, folders) => execFileSync("zip", ["-qr9X", out, ...folders], { cwd });
const members = slugs.map((slug) => ({ slug, license: licenseOf(slug) }));
const refused = members.filter((m) => !m.license);
if (refused.length) { console.error(`licence qui ne permet pas la redistribution : ${refused.map((m) => m.slug).join(", ")}`); process.exit(1); }
const outDir = path.resolve("public/skill-files");
fs.mkdirSync(path.join(outDir, "packs"), { recursive: true });
const skillsDir = path.join(repoDir, "skills");
const sizes = {};
for (const slug of slugs) {
  fs.mkdirSync(path.join(outDir, slug), { recursive: true });
  const out = path.join(outDir, slug, `${slug}.zip`);
  fs.rmSync(out, { force: true });
  zip(skillsDir, out, [slug]);
  sizes[slug] = fs.statSync(out).size;
}
const packOut = path.join(outDir, "packs", `${packId}.zip`);
fs.rmSync(packOut, { force: true });
zip(skillsDir, packOut, slugs);
const guidesFile = "research/agents/skill-guides.json";
const guides = JSON.parse(fs.readFileSync(guidesFile, "utf8"));
guides.packs = [...(guides.packs ?? []).filter((p) => p.id !== packId), { id: packId, path: `/skill-files/packs/${packId}.zip`, bytes: fs.statSync(packOut).size, members }];
fs.writeFileSync(guidesFile, `${JSON.stringify(guides, null, 2)}\n`);
console.log(JSON.stringify({ sizes, pack: fs.statSync(packOut).size, members }));
