-- Un assistant connecté lit Ma stack, et rien d'autre (29/12/2026). À appliquer AVANT d'activer le serveur OAuth de Supabase.
-- Un jeton d'assistant est une session complète aux yeux de Supabase (seul client_id la distingue) : on le refuse à la base.
-- auth.sessions.oauth_client_id est rempli par Supabase Auth pour ces sessions, vide pour les personnes.
grant select (oauth_client_id) on auth.sessions to service_role;

-- Toutes les fonctions du compte (stack, profil, avis, suppression, back-office) passent par ce contrôle.
create or replace function public.require_account_session(p_owner uuid, p_session uuid) returns void
language plpgsql security invoker set search_path = pg_catalog as $$
begin
 if p_owner is null or p_session is null or not exists (
   select from auth.sessions s join auth.users u on u.id=s.user_id
   where s.id=p_session and s.user_id=p_owner and s.oauth_client_id is null and not coalesce(u.is_anonymous,false)
     and u.deleted_at is null and (u.banned_until is null or u.banned_until<=clock_timestamp())
     and (s.not_after is null or s.not_after>clock_timestamp())
 ) then raise sqlstate 'PT401' using message='ACCOUNT_SESSION_INVALID'; end if;
 insert into public.profiles(id) values(p_owner) on conflict(id) do nothing;
end $$;

-- Ce que la personne permet à chaque assistant, un droit par ligne de choix. Pas de ligne : aucun droit.
-- Supabase n'a pas de droits fins, ils sont donc tenus ici. L'assistant ne peut ni les lire en table ni les changer.
create table public.assistant_rights (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null,
  read_stack boolean not null default false,
  write_reviews boolean not null default false,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (owner_id, client_id)
);
alter table public.assistant_rights enable row level security;
revoke all on public.assistant_rights from public, anon, authenticated;
grant select, insert, update, delete on public.assistant_rights to service_role;

create function public.list_assistant_rights(p_owner uuid, p_session uuid) returns jsonb
language plpgsql security invoker set search_path = pg_catalog as $$
begin
 perform public.require_account_session(p_owner,p_session);
 return (select coalesce(jsonb_agg(jsonb_build_object('clientId',client_id,'readStack',read_stack,'writeReviews',write_reviews) order by client_id),'[]'::jsonb)
  from public.assistant_rights where owner_id=p_owner);
end $$;

-- Seule la personne accorde ou retire un droit, avec sa propre session.
create function public.set_assistant_rights(p_owner uuid, p_session uuid, p_client uuid, p_read_stack boolean, p_write_reviews boolean) returns void
language plpgsql security invoker set search_path = pg_catalog as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,478321));
 perform public.require_account_session(p_owner,p_session);
 if p_client is null or p_read_stack is null or p_write_reviews is null then
  raise sqlstate 'PT400' using message='INVALID_ASSISTANT_RIGHTS'; end if;
 if not p_read_stack and not p_write_reviews then
  delete from public.assistant_rights where owner_id=p_owner and client_id=p_client; return; end if;
 insert into public.assistant_rights(owner_id,client_id,read_stack,write_reviews) values(p_owner,p_client,p_read_stack,p_write_reviews)
 on conflict (owner_id,client_id) do update set read_stack=excluded.read_stack, write_reviews=excluded.write_reviews, updated_at=clock_timestamp();
end $$;

-- La session d'un assistant, et ses droits. Retirer l'accès supprime la session : refus à l'appel suivant, même si le
-- jeton n'a pas expiré.
create function public.read_assistant_rights(p_owner uuid, p_session uuid, p_client uuid) returns jsonb
language plpgsql stable security invoker set search_path = pg_catalog as $$
declare result jsonb;
begin
 if p_owner is null or p_session is null or p_client is null or not exists (
   select from auth.sessions s join auth.users u on u.id=s.user_id
   where s.id=p_session and s.user_id=p_owner and s.oauth_client_id=p_client and not coalesce(u.is_anonymous,false)
     and u.deleted_at is null and (u.banned_until is null or u.banned_until<=clock_timestamp())
     and (s.not_after is null or s.not_after>clock_timestamp())
 ) then raise sqlstate 'PT401' using message='ACCOUNT_SESSION_INVALID'; end if;
 if exists(select from public.profiles where id=p_owner and account_status='deleting') then
   raise sqlstate 'PT409' using message='ACCOUNT_DELETING'; end if;
 select jsonb_build_object('readStack',read_stack,'writeReviews',write_reviews) into result
 from public.assistant_rights where owner_id=p_owner and client_id=p_client;
 return coalesce(result,'{"readStack":false,"writeReviews":false}'::jsonb);
end $$;

-- Lire Ma stack. STABLE : PostgreSQL y refuse toute écriture. Le tarif journalier ne sort pas de la base.
create function public.read_stack_for_assistant(p_owner uuid, p_session uuid, p_client uuid) returns jsonb
language plpgsql stable security invoker set search_path = pg_catalog as $$
declare result jsonb;
begin
 if not (public.read_assistant_rights(p_owner,p_session,p_client)->>'readStack')::boolean then
   raise sqlstate 'PT403' using message='ASSISTANT_RIGHT_MISSING'; end if;
 select jsonb_build_object('state',s.state - 'dailyRate','updatedAt',s.updated_at)
 into result from public.stack_snapshots s where s.owner_id=p_owner;
 return result;
end $$;
revoke all on function public.list_assistant_rights(uuid,uuid), public.set_assistant_rights(uuid,uuid,uuid,boolean,boolean),
 public.read_assistant_rights(uuid,uuid,uuid), public.read_stack_for_assistant(uuid,uuid,uuid) from public, anon, authenticated;
grant execute on function public.list_assistant_rights(uuid,uuid), public.set_assistant_rights(uuid,uuid,uuid,boolean,boolean),
 public.read_assistant_rights(uuid,uuid,uuid), public.read_stack_for_assistant(uuid,uuid,uuid) to service_role;
