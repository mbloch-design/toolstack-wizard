#!/usr/bin/env node
/**
 * « Analyse ToolTrim » (R4, 26/11/2026): a skill's risk read by a script, no AI. It searches the SKILL.md for what a
 * reader should know before adding it: scripts it runs, packages it installs, network calls, and its licence. It is a
 * search for patterns, never a guarantee: the page says so.
 *
 *   node scripts/analyze-skill.mjs <slug> <SKILL.md> <LICENSE.txt> <owner/repo> <path-in-repo>   (writes research/skills/<slug>.json, public/skill-files/<slug>/SKILL.md)
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";

export function analyze(skillMd, licenseText) {
  const scripts = [...new Set([...skillMd.matchAll(/\bscripts\/[\w./-]+\.(?:py|js|mjs|sh)\b/g)].map((m) => m[0]))].sort();
  const runs = [...new Set([...skillMd.matchAll(/^\s*(python3?|node|bash|sh|soffice|pandoc|pdftoppm)\b/gm)].map((m) => m[1]))].sort();
  const installs = [...skillMd.matchAll(/\b(?:pip3? install|npm (?:install|i)(?: -g)?)\s+([^\n`]+)/g)].flatMap((m) => m[1].split(/\s+/).filter((x) => x && !x.startsWith("-") && !/^[<(]/.test(x) && !/^(first|only|if)$/.test(x)));
  const network = [...new Set([...skillMd.matchAll(/\b(curl|wget|requests\.(?:get|post)|urllib|fetch\(|WebFetch)\b/g)].map((m) => m[1]))].sort();
  const license = /Apache License/i.test(licenseText) ? { id: "Apache-2.0", redistribute: true }
    : /MIT License|Permission is hereby granted, free of charge/i.test(licenseText) ? { id: "MIT", redistribute: true }
    : { id: "unknown", redistribute: false };
  return { scripts, runs, packages: [...new Set(installs)].sort(), network, license };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [slug, mdPath, licensePath, repo, repoPath] = process.argv.slice(2);
  const skillMd = fs.readFileSync(mdPath, "utf8");
  const result = analyze(skillMd, fs.readFileSync(licensePath, "utf8"));
  const gh = (args) => execFileSync("gh", ["api", ...args], { encoding: "utf8" }).trim();
  const stars = Number(gh([`repos/${repo}`, "--jq", ".stargazers_count"]));
  const lastCommit = gh([`repos/${repo}/commits?path=${repoPath}&per_page=1`, "--jq", ".[0].commit.committer.date"]).slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  const file = `research/skills/${slug}.json`;
  const sheet = JSON.parse(fs.readFileSync(file, "utf8"));
  sheet.analysis = { checked_on: today, ...result };
  sheet.vitality = { stars, last_update: lastCommit, read_on: today };
  if (result.license.redistribute) {
    fs.mkdirSync(`public/skill-files/${slug}`, { recursive: true });
    fs.writeFileSync(`public/skill-files/${slug}/SKILL.md`, skillMd);
    sheet.skill_md = { path: `/skill-files/${slug}/SKILL.md`, source: `https://github.com/${repo}/blob/main/${repoPath}/SKILL.md`, license: result.license.id, lines: skillMd.split("\n").length };
  }
  fs.writeFileSync(file, `${JSON.stringify(sheet, null, 2)}\n`);
  console.log(slug, JSON.stringify(sheet.analysis), JSON.stringify(sheet.vitality));
}
