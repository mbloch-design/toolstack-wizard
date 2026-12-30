import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';

// Alertes de Ma stack : la migration, ses garde-fous et son retour arrière, sur un PostgreSQL éphémère. Aucun envoi.
const db = new PGlite();
const sql = async (path) => db.exec(await readFile(new URL(`../supabase/${path}`, import.meta.url), 'utf8'));
const one = async (query, args = []) => Object.values((await db.query(query, args)).rows[0])[0];
const id = (n) => `00000000-0000-0000-0000-0000000000${n}`, session = (n) => `10000000-0000-0000-0000-0000000000${n}`;
const state = JSON.stringify({ version: 4, selection: { version: 3, needs: [], toolEntries: [], pinnedToolSlugs: [] }, billing: { paid: [], reviewed: [], choices: {} }, decisions: {}, renewals: { notion: { date: '2027-01-03', repeat: 'yearly' } } });
try {
  await sql('tests/accounts-auth.fixture.sql');
  await sql('migrations/20260825124355_ma_stack_account_sync.sql');
  await sql('tests/accounts-contributions.fixture.sql');
  const migrations = (await readdir(new URL('../supabase/migrations/', import.meta.url))).sort();
  for (const suffix of ['_personal_stack_v4.sql', '_personal_account_deletion.sql', '_account_profile_settings.sql', '_personal_stack_usage.sql', '_personal_stack_onboarding.sql', '_stack_alerts.sql']) {
    for (const file of migrations.filter((name) => name.endsWith(suffix))) await sql(`migrations/${file}`);
  }
  for (const [n, confirmed] of [[81, true], [82, true], [83, false]]) {
    await db.query('insert into auth.users(id,email,email_confirmed_at) values ($1,$2,$3)', [id(n), `${n}@example.invalid`, confirmed ? '2026-12-01' : null]);
    await db.query('insert into auth.sessions(id,user_id) values ($1,$2)', [session(n), id(n)]);
  }
  await db.exec('set role service_role');
  const enable = (n, on = true) => one('select public.set_stack_alerts($1,$2,$3,$4)', [id(n), session(n), on, 'fr']);
  const list = () => one('select public.list_stack_alert_recipients(null,100)');
  const claim = (n, keys) => one('select public.claim_stack_alerts($1,$2)', [id(n), keys]);
  // The dates written by the person pass the existing stack validator: no change to it is needed.
  for (const n of [81, 82, 83]) { assert.equal(await one('select public.read_stack_alerts($1,$2)', [id(n), session(n)]), false); await db.query('select public.save_personal_stack($1,$2,0,$3)', [id(n), session(n), state]); }
  assert.deepEqual(await list(), [], 'nobody is subscribed by default');
  assert.equal(await enable(81), true); assert.equal(await enable(82), true); assert.equal(await enable(83), true);
  const rows = await list();
  assert.deepEqual(rows.map((row) => row.email), ['81@example.invalid', '82@example.invalid'], 'confirmed addresses only');
  assert.equal(rows[0].state.renewals.notion.date, '2027-01-03');
  await assert.rejects(one('select public.set_stack_alerts($1,$2,true,$3)', [id(81), session(82), 'fr']), { code: 'PT401' });
  assert.deepEqual((await claim(81, ['a', 'b', 'a'])).sort(), ['a', 'b']);
  assert.deepEqual(await claim(81, ['a', 'c']), ['c'], 'one line, one message');
  await db.query('select public.release_stack_alerts($1,$2)', [id(81), ['c']]); assert.deepEqual(await claim(81, ['c']), ['c']);
  await db.query('select public.stop_stack_alerts($1)', [rows[0].token]);
  assert.deepEqual((await list()).map((row) => row.owner), [id(82)], 'the link stops its own person only');
  assert.deepEqual(await claim(81, ['z']), [], 'nothing is sent after a stop');
  assert.equal(await enable(82, false), false); assert.deepEqual(await list(), []);
  await db.exec('reset role');
  await db.query('delete from auth.users where id=$1', [id(81)]);
  assert.equal(await one('select count(*)::int from public.stack_alerts_sent where owner_id=$1', [id(81)]), 0, 'a deleted account leaves nothing');
  for (const role of ['anon', 'authenticated']) {
    for (const table of ['stack_alerts', 'stack_alerts_sent']) assert.equal(await one("select has_table_privilege($1,$2,'SELECT')", [role, `public.${table}`]), false);
    for (const signature of ['read_stack_alerts(uuid,uuid)', 'set_stack_alerts(uuid,uuid,boolean,text)', 'stop_stack_alerts(uuid)', 'list_stack_alert_recipients(uuid,integer)', 'claim_stack_alerts(uuid,text[])', 'release_stack_alerts(uuid,text[])'])
      assert.equal(await one("select has_function_privilege($1,$2,'EXECUTE')", [role, `public.${signature}`]), false);
  }
  const before = (await db.query('select * from public.stack_snapshots order by owner_id')).rows;
  await sql('rollback/20261229170000_stack_alerts.sql');
  assert.equal(await one("select to_regclass('public.stack_alerts')"), null);
  assert.deepEqual((await db.query('select * from public.stack_snapshots order by owner_id')).rows, before);
  console.log('PASS stack alerts SQL assertions + rollback keeps the stacks (ephemeral PostgreSQL)');
} catch (error) {
  console.error(`FAIL ${error.code ?? ''}: ${error.message}`); process.exitCode = 1;
} finally { await db.close(); }
