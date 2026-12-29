import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';

// « Inclure Ma stack » : un assistant lit la stack ou ajoute un avis selon l'accord donné, et rien d'autre. PostgreSQL éphémère, jamais relié à Supabase.
// Auth est simulé par la fixture locale : ni OAuth, ni JWT, ni PostgREST ne sont testés ici.
const db = new PGlite();
const sql = async (path) => db.exec(await readFile(new URL(`../supabase/${path}`, import.meta.url), 'utf8'));
try {
  await sql('tests/accounts-auth.fixture.sql');
  await sql('migrations/20260825124355_ma_stack_account_sync.sql');
  await sql('tests/accounts-contributions.fixture.sql');
  const migrations = (await readdir(new URL('../supabase/migrations/', import.meta.url))).sort().filter((name) => name > '20261019');
  for (const file of migrations) await sql(`migrations/${file}`);
  // Aucune fonction du compte ne doit contourner le contrôle : toutes celles qui reçoivent une session l'appellent.
  const loose = (await db.query(`select proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and 'p_session'=any(p.proargnames) and p.prosrc not like '%require_account_session(%' and p.proname<>'require_account_session' order by 1`)).rows;
  // Trois exceptions, les portes de l'assistant : lire ses droits, lire la stack, ajouter un avis.
  assert.deepEqual(loose.map((row) => row.proname), ['add_assistant_review', 'read_assistant_rights', 'read_stack_for_assistant']);
  await sql('tests/assistant_stack_read.test.sql');
  await sql('tests/assistant_reviews.test.sql');
  // Les avis des membres se comportent comme avant.
  await sql('tests/item_reviews.test.sql');
  await sql('rollback/20261229160000_assistant_reviews.sql');
  assert.equal((await db.query("select to_regprocedure('public.add_assistant_review(uuid,uuid,uuid,text,text,integer,text,text)') as f")).rows[0].f, null);
  await sql('rollback/20261229150000_assistant_stack_read.sql');
  assert.equal((await db.query("select to_regprocedure('public.read_stack_for_assistant(uuid,uuid,uuid)') as f")).rows[0].f, null);
  assert.match((await db.query("select prosrc from pg_proc where proname='require_account_session'")).rows[0].prosrc, /oauth_client_id is null/);
  console.log('PASS assistant: stack read and review add, each with its own right; every account function refuses it (ephemeral PostgreSQL)');
} catch (error) {
  console.error(`FAIL ${error.code ?? ''}: ${error.message}`);
  if (error.where) console.error(error.where);
  process.exitCode = 1;
} finally {
  await db.close();
}
