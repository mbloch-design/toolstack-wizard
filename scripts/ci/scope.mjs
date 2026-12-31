// A narrow optimisation, not a permission gate. Anything uncertain keeps full CI.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const full = () => ({ mode: 'full', slugs: [] });
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value) && !/^0+$/.test(value);
const pathPattern = /^src\/data\/submitted-tools\/([a-z0-9][a-z0-9-]*)\.json$/;

export function classify({ eventName, ref, sha: runSha, event, cwd }) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 });
  try {
    if (!sha(runSha) || git('rev-parse', 'HEAD').trim() !== runSha || git('rev-parse', '--is-shallow-repository').trim() !== 'false') return full();
    let base;
    if (eventName === 'push') {
      if (!/^refs\/heads\/(?:main|preprod|codex\/.+)$/.test(ref) || event.ref !== ref || event.after !== runSha || !sha(event.before)
        || event.created !== false || event.deleted !== false || event.forced !== false) return full();
      base = event.before;
      git('merge-base', '--is-ancestor', base, runSha);
    } else if (eventName === 'pull_request') {
      const pr = event.pull_request;
      if (!Number.isSafeInteger(event.number) || ref !== `refs/pull/${event.number}/merge` || !['main', 'preprod'].includes(pr?.base?.ref)
        || !sha(pr.base.sha) || !sha(pr.head?.sha)) return full();
      // Test exactly the merge GitHub checked out, against its verified first parent.
      // A stale event, deleted PR, or checkout of the head rather than the merge is full.
      const parents = git('rev-list', '--parents', '-n', '1', runSha).trim().split(' ');
      if (parents.length !== 3 || parents[0] !== runSha || parents[1] !== pr.base.sha || parents[2] !== pr.head.sha) return full();
      base = pr.base.sha;
    } else return full();
    // Raw NUL-separated diff proves status and regular file mode, not merely path.
    // No rename detection: rename is delete + add, therefore full.
    const raw = git('diff', '--raw', '--no-abbrev', '--no-renames', '-z', base, runSha, '--');
    if (!raw || !raw.endsWith('\0')) return full();
    const fields = raw.slice(0, -1).split('\0');
    if (fields.length % 2 !== 0) return full();
    const slugs = [];
    for (let i = 0; i < fields.length; i += 2) {
      const header = /^:(000000|100644) 100644 ([a-f0-9]{40}) ([a-f0-9]{40}) ([AM])$/.exec(fields[i]);
      const match = pathPattern.exec(fields[i + 1]);
      if (!header || !match || (header[4] === 'A') !== (header[1] === '000000') || !sha(header[3])) return full();
      slugs.push(match[1]);
    }
    if (!slugs.length || new Set(slugs).size !== slugs.length) return full();
    return { mode: 'catalog', slugs: slugs.sort() };
  } catch { return full(); }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  let result = full();
  try {
    result = classify({ eventName: process.env.GITHUB_EVENT_NAME, ref: process.env.GITHUB_REF, sha: process.env.GITHUB_SHA,
      event: JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')), cwd: process.cwd() });
  } catch { /* Missing/malformed event is full CI. */ }
  appendFileSync(process.env.GITHUB_OUTPUT, `mode=${result.mode}\nslugs=${JSON.stringify(result.slugs)}\n`);
  console.log(`CI scope: ${result.mode}${result.mode === 'catalog' ? ` (${result.slugs.length} submitted-tool records)` : ''}`);
}
