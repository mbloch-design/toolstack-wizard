-- Local integration only (PGlite). Every fixture is rolled back.
begin;
create schema reviews_test;
create function reviews_test.ok(value boolean, label text) returns void language plpgsql as $$
begin if value is distinct from true then raise exception 'ASSERTION FAILED: %',label; end if; end $$;
create function reviews_test.throws(statement text, expected text, label text) returns void language plpgsql as $$
begin
 begin execute statement;
 exception when others then
  if sqlstate=expected then return; end if;
  raise exception 'ASSERTION FAILED: % expected %, got % (%)',label,expected,sqlstate,sqlerrm;
 end;
 raise exception 'ASSERTION FAILED: %: no error',label;
end $$;
grant usage on schema reviews_test to anon,authenticated,service_role;
grant execute on all functions in schema reviews_test to anon,authenticated,service_role;
select reviews_test.ok(not exists(select from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'
  and p.proname in ('read_item_reviews','read_my_item_review','save_item_review','delete_item_review','list_item_reviews_for_moderation','set_item_review_hidden','_item_review_json')
  and (p.prosecdef or p.proconfig is distinct from array['search_path=pg_catalog'])),'invoker and fixed search path');
select set_config('test.ra','00000000-0000-0000-0000-000000000071',true);
select set_config('test.rb','00000000-0000-0000-0000-000000000072',true);
select set_config('test.rsa','10000000-0000-0000-0000-000000000071',true);
select set_config('test.rsb','10000000-0000-0000-0000-000000000072',true);
insert into auth.users(id,email) values (current_setting('test.ra')::uuid,'ra@example.invalid'),(current_setting('test.rb')::uuid,'rb@example.invalid');
insert into auth.sessions(id,user_id) values (current_setting('test.rsa')::uuid,current_setting('test.ra')::uuid),(current_setting('test.rsb')::uuid,current_setting('test.rb')::uuid);
insert into public.profiles(id,display_name) values (current_setting('test.ra')::uuid,'Alice'),(current_setting('test.rb')::uuid,null);

-- Clients never reach the table or the functions directly.
set local role anon;
select reviews_test.throws('select * from public.item_reviews','42501','anon cannot read the table');
select reviews_test.throws('select public.read_item_reviews(''tool'',''notion'',10,0)','42501','anon cannot call the reader');
reset role;
set local role authenticated;
select reviews_test.throws('insert into public.item_reviews(owner_id,item_kind,item_slug,rating,body,lang) values(current_setting(''test.ra'')::uuid,''tool'',''notion'',5,''forged review'',''fr'')','42501','authenticated cannot write the table');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''notion'',5,''forged review'',''fr'')','42501','authenticated cannot call the writer');
reset role;
set local role service_role;

-- Writing needs a live session of the owner.
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsb'')::uuid,''tool'',''notion'',5,''Une session étrangère'',''fr'')','PT401','foreign session refused');
-- Validation.
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''notion'',6,''Six étoiles, non'',''fr'')','PT400','rating above 5');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''notion'',0,''Zéro étoile, non'',''fr'')','PT400','rating below 1');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''notion'',4,''   court   '',''fr'')','PT400','body under 10 characters once trimmed');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''notion'',4,repeat(''x'',2001),''fr'')','PT400','body over 2000');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''page'',''notion'',4,''Mauvais type de fiche'',''fr'')','PT400','unknown kind');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''../etc'',4,''Mauvais identifiant'',''fr'')','PT400','slug shape');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''notion'',4,E''Un caractère \u0007 caché'',''fr'')','PT400','control character');

