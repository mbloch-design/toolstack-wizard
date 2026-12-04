-- Avis des membres (04/12/2026) : une note de 1 à 5 et un texte, sur une fiche outil, skill ou serveur MCP.
-- Additif : aucune table existante n'est modifiée. Un avis par compte et par fiche, modifiable.
-- Comme pour Ma stack, seul service_role lit et écrit ; l'API vérifie la session avant chaque écriture.
-- Un compte supprimé emporte ses avis (profiles -> auth.users en cascade).
create table public.item_reviews (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  item_kind text not null check (item_kind in ('tool','skill','mcp')),
  item_slug text not null check (item_slug ~ '^[a-z0-9][a-z0-9-]{0,119}$'),
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 2000),
  lang text not null check (lang in ('fr','en')),
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  -- Masqué depuis le back-office : l'avis sort de la moyenne et de la liste, son auteur le voit encore.
  hidden_at timestamptz,
  unique (owner_id, item_kind, item_slug)
);
create index item_reviews_item_idx on public.item_reviews (item_kind, item_slug, updated_at desc) where hidden_at is null;
create index item_reviews_recent_idx on public.item_reviews (updated_at desc);
alter table public.item_reviews enable row level security;
revoke all on public.item_reviews from public, anon, authenticated;
grant select, insert, update, delete on public.item_reviews to service_role;

-- Un avis tel que la page le montre. L'auteur : son nom choisi et son avatar, jamais son e-mail.
create function public._item_review_json(r public.item_reviews, p public.profiles) returns jsonb
language sql stable security invoker set search_path = pg_catalog as $$
 select jsonb_build_object('id',r.id,'rating',r.rating,'body',r.body,'lang',r.lang,
   'createdAt',r.created_at,'updatedAt',r.updated_at,'hidden',r.hidden_at is not null,
   'author',jsonb_build_object('name',p.display_name,'avatarUrl',p.avatar_url))
$$;

-- Public : la note moyenne, la répartition par étoiles et une page d'avis visibles, les plus récents d'abord.
create function public.read_item_reviews(p_kind text, p_slug text, p_limit integer, p_offset integer) returns jsonb
language plpgsql stable security invoker set search_path = pg_catalog as $$
declare summary jsonb; items jsonb;
begin
 if p_kind is null or p_kind not in ('tool','skill','mcp') or p_slug is null or p_slug !~ '^[a-z0-9][a-z0-9-]{0,119}$'
   or p_limit is null or p_limit < 1 or p_limit > 50 or p_offset is null or p_offset < 0 or p_offset > 10000 then
   raise sqlstate 'PT400' using message='INVALID_REVIEWS_QUERY'; end if;
 select jsonb_build_object('count',count(*),'average',round(avg(r.rating)::numeric,2),
   'distribution',jsonb_build_object('1',count(*) filter (where r.rating=1),'2',count(*) filter (where r.rating=2),
     '3',count(*) filter (where r.rating=3),'4',count(*) filter (where r.rating=4),'5',count(*) filter (where r.rating=5)))
 into summary
 from public.item_reviews r join public.profiles p on p.id=r.owner_id
 where r.item_kind=p_kind and r.item_slug=p_slug and r.hidden_at is null and p.account_status='active';
 select coalesce(jsonb_agg(public._item_review_json(x.r,x.p) order by (x.r).updated_at desc, (x.r).id),'[]'::jsonb) into items
 from (select r, p from public.item_reviews r join public.profiles p on p.id=r.owner_id
   where r.item_kind=p_kind and r.item_slug=p_slug and r.hidden_at is null and p.account_status='active'
   order by r.updated_at desc, r.id limit p_limit offset p_offset) x;
 return summary || jsonb_build_object('reviews',items);
end $$;

-- L'avis du membre connecté sur cette fiche (même masqué), ou null.
create function public.read_my_item_review(p_owner uuid, p_session uuid, p_kind text, p_slug text) returns jsonb
language plpgsql security invoker set search_path = pg_catalog as $$
declare result jsonb;
begin
 perform public.require_account_session(p_owner,p_session);
 select public._item_review_json(r,p) into result from public.item_reviews r join public.profiles p on p.id=r.owner_id
 where r.owner_id=p_owner and r.item_kind=p_kind and r.item_slug=p_slug;
 return result;
end $$;

