-- Local integration only (PGlite). Every fixture is rolled back.
begin;
create schema assistant_test;
create function assistant_test.ok(value boolean, label text) returns void language plpgsql as $$
begin if value is distinct from true then raise exception 'ASSERTION FAILED: %',label; end if; end $$;
create function assistant_test.throws(statement text, expected text, label text) returns void language plpgsql as $$
begin
 begin execute statement;
 exception when others then
  if sqlstate=expected then return; end if;
  raise exception 'ASSERTION FAILED: % expected %, got % (%)',label,expected,sqlstate,sqlerrm;
 end;
 raise exception 'ASSERTION FAILED: %: no error',label;
end $$;
grant usage on schema assistant_test to anon,authenticated,service_role;
grant execute on all functions in schema assistant_test to anon,authenticated,service_role;
insert into auth.users(id,email) values ('00000000-0000-0000-0000-000000000081','a@example.invalid'),('00000000-0000-0000-0000-000000000082','b@example.invalid');
-- a: a person's session (…81) and an assistant's (…91). b: a person's session.
insert into auth.sessions(id,user_id,oauth_client_id) values
 ('10000000-0000-0000-0000-000000000081','00000000-0000-0000-0000-000000000081',null),
 ('10000000-0000-0000-0000-000000000091','00000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000001'),
 ('10000000-0000-0000-0000-000000000082','00000000-0000-0000-0000-000000000082',null);
select set_config('test.state','{"version":4,"selection":{"version":3,"needs":[],"toolEntries":[],"pinnedToolSlugs":["notion"]},"billing":{"paid":[],"reviewed":[],"choices":{}},"decisions":{},"usage":{},"trade":"dev","dailyRate":{"amount":500,"currency":"EUR"}}',true);

-- A token in hand gives nothing straight at the database: neither the tables nor the functions.
select assistant_test.ok(not has_table_privilege(r,t,p),r||' has no '||p||' on '||t)
 from unnest(array['anon','authenticated']) r, unnest(array['public.stack_snapshots','public.profiles','public.item_reviews','public.assistant_rights','public.assistant_review_log']) t, unnest(array['select','insert','update','delete']) p;
select assistant_test.ok(not has_function_privilege(r,'public.read_stack_for_assistant(uuid,uuid,uuid)','execute'),r||' cannot call the reader') from unnest(array['anon','authenticated']) r;
select assistant_test.ok((select provolatile='s' and not prosecdef and proconfig=array['search_path=pg_catalog'] from pg_proc where proname='read_stack_for_assistant'),'the reader is stable, invoker, fixed search path');

set local role service_role;
select public.save_personal_stack('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081',0,current_setting('test.state')::jsonb);

-- The assistant's session is refused by every function of the account.
select assistant_test.throws(format('select public.%s',call),'PT401',call) from unnest(array[
 'require_account_session(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'')',
 'read_personal_stack(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'')',
 'save_personal_stack(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',1,current_setting(''test.state'')::jsonb)',
 'begin_personal_account_deletion(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'')',
 'personal_account_has_contributions(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'')',
 'read_personal_profile(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'')',
 'update_personal_profile(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''Robot'')',
 'import_personal_oauth_profile(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''google'',''Robot'',null,null)',
 'accounts_dashboard(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''{}''::jsonb)',
 'list_assistant_rights(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'')',
 'set_assistant_rights(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''20000000-0000-0000-0000-000000000001'',true,true)',
 'read_my_item_review(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''tool'',''notion'')',
 'save_item_review(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''tool'',''notion'',5,''Un avis de robot.'',''fr'')',
 'delete_item_review(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''tool'',''notion'')'
]) call;

-- Connected is not allowed: without the person's choice it reads nothing, and writing reviews does not open the stack.
select assistant_test.throws('select public.read_stack_for_assistant(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''20000000-0000-0000-0000-000000000001'')','PT403','no right yet');
select public.set_assistant_rights('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000001',false,true);
select assistant_test.throws('select public.read_stack_for_assistant(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''20000000-0000-0000-0000-000000000001'')','PT403','reviews only');
select public.set_assistant_rights('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000001',true,false);

-- Its one door: the stack, without the day rate.
select assistant_test.ok(r->'state'->'selection'->'pinnedToolSlugs'='["notion"]'::jsonb and not (r->'state' ? 'dailyRate') and r->'state'->>'trade'='dev','reads the stack without the day rate')
 from (select public.read_stack_for_assistant('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000091','20000000-0000-0000-0000-000000000001') r) x;
select assistant_test.throws('select public.read_stack_for_assistant(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''20000000-0000-0000-0000-000000000002'')','PT401','another client');
select assistant_test.throws('select public.read_stack_for_assistant(''00000000-0000-0000-0000-000000000082'',''10000000-0000-0000-0000-000000000091'',''20000000-0000-0000-0000-000000000001'')','PT401','another person');
select assistant_test.throws('select public.read_stack_for_assistant(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000081'',''20000000-0000-0000-0000-000000000001'')','PT401','the person''s own session');
select assistant_test.ok((select revision=1 from public.stack_snapshots where owner_id='00000000-0000-0000-0000-000000000081'),'nothing was written');
reset role;

-- Taking the access back deletes the session (Supabase): refused at once.
delete from auth.sessions where id='10000000-0000-0000-0000-000000000091';
set local role service_role;
select assistant_test.throws('select public.read_stack_for_assistant(''00000000-0000-0000-0000-000000000081'',''10000000-0000-0000-0000-000000000091'',''20000000-0000-0000-0000-000000000001'')','PT401','access taken back');
select assistant_test.ok(public.read_personal_stack('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081') is not null,'the person still reads their stack');
reset role;
rollback;
