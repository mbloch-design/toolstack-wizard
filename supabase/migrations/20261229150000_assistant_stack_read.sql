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

-- La seule porte d'un assistant. STABLE : PostgreSQL y refuse toute écriture. Le tarif journalier ne sort pas de la base.
-- Retirer l'accès supprime la session : la lecture suivante est refusée, même si le jeton n'a pas expiré.
create function public.read_stack_for_assistant(p_owner uuid, p_session uuid, p_client uuid) returns jsonb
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
 select jsonb_build_object('state',s.state - 'dailyRate','updatedAt',s.updated_at)
 into result from public.stack_snapshots s where s.owner_id=p_owner;
 return result;
end $$;
revoke all on function public.read_stack_for_assistant(uuid,uuid,uuid) from public, anon, authenticated;
grant execute on function public.read_stack_for_assistant(uuid,uuid,uuid) to service_role;
