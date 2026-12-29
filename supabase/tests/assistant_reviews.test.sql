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
-- a: their own session (…81), two assistants (…91, …92). b: their own session.
insert into auth.sessions(id,user_id,oauth_client_id) values
 ('10000000-0000-0000-0000-000000000081','00000000-0000-0000-0000-000000000081',null),
 ('10000000-0000-0000-0000-000000000091','00000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000001'),
 ('10000000-0000-0000-0000-000000000092','00000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000002'),
 ('10000000-0000-0000-0000-000000000082','00000000-0000-0000-0000-000000000082',null);
create function assistant_test.add(p_slug text, p_body text default 'Handled the whole import without a hitch.', p_session int default 91, p_client int default 1) returns text language sql as $$
 select format('select public.add_assistant_review(%L,%L,%L,''tool'',%L,1,%L,''en'')','00000000-0000-0000-0000-000000000081',
  '10000000-0000-0000-0000-0000000000'||p_session,'20000000-0000-0000-0000-00000000000'||p_client,p_slug,p_body) $$;
create function assistant_test.run(statement text) returns void language plpgsql as $$ begin execute statement; end $$;
select assistant_test.ok(not has_function_privilege(r,'public.add_assistant_review(uuid,uuid,uuid,text,text,integer,text,text)','execute'),r||' cannot call the writer') from unnest(array['anon','authenticated']) r;
set local role service_role;

-- Off until the person turns it on; reading the stack does not turn it on.
select assistant_test.throws(assistant_test.add('notion'),'PT403','no right');
select public.set_assistant_rights('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000001',true,false);
select assistant_test.throws(assistant_test.add('notion'),'PT403','stack only');
select public.set_assistant_rights('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000001',false,true);
select assistant_test.throws(assistant_test.add('notion','Handled the whole import without a hitch.',92,2),'PT403','the right belongs to one assistant');
select assistant_test.throws(assistant_test.add('notion','Handled the whole import without a hitch.',81,1),'PT401','a person''s session is not an assistant');
select assistant_test.throws(assistant_test.add('notion',b),'PT400',b) from unnest(array['Short','See https://spam.example for more.','Write to someone@example.com for more.']) b;

-- One review, marked, outside the members' rating.
select public.save_item_review('00000000-0000-0000-0000-000000000082','10000000-0000-0000-0000-000000000082','tool','notion',5,'I use it every day for clients.','en');
select assistant_test.run(assistant_test.add('notion'));
select assistant_test.ok(r->>'count'='1' and r->>'average'='5.00' and r->'distribution'->>'1'='0' and r->'assistants'='{"count":1,"average":1.00}'::jsonb
  and r->'reviews'->0->>'writtenBy'='member' and r->'reviews'->1->>'writtenBy'='assistant','counted apart, listed after the members')
 from (select public.read_item_reviews('tool','notion',10,0) r) x;
select assistant_test.ok((public.list_item_reviews_for_moderation(10,0))->'reviews' @> '[{"writtenBy":"assistant"}]'::jsonb,'the back office sees who wrote it');

-- It never replaces: neither its own review nor the person's.
select assistant_test.throws(assistant_test.add('notion'),'PT409','one per tool');
select public.save_item_review('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','tool','figma',4,'Written by the person themselves.','en');
select assistant_test.throws(assistant_test.add('figma'),'PT409','the person''s review stands');
select assistant_test.ok((select rating=4 and assistant_client is null from public.item_reviews where item_slug='figma'),'untouched');
-- Deleted by the person: it does not come back.
select public.delete_item_review('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','tool','notion');
select assistant_test.throws(assistant_test.add('notion'),'PT409','not posted again after a removal');
-- Edited by the person: it is theirs.
select assistant_test.run(assistant_test.add('slack'));
select assistant_test.ok((public.save_item_review('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','tool','slack',3,'Now in my own words.','en'))->>'writtenBy'='member','taken over');
-- Three a day, twenty a month, whichever assistant writes.
select assistant_test.run(assistant_test.add('canva'));
select assistant_test.throws(assistant_test.add('miro'),'PT429','fourth of the day');
select public.set_assistant_rights('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000002',false,true);
select assistant_test.throws(assistant_test.add('miro','Handled the whole import without a hitch.',92,2),'PT429','another assistant shares the limit');
reset role;
update public.assistant_review_log set created_at=clock_timestamp()-interval '2 days';
insert into public.assistant_review_log(owner_id,item_kind,item_slug,created_at) select '00000000-0000-0000-0000-000000000081','tool','x'||n,clock_timestamp()-interval '3 days' from generate_series(1,16) n;
set local role service_role;
select assistant_test.run(assistant_test.add('miro'));
select assistant_test.throws(assistant_test.add('trello'),'PT429','twenty-first of the month');
-- The right taken back stops the next review; the account's own data never moved.
reset role; delete from public.assistant_review_log where item_slug like 'x%'; set local role service_role;
select public.set_assistant_rights('00000000-0000-0000-0000-000000000081','10000000-0000-0000-0000-000000000081','20000000-0000-0000-0000-000000000001',false,false);
select assistant_test.throws(assistant_test.add('trello'),'PT403','right taken back');
select assistant_test.ok(not exists(select from public.stack_snapshots where owner_id='00000000-0000-0000-0000-000000000081'),'the stack was not touched');
reset role;
rollback;
