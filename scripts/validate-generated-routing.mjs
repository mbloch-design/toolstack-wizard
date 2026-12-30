import fs from 'node:fs';
import path from 'node:path';
import { match, compile } from 'path-to-regexp';

const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const redirects = config.redirects.filter(rule => !rule.has).map(rule => ({
  match: match(rule.source), destination: compile(rule.destination, { encode: encodeURIComponent }),
}));
const rewrites = config.rewrites.map(rule => ({ match: match(rule.source), destination: rule.destination }));
const failures = [];
const results = [];
const dist = path.resolve('dist');
if (!fs.existsSync(path.join(dist, 'sitemap.xml'))) throw new Error('Missing generated sitemap. Build before validating routes.');

function resolveRoute(pathname) {
  for (const rule of redirects) {
    const found = rule.match(pathname);
    if (found) return { status: 308, destination: rule.destination(found.params) };
  }
  const file = path.join(dist, pathname, 'index.html');
  if (fs.existsSync(file)) return { status: 200, destination: pathname };
  const rewrite = rewrites.find(rule => rule.match(pathname));
  if (rewrite && fs.existsSync(path.join(dist, rewrite.destination))) return { status: 200, destination: rewrite.destination };
  return { status: 404, destination: '/404.html' };
}

const urls = [...fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const url of urls) {
  const pathname = new URL(url).pathname;
  const result = resolveRoute(pathname);
  if (result.status !== 200 || result.destination !== pathname) failures.push(`${pathname}: sitemap route is redirected, rewritten or absent`);
}

// Account aliases share App components, but only their canonical locale is
// deployable. Keep this expectation independent of rewrites so missing or
// over-broad deployment rules still fail validation. Other App routes retain
// their existing two-locale reachability check.
const accountRouteLanguages = new Map([
  ...['connexion', 'inscription', 'connexion/retour', 'compte/reinitialiser', 'compte/parametres', 'compte/assistant'].map(route => [route, 'fr']),
  ...['sign-in', 'sign-up', 'sign-in/callback', 'account/reset-password', 'account/settings', 'account/assistant'].map(route => [route, 'en']),
]);
// Derive every explicit App route family; select a valid generated slug for
// parameterized families, and check both localized direct-request paths.
const appSource = fs.readFileSync('src/App.tsx', 'utf8');
const routes = [...appSource.matchAll(/<Route\s+path="([^"]+)"/g)].map(m => m[1]).filter(p => p !== '*' && p !== '/:lang');
for (const lang of ['fr', 'en']) {
  for (const route of routes) {
    const accountLang = accountRouteLanguages.get(route);
    const expectedStatus = accountLang && accountLang !== lang ? 404 : 200;
    let pathname = route.startsWith('/') ? route : `/${lang}/${route}`;
    const slug = pathname.includes('/category/') ? 'gestion-projet'
      : pathname.includes('/stacks/') ? fs.readdirSync(path.join(dist, lang, 'stacks'))[0]
      : /\/(guide|blog|article|story)\//.test(pathname) ? 'stack-redactrice-freelance'
      // Agents section (S1): a server sheet and a skill sheet that exist.
      : pathname.includes('/mcp/') ? 'notion-mcp'
      : pathname.includes('/skills/') ? 'notion-skills' : 'notion';
    // R4 (26/11/2026): the skills' guides take an id (a need, a kit, a vendor), not a slug.
    const guideId = pathname.includes('/skills/needs/') ? 'documents' : pathname.includes('/skills/kits/') ? 'graphiste' : 'webflow';
    pathname = pathname.replace(':id', guideId).replace(':slugPair', 'notion-vs-coda').replace(':slug', slug).replace(/\/\*$/, '').replace(':lang', lang);
    let current = pathname;
    const chain = [];
    for (let hop = 0; hop < 5; hop++) {
      const result = resolveRoute(current);
      chain.push({ pathname: current, ...result });
      if (result.status !== 308) break;
      // A redirect may land on a section of its page: the file is found without the anchor.
      current = result.destination.split('#')[0];
    }
    if (expectedStatus === 404) {
      if (chain[0].status !== 404) failures.push(`${pathname}: wrong-language account alias must return a direct 404`);
    } else if (chain.at(-1).status !== 200) failures.push(`${pathname}: declared App route cannot reach a generated page or allowed client shell`);
    results.push({ route: pathname, expectedStatus, chain });
  }
}
for (const file of ['404.html', 'client-only.html']) {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  const robots = [...html.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/gi)].map(m => m[1]);
  if (robots.length !== 1 || !robots[0].includes('noindex')) failures.push(`${file}: requires exactly one noindex directive`);
  if (/<link\s+rel="(?:canonical|alternate)"/i.test(html)) failures.push(`${file}: must not inherit canonical or hreflang from the homepage`);
}
for (const pathname of ['/fr/r11-route-inexistante', '/en/tool/r11-inexistant', '/fr/guide/r11-inexistant', '/en/explorer/around/r11-inexistant']) {
  if (resolveRoute(pathname).status !== 404) failures.push(`${pathname}: unknown static document must reach the 404`);
}
const report = { measuredAt: new Date().toISOString(), sitemapUrls: urls.length, appRouteCases: results.length, failures, results };
if (process.env.R11_ROUTE_REPORT) fs.writeFileSync(process.env.R11_ROUTE_REPORT, JSON.stringify(report, null, 2));
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`Generated routing PASS: ${urls.length} sitemap URLs, ${results.length} App route cases, explicit noindex shells and unknown-route 404 contract.`);
