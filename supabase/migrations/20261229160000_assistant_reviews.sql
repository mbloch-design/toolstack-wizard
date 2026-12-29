-- Un assistant ajoute un avis au nom de la personne (29/12/2026, choix de Michael : publié sans relecture, avec la mention).
-- Après 20261229150000_assistant_stack_read.sql et 20261204100000_item_reviews.sql. Additif : les avis existants restent ceux de membres.
alter table public.item_reviews add column assistant_client uuid;
comment on column public.item_reviews.assistant_client is 'L''assistant qui a écrit l''avis. Vide : écrit par le membre.';

-- Ce qu'un assistant a déjà publié. La ligne reste si le membre supprime l'avis : l'assistant ne le remet pas, et la limite tient.
create table public.assistant_review_log (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  item_kind text not null,
  item_slug text not null,
  created_at timestamptz not null default clock_timestamp(),
  primary key (owner_id, item_kind, item_slug)
);
alter table public.assistant_review_log enable row level security;
revoke all on public.assistant_review_log from public, anon, authenticated;
grant select, insert on public.assistant_review_log to service_role;

create or replace function public._item_review_json(r public.item_reviews, p public.profiles) returns jsonb
language sql stable security invoker set search_path = pg_catalog as $$
 select jsonb_build_object('id',r.id,'rating',r.rating,'body',r.body,'lang',r.lang,
   'createdAt',r.created_at,'updatedAt',r.updated_at,'hidden',r.hidden_at is not null,
   'writtenBy',case when r.assistant_client is null then 'member' else 'assistant' end,
   'author',jsonb_build_object('name',p.display_name,'avatarUrl',p.avatar_url))
$$;

-- La note, la répartition et leur nombre ne comptent que les membres. Les avis d'assistants ont leur propre compte,
-- et viennent après ceux des membres dans la liste.
create or replace function public.read_item_reviews(p_kind text, p_slug text, p_limit integer, p_offset integer) returns jsonb
language plpgsql stable security invoker set search_path = pg_catalog as $$
declare summary jsonb; items jsonb;
begin
 if p_kind is null or p_kind not in ('tool','skill','mcp') or p_slug is null or p_slug !~ '^[a-z0-9][a-z0-9-]{0,119}$'
   or p_limit is null or p_limit < 1 or p_limit > 50 or p_offset is null or p_offset < 0 or p_offset > 10000 then
   raise sqlstate 'PT400' using message='INVALID_REVIEWS_QUERY'; end if;
 select jsonb_build_object('count',count(*) filter (where r.assistant_client is null),
   'average',round((avg(r.rating) filter (where r.assistant_client is null))::numeric,2),
   'distribution',jsonb_build_object('1',count(*) filter (where r.rating=1 and r.assistant_client is null),'2',count(*) filter (where r.rating=2 and r.assistant_client is null),
     '3',count(*) filter (where r.rating=3 and r.assistant_client is null),'4',count(*) filter (where r.rating=4 and r.assistant_client is null),'5',count(*) filter (where r.rating=5 and r.assistant_client is null)),
   'assistants',jsonb_build_object('count',count(*) filter (where r.assistant_client is not null),
     'average',round((avg(r.rating) filter (where r.assistant_client is not null))::numeric,2)))
 into summary
 from public.item_reviews r join public.profiles p on p.id=r.owner_id
 where r.item_kind=p_kind and r.item_slug=p_slug and r.hidden_at is null and p.account_status='active';
 select coalesce(jsonb_agg(public._item_review_json(x.r,x.p) order by ((x.r).assistant_client is not null), (x.r).updated_at desc, (x.r).id),'[]'::jsonb) into items
 from (select r, p from public.item_reviews r join public.profiles p on p.id=r.owner_id
   where r.item_kind=p_kind and r.item_slug=p_slug and r.hidden_at is null and p.account_status='active'
   order by (r.assistant_client is not null), r.updated_at desc, r.id limit p_limit offset p_offset) x;
 return summary || jsonb_build_object('reviews',items);
end $$;

-- Les règles d'un avis, les mêmes pour un membre et pour un assistant. Rend le texte nettoyé.
create function public._clean_item_review(p_kind text, p_slug text, p_rating integer, p_body text, p_lang text) returns text
language plpgsql immutable security invoker set search_path = pg_catalog as $$
declare body text;
 trim_chars constant text := E' \t\n\r\f\013' || U&'\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF';
