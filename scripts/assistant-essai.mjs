// Essai réel de « Connecter mon assistant » avec un projet Supabase de test, sur ce Mac (docs/ASSISTANT_STACK.md).
//   node scripts/assistant-essai.mjs sql     écrit .essai-assistant/base.sql, à coller dans l'éditeur SQL du projet de test
//                                            et prépare .essai-assistant/cles.env, à remplir
//   node scripts/assistant-essai.mjs verrou  pendant que le site tourne : se connecte comme un assistant et vérifie ce qu'il ne peut pas faire
//   node scripts/assistant-essai.mjs         ouvre le site et ses API sur http://localhost:5350, options allumées
// Lit .essai-assistant/cles.env (trois valeurs, jamais dans Git). Refuse le projet Supabase en ligne.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";

const ONLINE = "rtfyfuwfdpnsogovkwai";
const PORT = 5350;
const root = new URL("../", import.meta.url);
const folder = new URL(".essai-assistant/", root);
const supabase = (path) => readFile(new URL(`supabase/${path}`, root), "utf8");
const stop = (message) => { console.error(message); process.exit(1); };
await mkdir(folder, { recursive: true });

if (process.argv[2] === "sql") {
  const migrations = (await readdir(new URL("supabase/migrations/", root))).sort().filter((name) => name > "20261019");
  const files = ["migrations/20260825124355_ma_stack_account_sync.sql", "tests/accounts-contributions.fixture.sql", ...migrations.map((name) => `migrations/${name}`)];
  const parts = await Promise.all(files.map(async (file) => `-- ${file}\n${await supabase(file)}`));
  // One transaction: it all applies, or nothing does. The guard refuses a database that already holds accounts.
  const guard = "do $$ begin if to_regclass('public.profiles') is not null then raise exception 'Ce projet contient déjà Tooltrim : essai refusé.'; end if; end $$;";
  await writeFile(new URL("base.sql", folder), `-- PROJET DE TEST SEULEMENT.\nbegin;\n${guard}\n${parts.join("\n")}\ncommit;\n`);
  // Never overwrites keys already filled in.
  await writeFile(new URL("cles.env", folder), "SUPABASE_URL=\nSUPABASE_PUBLISHABLE_KEY=\nSUPABASE_SERVICE_ROLE_KEY=\n", { flag: "wx", mode: 0o600 }).catch((error) => { if (error.code !== "EEXIST") throw error; });
  console.log(`${files.length} fichiers réunis dans .essai-assistant/base.sql`);
  process.exit(0);
}

try { process.loadEnvFile(new URL("cles.env", folder)); } catch { stop("Il manque .essai-assistant/cles.env avec SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY et SUPABASE_SERVICE_ROLE_KEY."); }
const env = process.env;
for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"]) if (!env[name]) stop(`Il manque ${name} dans .essai-assistant/cles.env.`);
if (env.SUPABASE_URL.includes(ONLINE)) stop("C'est le projet Supabase en ligne : essai refusé.");
Object.assign(env, {
  VITE_SUPABASE_URL: env.SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY: env.SUPABASE_PUBLISHABLE_KEY,
  VITE_SUPABASE_PROJECT_ID: new URL(env.SUPABASE_URL).hostname.split(".")[0],
});
for (const flag of ["STACK_ACCOUNT_ENABLED", "STACK_ASSISTANT_ENABLED", "ASSISTANT_REVIEWS_ENABLED"]) env[flag] = env[`VITE_${flag}`] = "true";

if (process.argv[2] === "verrou") { await checkLock(); process.exit(process.exitCode ?? 0); }

