import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('unchanged Git source skips normally but an explicit configuration rebuild proceeds', () => {
  const cwd = fileURLToPath(new URL('..', import.meta.url));
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' });
  assert.equal(head.status, 0);
  for (const [force, expected] of [['', 0], ['1', 1]]) {
    const result = spawnSync('bash', ['scripts/vercel-ignore-build.sh'], {
      cwd, encoding: 'utf8', env: { ...process.env, VERCEL_GIT_PREVIOUS_SHA: head.stdout.trim(), TOOLTRIM_FORCE_BUILD: force },
    });
    assert.equal(result.status, expected, result.stdout + result.stderr);
  }
});

import { mkdtempSync, mkdirSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

test('local-only Storybook changes skip production, mixed app/CI/test edits fail open', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'tooltrim-ignore-storybook-'));
  const original = fileURLToPath(new URL('./vercel-ignore-build.sh', import.meta.url));
  const run = (command, args, env = process.env) => {
    const result = spawnSync(command, args, { cwd, env, encoding:'utf8' });
    return result;
  };
  const git = (...args) => {
    const r = run('git', args);
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  const write = (file, value = 'fixture') => {
    mkdirSync(dirname(join(cwd,file)), {recursive:true});
    writeFileSync(join(cwd,file),value);
  };
  try {
    mkdirSync(join(cwd,'scripts'));
    copyFileSync(original,join(cwd,'scripts/vercel-ignore-build.sh'));
    git('init','-q');
    git('config','user.name','Local fixture');
    git('config','user.email','fixture@example.invalid');
    write('src/ds/Button/Button.tsx');
    write('src/ds/Button/Button.stories.tsx');
    write('.storybook/main.ts');
    write('visual/__screenshots__/story.png');
    git('add','.'); git('commit','-qm','base');
    const base=git('rev-parse','HEAD');
    const cases = [
      ['story config', ['.storybook/main.ts'], 0],
      ['story source', ['src/ds/Button/Button.stories.tsx','src/ds/Other/Other.stories.ts'], 0],
      ['story snapshot', ['visual/__screenshots__/story.png'], 0],
      ['docs and research unchanged policy', ['docs/note.md','research/source.txt'], 0],
      ['all local-only files', ['.storybook/preview.tsx','src/ds/Button/Button.stories.tsx','visual/__screenshots__/story.png','scripts/audit-ds-usage.mjs','scripts/audit-typo-ds.mjs','vitest.ds.config.ts','tsconfig.storybook.json','src/ds/Conventions/Conventions.mdx'], 0],
      ['real DS component mixed', ['src/ds/Button/Button.stories.tsx','src/ds/Button/Button.tsx'], 1],
      ['app test mixed', ['.storybook/main.ts','src/ds/test/invariants.browser.test.ts'], 1],
      ['app CI mixed', ['visual/__screenshots__/story.png','.github/workflows/preprod-ci.yml'], 1],
      ['rubrique reference images from the baselines robot', ['visual/__screenshots__/story.png','visual/rubrique/__screenshots__/agents.png'], 0],
      ['non DS application story-like path', ['src/components/Payment.stories.tsx'], 1],
      ['package scripts mixed', ['.storybook/main.ts','package.json'], 1],
      ['non-story DS css mixed', ['src/ds/Button/Button.stories.tsx','src/ds/Button/Button.module.css'], 1],
    ];
    for (const [label,paths,expected] of cases) {
      git('reset','--hard',base); git('clean','-fd');
      for (const path of paths) write(path,'changed: '+label);
      git('add','.');git('commit','-qm',label);
      const result=run('bash',['scripts/vercel-ignore-build.sh'],{...process.env,VERCEL_GIT_PREVIOUS_SHA:base,TOOLTRIM_FORCE_BUILD:''});
      assert.equal(result.status,expected,label+': '+result.stdout+result.stderr);
    }
    const forced=run('bash',['scripts/vercel-ignore-build.sh'],{...process.env,VERCEL_GIT_PREVIOUS_SHA:base,TOOLTRIM_FORCE_BUILD:'1'});
    assert.equal(forced.status,1);
    const missing=run('bash',['scripts/vercel-ignore-build.sh'],{...process.env,VERCEL_GIT_PREVIOUS_SHA:'',TOOLTRIM_FORCE_BUILD:''});
    assert.equal(missing.status,1);
  } finally { rmSync(cwd,{recursive:true,force:true}); }
});