begin
 body := btrim(p_body,trim_chars);
 -- Retours à la ligne et tabulations admis ; les autres caractères de contrôle, non.
 if p_kind is null or p_kind not in ('tool','skill','mcp') or p_slug is null or p_slug !~ '^[a-z0-9][a-z0-9-]{0,119}$'
   or p_rating is null or p_rating < 1 or p_rating > 5 or p_lang is null or p_lang not in ('fr','en')
   or body is null or char_length(body) < 10 or char_length(body) > 2000
   or body ~ U&'[\0001-\0008\000B\000C\000E-\001F\007F-\009F]' then
  raise sqlstate 'PT400' using message='INVALID_REVIEW'; end if;
 return body;
end $$;

-- Le membre qui modifie l'avis de son assistant le reprend à son compte : la mention part, sa note compte.
create or replace function public.save_item_review(p_owner uuid, p_session uuid, p_kind text, p_slug text, p_rating integer, p_body text, p_lang text) returns jsonb
language plpgsql security invoker set search_path = pg_catalog as $$
declare body text;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,478321));
 perform public.require_account_session(p_owner,p_session);
 if exists(select from public.profiles where id=p_owner and account_status='deleting') then
  raise sqlstate 'PT409' using message='ACCOUNT_DELETING'; end if;
 body := public._clean_item_review(p_kind,p_slug,p_rating,p_body,p_lang);
 insert into public.item_reviews(owner_id,item_kind,item_slug,rating,body,lang)
 values(p_owner,p_kind,p_slug,p_rating,body,p_lang)
 on conflict (owner_id,item_kind,item_slug) do update
 set rating=excluded.rating, body=excluded.body, lang=excluded.lang, assistant_client=null, updated_at=clock_timestamp();
 return public.read_my_item_review(p_owner,p_session,p_kind,p_slug);
end $$;

-- La seule écriture ouverte à un assistant : ajouter. Jamais modifier, remplacer ni supprimer.
create function public.add_assistant_review(p_owner uuid, p_session uuid, p_client uuid, p_kind text, p_slug text, p_rating integer, p_body text, p_lang text) returns void
language plpgsql security invoker set search_path = pg_catalog as $$
declare body text;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,478321));
 if not (public.read_assistant_rights(p_owner,p_session,p_client)->>'writeReviews')::boolean then
  raise sqlstate 'PT403' using message='ASSISTANT_RIGHT_MISSING'; end if;
 body := public._clean_item_review(p_kind,p_slug,p_rating,p_body,p_lang);
 -- Ni lien ni adresse e-mail : pas de publicité, pas de coordonnées publiées par erreur.
 if body ~* '(https?://|www\.|[^[:space:]@]+@[^[:space:]@]+\.[a-z]{2,})' then
  raise sqlstate 'PT400' using message='INVALID_REVIEW'; end if;
 if exists(select from public.item_reviews where owner_id=p_owner and item_kind=p_kind and item_slug=p_slug)
   or exists(select from public.assistant_review_log where owner_id=p_owner and item_kind=p_kind and item_slug=p_slug) then
  raise sqlstate 'PT409' using message='REVIEW_EXISTS'; end if;
 -- Par personne, tous ses assistants ensemble : 3 avis par 24 heures, 20 par 30 jours.
 if (select count(*) filter (where created_at>clock_timestamp()-interval '24 hours')>=3 or count(*)>=20
   from public.assistant_review_log where owner_id=p_owner and created_at>clock_timestamp()-interval '30 days') then
  raise sqlstate 'PT429' using message='ASSISTANT_REVIEW_LIMIT'; end if;
 insert into public.assistant_review_log(owner_id,item_kind,item_slug) values(p_owner,p_kind,p_slug);
 insert into public.item_reviews(owner_id,item_kind,item_slug,rating,body,lang,assistant_client)
 values(p_owner,p_kind,p_slug,p_rating,body,p_lang,p_client);
end $$;
revoke all on function public._clean_item_review(text,text,integer,text,text),
 public.add_assistant_review(uuid,uuid,uuid,text,text,integer,text,text) from public, anon, authenticated;
grant execute on function public._clean_item_review(text,text,integer,text,text),
 public.add_assistant_review(uuid,uuid,uuid,text,text,integer,text,text) to service_role;