/** Signs in as an assistant would, then tries what it must not do. The token stays in memory and is never printed. */
async function checkLock() {
  const site = `http://localhost:${PORT}`, back = "http://localhost:5351/retour";
  const { createHash, randomBytes } = await import("node:crypto");
  const { createServer: createHttp } = await import("node:http");
  const discovery = await fetch(new URL("/.well-known/oauth-authorization-server/auth/v1", env.SUPABASE_URL));
  if (!discovery.ok) stop(`Le serveur OAuth de Supabase ne répond pas (${discovery.status}) : est-il activé ?`);
  const oauth = await discovery.json();
  if (!oauth.registration_endpoint) stop("L'enregistrement dynamique des clients est éteint dans Supabase.");
  const post = (url, body, headers) => fetch(url, { method: "POST", headers, body });
  const registered = await post(oauth.registration_endpoint, JSON.stringify({ client_name: "Essai ToolTrim", redirect_uris: [back], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" }), { "Content-Type": "application/json" });
  if (!registered.ok) stop(`Supabase refuse d'enregistrer l'assistant (${registered.status}).`);
  const { client_id: client } = await registered.json();
  const verifier = randomBytes(48).toString("base64url"), state = randomBytes(16).toString("base64url");
  const ask = new URL(oauth.authorization_endpoint);
  for (const [key, value] of Object.entries({ response_type: "code", client_id: client, redirect_uri: back, state, scope: "email", code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" })) ask.searchParams.set(key, value);
  const code = await new Promise((resolve) => {
    const waiting = createHttp((req, res) => {
      const url = new URL(req.url, back);
      if (url.pathname !== "/retour" || url.searchParams.get("state") !== state) { res.statusCode = 404; return res.end(); }
      res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.setHeader("Connection", "close");
      res.end("C'est fait. Tu peux fermer cette page."); waiting.close(); resolve(url.searchParams.get("code"));
    }).listen(5351, "localhost", () => console.log(`Ouvre cette adresse, puis autorise avec « Lire Ma stack » seulement :\n${ask}`));
  });
  if (!code) stop("Accès refusé sur la page d'accord : rien à vérifier.");
  const exchanged = await post(oauth.token_endpoint, new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: back, client_id: client, code_verifier: verifier }));
  if (!exchanged.ok) stop(`Supabase ne donne pas de jeton (${exchanged.status}).`);
  const { access_token: token } = await exchanged.json();
  const json = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
  const check = (label, ok, seen) => { console.log(`${ok ? "OK    " : "ÉCHEC "} ${label} (${seen})`); if (!ok) process.exitCode = 1; };
  const mcp = async (method, params) => { const response = await post(`${site}/api/mcp/stack`, JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), json); return { status: response.status, body: await response.json().catch(() => null) }; };
  const listed = await mcp("tools/list", {});
  const names = (listed.body?.result?.tools ?? []).map((tool) => tool.name);
  check("il voit la lecture de Ma stack, pas les avis", names.includes("read_my_stack") && !names.includes("add_review"), listed.status);
  const read = await mcp("tools/call", { name: "read_my_stack", arguments: {} });
  check("il lit Ma stack", read.status === 200 && !!read.body?.result && !read.body.result.isError, read.status);
  for (const path of ["/api/stack-account", "/api/account-profile", "/api/assistants"]) { const { status } = await fetch(site + path, { headers: json }); check(`${path} lui est fermé`, status === 401 || status === 403, status); }
  // Supabase's own doors: our code cannot close them. The account is a throwaway one, so a password that does change is only a result.
  const user = async (body) => (await fetch(new URL("/auth/v1/user", env.SUPABASE_URL), { method: "PUT", headers: { ...json, apikey: env.SUPABASE_PUBLISHABLE_KEY }, body: JSON.stringify(body) })).status;
  for (const [label, body] of [["les données du compte", { data: { essai: true } }], ["le mot de passe", { password: randomBytes(24).toString("base64url") }]]) { const status = await user(body); check(`Supabase l'empêche de changer ${label}`, status === 401 || status === 403, status); }
  console.log("Retire maintenant « Essai ToolTrim » dans les paramètres du compte.");
}

const { createServer } = await import("vite");
const { mcpCatalogue } = await import("./lib/mcp-catalogue.mjs");
const { rewrites } = JSON.parse(await readFile(new URL("vercel.json", root), "utf8"));
const rewritten = new Map(rewrites.filter(({ destination }) => destination.startsWith("/api/")).map(({ source, destination }) => [source, destination]));
/** Same data as the build. The sitemap, which says what is published, exists only after a build: the public one is read. */
async function readCatalogue() {
  const read = async (path) => JSON.parse(await readFile(new URL(path, root), "utf8"));
  const raw = await read("src/data/tools_v4.json");
  return mcpCatalogue({ tools: Array.isArray(raw) ? raw : raw.tools ?? Object.values(raw), agents: await read("src/data/agents/catalog.json"), sitemap: await (await fetch("https://tooltrim.com/sitemap.xml")).text() });
}
let catalogue;

/** The API functions as Vercel serves them, with the same rewrites. */
const api = {
  name: "tooltrim-essai-api",
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, `http://localhost:${PORT}`);
      if (url.pathname === "/mcp-catalogue.json") {
        try { const body = JSON.stringify(await (catalogue ??= readCatalogue())); res.setHeader("Content-Type", "application/json"); return res.end(body); }
        catch (error) { catalogue = undefined; console.error(`catalogue: ${error.message}`); res.statusCode = 503; return res.end(); }
      }
      const target = new URL(rewritten.get(url.pathname) ?? url.pathname, url);
      const name = /^\/api\/([a-z][a-z0-9-]*)$/.exec(target.pathname)?.[1];
      if (!name) return next();
      req.query = Object.fromEntries([...url.searchParams, ...target.searchParams]);
      res.status = (code) => { res.statusCode = code; return res; };
      res.json = (body) => { res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(body)); return res; };
      res.send = (body) => { res.end(body); return res; };
      res.redirect = (code, to) => { res.statusCode = code; res.setHeader("Location", to); res.end(); return res; };
      try {
        const handler = await server.ssrLoadModule(`/api/${name}.ts`);
        // Vercel reads the body itself, except where the function asks for the raw stream.
        if (handler.config?.api?.bodyParser !== false && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
          const chunks = []; for await (const chunk of req) chunks.push(chunk);
          const text = Buffer.concat(chunks).toString("utf8");
          try { req.body = text ? JSON.parse(text) : undefined; } catch { req.body = text; }
        }
        await handler.default(req, res);
      } catch (error) { console.error(`${name}: ${error.message}`); if (!res.writableEnded) { res.statusCode = 500; res.end(); } }
    });
  },
};
const server = await createServer({ root: root.pathname, plugins: [api], cacheDir: new URL("vite/", folder).pathname, server: { port: PORT, strictPort: true, host: "localhost" } });
await server.listen();
console.log(`Essai ouvert : http://localhost:${PORT}/fr`);
