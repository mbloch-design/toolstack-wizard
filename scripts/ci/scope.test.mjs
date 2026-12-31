import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, renameSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { classify } from './scope.mjs';

function fixture(callback) {
  const cwd = mkdtempSync(join(tmpdir(), 'ci-scope-'));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const file = (path, data = '{}') => { mkdirSync(join(cwd, path, '..'), { recursive: true }); writeFileSync(join(cwd, path), data); };
  const commit = () => { git('add', '-A'); git('commit', '-qm', 'fixture'); return git('rev-parse', 'HEAD'); };
  git('init', '-q', '-b', 'main'); git('config', 'user.email', 'fixture@example.invalid'); git('config', 'user.name', 'Fixture');
  file('src/data/submitted-tools/old.json'); file('src/code.ts');
  const before = commit();
  const push = (after, overrides = {}) => ({ eventName: 'push', ref: 'refs/heads/main', sha: after, event: { ref: 'refs/heads/main', before, after, created: false, deleted: false, forced: false, ...overrides }, cwd });
  try { callback({ cwd, git, file, commit, push, before }); } finally { rmSync(cwd, { force: true, recursive: true }); }
}
const mode = input => classify(input).mode;
test('strict data-only additions and edits return the exact list', () => fixture(({ file, commit, push }) => {
  file('src/data/submitted-tools/new-tool.json'); file('src/data/submitted-tools/old.json', '{"price":1}'); const after = commit();
  assert.deepEqual(classify(push(after)), { mode: 'catalog', slugs: ['new-tool', 'old'] });
}));
for (const path of ['src/code.ts', '.github/workflows/preprod-ci.yml', 'package-lock.json', 'public/assets/photo.svg', 'src/data/tools_v4.json', 'src/data/submitted-tools/nested/x.json', 'src/data/submitted-tools/x y.json', 'src/data/submitted-tools/metadata.md']) test(`mixed or unknown file ${path} fails closed`, () => fixture(({ file, commit, push }) => {
  file('src/data/submitted-tools/new.json'); file(path, 'changed'); assert.equal(mode(push(commit())), 'full');
}));
test('deletion fails closed', () => fixture(({ cwd, commit, push }) => { rmSync(join(cwd, 'src/data/submitted-tools/old.json')); assert.equal(mode(push(commit())), 'full'); }));
test('rename fails closed', () => fixture(({ cwd, commit, push }) => { renameSync(join(cwd, 'src/data/submitted-tools/old.json'), join(cwd, 'src/data/submitted-tools/new.json')); assert.equal(mode(push(commit())), 'full'); }));
test('file mode change fails closed', () => fixture(({ cwd, commit, push }) => { chmodSync(join(cwd, 'src/data/submitted-tools/old.json'), 0o755); assert.equal(mode(push(commit())), 'full'); }));
test('forced, created, deleted, unknown ancestry, empty, wrong HEAD or unsupported events are full', () => fixture(({ file, commit, push, before, git }) => {
  assert.equal(mode(push(before)), 'full'); file('src/data/submitted-tools/new.json'); const after = commit();
  for (const flags of [{ forced: true }, { forced: undefined }, { created: true }, { deleted: true }, { before: 'a'.repeat(40) }, { before: '0'.repeat(40) }]) assert.equal(mode(push(after, flags)), 'full');
  assert.equal(mode({ ...push(after), sha: before }), 'full'); assert.equal(mode({ ...push(after), eventName: 'workflow_dispatch' }), 'full'); assert.equal(mode({ ...push(after), eventName: 'schedule' }), 'full');
  git('checkout', '-qb', 'unrelated', before); file('src/data/submitted-tools/other.json'); const unrelated = commit(); assert.equal(mode(push(unrelated, { before: after })), 'full');
}));
test('PR only optimized with verified two-parent merge and exact base/head', () => fixture(({ git, file, commit, before, cwd }) => {
  git('checkout', '-qb', 'pr'); file('src/data/submitted-tools/new.json'); const head = commit(); git('checkout', '-q', 'main'); git('merge', '--no-ff', '-qm', 'merge', 'pr'); const sha = git('rev-parse', 'HEAD');
  const event = { number: 42, pull_request: { base: { sha: before, ref: 'main' }, head: { sha: head } } }; const args = { eventName: 'pull_request', ref: 'refs/pull/42/merge', sha, event, cwd };
  assert.deepEqual(classify(args), { mode: 'catalog', slugs: ['new'] }); assert.equal(mode({ ...args, event: { ...event, pull_request: { ...event.pull_request, head: { sha: before } } } }), 'full'); assert.equal(mode({ ...args, ref: 'refs/pull/43/merge' }), 'full');
}));
