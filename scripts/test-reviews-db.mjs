import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';

// Avis des membres : la migration, ses garde-fous et son retour arrière, sur un PostgreSQL éphémère.
// Auth est simulé par la fixture locale : ni OAuth, ni JWT, ni PostgREST ne sont testés ici.
const db = new PGlite();
const sql = async (path) => db.exec(await readFile(new URL(`../supabase/${path}`, import.meta.url), 'utf8'));
try {
  await sql('tests/accounts-auth.fixture.sql');
  await sql('migrations/20260825124355_ma_stack_account_sync.sql');
  await sql('tests/accounts-contributions.fixture.sql');
  const migrations = (await readdir(new URL('../supabase/migrations/', import.meta.url))).sort();
  for (const suffix of ['_personal_stack_v4.sql', '_personal_account_deletion.sql', '_account_profile_settings.sql', '_account_oauth_profile.sql', '_item_reviews.sql']) {
    for (const file of migrations.filter((name) => name.endsWith(suffix))) await sql(`migrations/${file}`);
  }
  await sql('tests/item_reviews.test.sql');
  for (const role of ['anon', 'authenticated']) {
    for (const signature of ['public.read_item_reviews(text,text,integer,integer)', 'public.save_item_review(uuid,uuid,text,text,integer,text,text)', 'public.set_item_review_hidden(uuid,boolean)']) {
      assert.equal((await db.query("select has_function_privilege($1,$2,'EXECUTE') as allowed", [role, signature])).rows[0].allowed, false);
    }
  }
  // The rollback removes the reviews only: profiles and Auth stay as they were.
  await db.exec("insert into auth.users(id) values ('00000000-0000-0000-0000-000000000077'); insert into public.profiles(id,display_name) values ('00000000-0000-0000-0000-000000000077','Kept')");
  const profiles = (await db.query('select * from public.profiles order by id')).rows;
  await sql('rollback/20261204100000_item_reviews.sql');
  assert.equal((await db.query("select to_regclass('public.item_reviews') as t")).rows[0].t, null);
  assert.deepEqual((await db.query('select * from public.profiles order by id')).rows, profiles);
  console.log('PASS item reviews SQL assertions + rollback keeps profiles (ephemeral PostgreSQL)');
} catch (error) {
  console.error(`FAIL ${error.code ?? ''}: ${error.message}`);
  if (error.where) console.error(error.where);
  process.exitCode = 1;
} finally {
  await db.close();
}