-- One review per account and sheet; the second save edits it.
select reviews_test.ok((public.save_item_review(current_setting('test.ra')::uuid,current_setting('test.rsa')::uuid,'tool','notion',3,E'  Bien pour les notes,\nlent sur mobile.  ','fr'))->>'body'=E'Bien pour les notes,\nlent sur mobile.','trimmed, line breaks kept');
select reviews_test.ok((public.save_item_review(current_setting('test.ra')::uuid,current_setting('test.rsa')::uuid,'tool','notion',4,'Finalement très bien, même sur mobile.','fr'))->>'rating'='4','second save edits');
select reviews_test.ok((select count(*) from public.item_reviews where owner_id=current_setting('test.ra')::uuid)=1,'still one review');
select public.save_item_review(current_setting('test.rb')::uuid,current_setting('test.rsb')::uuid,'tool','notion',2,'Too heavy for what I need.','en');
select public.save_item_review(current_setting('test.rb')::uuid,current_setting('test.rsb')::uuid,'mcp','notion-mcp',5,'Plugs in at once, works well.','en');

-- Public summary: average, distribution, the author's chosen name only.
select reviews_test.ok((public.read_item_reviews('tool','notion',10,0))->>'count'='2','two reviews');
select reviews_test.ok((public.read_item_reviews('tool','notion',10,0))->>'average'='3.00','average 3');
select reviews_test.ok((public.read_item_reviews('tool','notion',10,0))->'distribution'='{"1":0,"2":1,"3":0,"4":1,"5":0}'::jsonb,'distribution');
select reviews_test.ok(jsonb_array_length((public.read_item_reviews('tool','notion',1,0))->'reviews')=1,'limit');
select reviews_test.ok(position('example.invalid' in (public.read_item_reviews('tool','notion',10,0))::text)=0,'never an email');
select reviews_test.ok((public.read_item_reviews('mcp','notion-mcp',10,0))->>'count'='1','kinds are separate');
select reviews_test.ok((public.read_item_reviews('skill','nothing-here',10,0))->>'count'='0' and (public.read_item_reviews('skill','nothing-here',10,0))->'reviews'='[]'::jsonb,'empty sheet');
select reviews_test.throws('select public.read_item_reviews(''tool'',''notion'',51,0)','PT400','page size capped');

-- Moderation: a hidden review leaves the average and the list; its author still sees it.
select reviews_test.ok(public.set_item_review_hidden((select id from public.item_reviews where owner_id=current_setting('test.rb')::uuid and item_kind='tool'),true),'hide');
select reviews_test.ok((public.read_item_reviews('tool','notion',10,0))->>'count'='1','hidden leaves the count');
select reviews_test.ok((public.read_my_item_review(current_setting('test.rb')::uuid,current_setting('test.rsb')::uuid,'tool','notion'))->>'hidden'='true','author sees it hidden');
select public.save_item_review(current_setting('test.rb')::uuid,current_setting('test.rsb')::uuid,'tool','notion',5,'Edited to get back in the list.','en');
select reviews_test.ok((public.read_item_reviews('tool','notion',10,0))->>'count'='1','editing does not unhide');
select reviews_test.ok((public.list_item_reviews_for_moderation(10,0))->>'total'='3','moderation lists hidden ones too');
select reviews_test.ok(public.set_item_review_hidden((select id from public.item_reviews where owner_id=current_setting('test.rb')::uuid and item_kind='tool'),false),'unhide');
select reviews_test.ok((public.read_item_reviews('tool','notion',10,0))->>'count'='2','back in');

-- An account being deleted leaves the public list; deleting the account removes its reviews.
update public.profiles set account_status='deleting' where id=current_setting('test.ra')::uuid;
select reviews_test.ok((public.read_item_reviews('tool','notion',10,0))->>'count'='1','deleting account hidden');
select reviews_test.throws('select public.save_item_review(current_setting(''test.ra'')::uuid,current_setting(''test.rsa'')::uuid,''tool'',''figma'',4,''Pendant la suppression'',''fr'')','PT409','no write while deleting');
reset role;
delete from auth.users where id=current_setting('test.ra')::uuid;
select reviews_test.ok(not exists(select from public.item_reviews where owner_id=current_setting('test.ra')::uuid),'account deletion removes reviews');
set local role service_role;
select reviews_test.ok(public.delete_item_review(current_setting('test.rb')::uuid,current_setting('test.rsb')::uuid,'mcp','notion-mcp'),'author deletes');
select reviews_test.ok((public.read_item_reviews('mcp','notion-mcp',10,0))->>'count'='0','gone');
reset role;
rollback;
