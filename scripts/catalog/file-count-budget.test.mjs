import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogueFileBudget } from "./file-count-budget.mjs";

const catalogue = (count) => Array.from({ length: count }, (_, n) => ({ slug: `tool-${n}` }));
test("preserves the measured baseline and accommodates catalogue growth", () => {
  assert.equal(catalogueFileBudget(catalogue(1384)), 15966);
  assert.equal(catalogueFileBudget(catalogue(1385)), 15982);
  assert.equal(catalogueFileBudget(catalogue(1394)), 16126);
  assert.ok(catalogueFileBudget(catalogue(1385)) >= 15959); // measured LocalDMS build
});
test("duplicate records do not inflate the file allowance", () => {
  const tools = catalogue(1384);
  assert.equal(catalogueFileBudget([...tools, tools[0]]), 15966);
});
test("invalid records fail instead of granting more capacity", () => {
  assert.throws(() => catalogueFileBudget({}));
  assert.throws(() => catalogueFileBudget([{ slug: "" }]));
});
test("sheets and guides above the baseline add their pages, deletions add nothing", () => {
  assert.equal(catalogueFileBudget(catalogue(1387), { sheets: 109, guides: 12 }), 16047);
  assert.ok(catalogueFileBudget(catalogue(1387), { sheets: 109, guides: 12 }) >= 16013); // measured second batch
  assert.equal(catalogueFileBudget(catalogue(1384), { sheets: 90, guides: 8 }), 15966);
});