-- Écrire ou modifier son avis. Un avis masqué le reste après modification : seul le back-office le rétablit.
create function public.save_item_review(p_owner uuid, p_session uuid, p_kind text, p_slug text, p_rating integer, p_body text, p_lang text) returns jsonb
language plpgsql security invoker set search_path = pg_catalog as $$
declare body text;
 trim_chars constant text := E' \t\n\r\f\013' || U&'\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF';
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,478321));
 perform public.require_account_session(p_owner,p_session);
 if exists(select from public.profiles where id=p_owner and account_status='deleting') then
  raise sqlstate 'PT409' using message='ACCOUNT_DELETING'; end if;
 body := btrim(p_body,trim_chars);
 -- Retours à la ligne et tabulations admis ; les autres caractères de contrôle, non.
 if p_kind is null or p_kind not in ('tool','skill','mcp') or p_slug is null or p_slug !~ '^[a-z0-9][a-z0-9-]{0,119}$'
   or p_rating is null or p_rating < 1 or p_rating > 5 or p_lang is null or p_lang not in ('fr','en')
   or body is null or char_length(body) < 10 or char_length(body) > 2000
   or body ~ U&'[\0001-\0008\000B\000C\000E-\001F\007F-\009F]' then
  raise sqlstate 'PT400' using message='INVALID_REVIEW'; end if;
 insert into public.item_reviews(owner_id,item_kind,item_slug,rating,body,lang)
 values(p_owner,p_kind,p_slug,p_rating,body,p_lang)
 on conflict (owner_id,item_kind,item_slug) do update
 set rating=excluded.rating, body=excluded.body, lang=excluded.lang, updated_at=clock_timestamp();
 return public.read_my_item_review(p_owner,p_session,p_kind,p_slug);
end $$;

create function public.delete_item_review(p_owner uuid, p_session uuid, p_kind text, p_slug text) returns boolean
language plpgsql security invoker set search_path = pg_catalog as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,478321));
 perform public.require_account_session(p_owner,p_session);
 delete from public.item_reviews where owner_id=p_owner and item_kind=p_kind and item_slug=p_slug;
 return found;
end $$;

-- Back-office (l'API vérifie la liste BACKOFFICE_ADMIN_EMAILS avant l'appel) : les derniers avis, masqués compris.
create function public.list_item_reviews_for_moderation(p_limit integer, p_offset integer) returns jsonb
language plpgsql stable security invoker set search_path = pg_catalog as $$
declare items jsonb; total bigint;
begin
 if p_limit is null or p_limit < 1 or p_limit > 100 or p_offset is null or p_offset < 0 or p_offset > 100000 then
   raise sqlstate 'PT400' using message='INVALID_REVIEWS_QUERY'; end if;
 select count(*) into total from public.item_reviews;
 select coalesce(jsonb_agg(public._item_review_json(x.r,x.p) || jsonb_build_object('kind',(x.r).item_kind,'slug',(x.r).item_slug)
   order by (x.r).updated_at desc, (x.r).id),'[]'::jsonb) into items
 from (select r, p from public.item_reviews r join public.profiles p on p.id=r.owner_id
   order by r.updated_at desc, r.id limit p_limit offset p_offset) x;
 return jsonb_build_object('total',total,'reviews',items);
end $$;

create function public.set_item_review_hidden(p_id uuid, p_hidden boolean) returns boolean
language plpgsql security invoker set search_path = pg_catalog as $$
begin
 if p_id is null or p_hidden is null then raise sqlstate 'PT400' using message='INVALID_REVIEW_MODERATION'; end if;
 update public.item_reviews set hidden_at=case when p_hidden then coalesce(hidden_at,clock_timestamp()) else null end where id=p_id;
 return found;
end $$;

revoke all on function public._item_review_json(public.item_reviews,public.profiles),
 public.read_item_reviews(text,text,integer,integer), public.read_my_item_review(uuid,uuid,text,text),
 public.save_item_review(uuid,uuid,text,text,integer,text,text), public.delete_item_review(uuid,uuid,text,text),
 public.list_item_reviews_for_moderation(integer,integer), public.set_item_review_hidden(uuid,boolean)
 from public, anon, authenticated;
grant execute on function public._item_review_json(public.item_reviews,public.profiles),
 public.read_item_reviews(text,text,integer,integer), public.read_my_item_review(uuid,uuid,text,text),
 public.save_item_review(uuid,uuid,text,text,integer,text,text), public.delete_item_review(uuid,uuid,text,text),
 public.list_item_reviews_for_moderation(integer,integer), public.set_item_review_hidden(uuid,boolean)
 to service_role;
