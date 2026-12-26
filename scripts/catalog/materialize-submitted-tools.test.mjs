import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { mergeSubmittedTools, materializeSubmittedTools } from "./materialize-submitted-tools.mjs";

const template = JSON.parse(await fs.readFile(new URL("../../research/submissions/_gabarit.json", import.meta.url), "utf8"));
function fixture(slug, overrides = {}) {
  const entry = {...structuredClone(template), id:slug, slug, name:slug, alternatives:["existing"], ...overrides};
  return {filename:slug + ".json", entry};
}
const base = [{id:"existing",slug:"existing",custom:"unchanged"}];
test("merges a batch deterministically, without changing existing records", () => {
  const a = fixture("alpha"), b = fixture("beta");
  const merged = mergeSubmittedTools(base, [b, a]);
  assert.deepEqual(merged.map(x=>x.slug), ["existing","alpha","beta"]);
  assert.deepEqual(base, [{id:"existing",slug:"existing",custom:"unchanged"}]);
  assert.deepEqual(mergeSubmittedTools(merged,[a,b]), merged);
});
test("rejects collisions and invalid references rather than replacing content", () => {
  const a = fixture("alpha");
  assert.throws(() => mergeSubmittedTools([...base, {...a.entry,name:"different"}], [a]), /Conflicting/);
  assert.throws(() => mergeSubmittedTools(base, [{...a,filename:"other.json"}]), /identity/);
  assert.throws(() => mergeSubmittedTools(base,[fixture("alpha",{alternatives:["missing"]})]), /unknown alternative/);
  assert.throws(() => mergeSubmittedTools(base,[fixture("alpha",{websiteUrl:"http://example.test"})]), /HTTPS/);
});
test("supports alternatives within a batch", () => {
  assert.deepEqual(mergeSubmittedTools(base,[fixture("alpha",{alternatives:["beta"]}),fixture("beta")]).map(x=>x.slug),["existing","alpha","beta"]);
});
test("writes once and is byte-idempotent on a second invocation", async () => {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),"submitted-tools-"));
  try {
    const dir=path.join(root,"src/data/submitted-tools"); await fs.mkdir(dir,{recursive:true});
    const dest=path.join(root,"src/data/tools_v4.json");
    await fs.writeFile(dest,JSON.stringify(base));
    const a=fixture("alpha");
    await fs.writeFile(path.join(dir,a.filename),JSON.stringify(a.entry));
    await materializeSubmittedTools(root);
    const first=await fs.readFile(dest,"utf8");
    await materializeSubmittedTools(root);
    assert.equal(await fs.readFile(dest,"utf8"),first);
    assert.equal(JSON.parse(first).length,2);
  } finally { await fs.rm(root,{recursive:true,force:true}); }
});
