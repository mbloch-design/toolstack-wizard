#!/usr/bin/env node
// Append individually reviewed submission records to the existing catalogue.
// The tracked legacy catalogue is the input; generated additions are never
// committed in the large JSON. Vercel and CI work from a fresh checkout.
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const REQUIRED = ["id", "slug", "name", "category", "shortDescription", "shortDescriptionEn", "description",
  "longDescription", "longDescriptionEn", "pricing", "pricingEn", "pricing_v5", "pricing_v5En", "websiteUrl",
  "pros", "prosEn", "cons", "consEn", "useCases", "useCasesEn", "relevantFor", "relevantForEn", "verdict",
  "verdictEn", "alternatives", "substitution_cluster_v2", "toolTrimRating", "tagline", "seo", "lifecycle"];

export function mergeSubmittedTools(base, files) {
  if (!Array.isArray(base)) throw new TypeError("Base catalogue must be an array");
  const bySlug = new Map(base.map(tool => [tool.slug, tool]));
  if (bySlug.size !== base.length) throw new Error("Duplicate slug in base catalogue");
  const existingIds = new Set(base.map(tool => tool.id));
  const result = [...base];
  for (const { filename, entry } of [...files].sort((a, b) => a.filename.localeCompare(b.filename, "en"))) {
    if (!/^[a-z0-9-]+\.json$/.test(filename) || entry?.slug !== filename.slice(0, -5) || entry.id !== entry.slug)
      throw new Error(`Invalid individual submission identity: ${filename}`);
    for (const key of REQUIRED) {
      const value = entry[key];
      if (value == null || value === "" || (Array.isArray(value) && !value.length))
        throw new Error(`${filename}: required field ${key}`);
    }
    if (!/^https:\/\//.test(entry.websiteUrl)) throw new Error(`${filename}: websiteUrl must use HTTPS`);
    for (const key of ["pros", "prosEn", "cons", "consEn", "useCases", "useCasesEn"])
      if (!Array.isArray(entry[key]) || entry[key].length < 3) throw new Error(`${filename}: at least three items in ${key}`);
    for (const key of ["pricing_v5", "pricing_v5En"])
      if (entry[key].plans?.filter(plan => plan.isComparePlan).length !== 1)
        throw new Error(`${filename}: exactly one comparison plan in ${key}`);
    const old = bySlug.get(entry.slug);
    if (old) {
      if (JSON.stringify(old) !== JSON.stringify(entry))
        throw new Error(`Conflicting entry ${entry.slug}; use a fresh checkout or resolve the legacy record explicitly`);
      continue;
    }
    if (existingIds.has(entry.id)) throw new Error(`Duplicate catalogue ID: ${entry.id}`);
    bySlug.set(entry.slug, entry);
    existingIds.add(entry.id);
    result.push(entry);
  }
  for (const { entry } of files) {
    for (const alt of entry.alternatives)
      if (!bySlug.has(alt)) throw new Error(`${entry.slug}: unknown alternative ${alt}`);
  }
  return result;
}

export async function materializeSubmittedTools(root = process.cwd()) {
  const basePath = path.join(root, "src/data/tools_v4.json");
  const directory = path.join(root, "src/data/submitted-tools");
  const names = await fs.readdir(directory).catch(error => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const files = await Promise.all(names.filter(name => name.endsWith(".json")).map(async filename => ({
    filename,
    entry: JSON.parse(await fs.readFile(path.join(directory, filename), "utf8"))
  })));
  const base = JSON.parse(await fs.readFile(basePath, "utf8"));
  const result = mergeSubmittedTools(base, files);
  if (result.length !== base.length) {
    // All validation precedes this one write. Repeated runs with identical entries are no-ops.
    const tmp = basePath + ".materialize-tmp";
    await fs.writeFile(tmp, JSON.stringify(result, null, 2) + "\n");
    await fs.rename(tmp, basePath);
  }
  console.log(`Submitted catalogue: ${files.length} individual files, ${result.length - base.length} added, ${result.length} total.`);
  return result;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  await materializeSubmittedTools();
