-- Alertes de Ma stack par e-mail (29/12/2026) : qui les a demandées, et ce qui a déjà été envoyé.
-- Additif : aucune table existante n'est modifiée. Seul service_role lit et écrit ; l'API vérifie la session avant.
-- Un compte supprimé emporte son inscription et son historique (profiles -> auth.users en cascade).
create table public.stack_alerts (
  owner_id uuid primary key references public.profiles(id) on delete cascade,
  lang text not null check (lang in ('fr','en')),
  -- Le lien d'arrêt : au hasard, sans rapport avec le compte.
  stop_token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default clock_timestamp()
);
create table public.stack_alerts_sent (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  alert_key text not null check (char_length(alert_key) between 1 and 300),
  sent_at timestamptz not null default clock_timestamp(),
  primary key (owner_id, alert_key)
);
alter table public.stack_alerts enable row level security;
alter table public.stack_alerts_sent enable row level security;
revoke all on public.stack_alerts, public.stack_alerts_sent from public, anon, authenticated;
grant select, insert, update, delete on public.stack_alerts, public.stack_alerts_sent to service_role;
-- L'adresse n'est utilisée qu'une fois confirmée.
grant select (email_confirmed_at) on auth.users to service_role;

create function public.read_stack_alerts(p_owner uuid, p_session uuid) returns boolean
language plpgsql security invoker set search_path = pg_catalog as $$
begin
 perform public.require_account_session(p_owner,p_session);
 return exists(select from public.stack_alerts where owner_id=p_owner);
end $$;

create function public.set_stack_alerts(p_owner uuid, p_session uuid, p_enabled boolean, p_lang text) returns boolean
language plpgsql security invoker set search_path = pg_catalog as $$
begin
 perform public.require_account_session(p_owner,p_session);
 if exists(select from public.profiles where id=p_owner and account_status='deleting') then
   raise sqlstate 'PT409' using message='ACCOUNT_DELETING'; end if;
 if p_enabled then
   insert into public.stack_alerts(owner_id,lang) values(p_owner,p_lang) on conflict(owner_id) do update set lang=excluded.lang;
   return true;
 end if;
 delete from public.stack_alerts where owner_id=p_owner;
 return false;
end $$;

-- Arrêt depuis l'e-mail, sans connexion : le jeton suffit, et ne permet rien d'autre.
create function public.stop_stack_alerts(p_token uuid) returns void
language sql security invoker set search_path = pg_catalog as $$ delete from public.stack_alerts where stop_token=p_token $$;

create function public.list_stack_alert_recipients(p_after uuid, p_limit integer) returns jsonb
language sql stable security invoker set search_path = pg_catalog as $$
 select coalesce(jsonb_agg(x.r order by x.owner_id),'[]'::jsonb) from (
   select a.owner_id, jsonb_build_object('owner',a.owner_id,'email',u.email,'lang',a.lang,'token',a.stop_token,
     'since',to_char(a.created_at at time zone 'Europe/Paris','YYYY-MM-DD'),'state',s.state) as r
   from public.stack_alerts a
   join public.profiles p on p.id=a.owner_id and p.account_status='active'
   join auth.users u on u.id=a.owner_id and u.email is not null and u.email_confirmed_at is not null and u.deleted_at is null
     and (u.banned_until is null or u.banned_until<=now())
   join public.stack_snapshots s on s.owner_id=a.owner_id and s.state_version=4
   where p_after is null or a.owner_id>p_after
   order by a.owner_id limit least(greatest(p_limit,1),500)) x
$$;

-- Réserve les lignes avant l'envoi et rend seulement les nouvelles. Rien si la personne vient d'arrêter.
create function public.claim_stack_alerts(p_owner uuid, p_keys text[]) returns jsonb
language sql security invoker set search_path = pg_catalog as $$
 with added as (
   insert into public.stack_alerts_sent(owner_id,alert_key)
   select p_owner,k from (select distinct unnest(p_keys) as k) keys where exists(select from public.stack_alerts where owner_id=p_owner)
   on conflict do nothing returning alert_key)
 select coalesce(jsonb_agg(alert_key),'[]'::jsonb) from added
$$;
create function public.release_stack_alerts(p_owner uuid, p_keys text[]) returns void
language sql security invoker set search_path = pg_catalog as $$ delete from public.stack_alerts_sent where owner_id=p_owner and alert_key=any(p_keys) $$;

revoke all on function public.read_stack_alerts(uuid,uuid), public.set_stack_alerts(uuid,uuid,boolean,text), public.stop_stack_alerts(uuid),
 public.list_stack_alert_recipients(uuid,integer), public.claim_stack_alerts(uuid,text[]), public.release_stack_alerts(uuid,text[]) from public, anon, authenticated;
grant execute on function public.read_stack_alerts(uuid,uuid), public.set_stack_alerts(uuid,uuid,boolean,text), public.stop_stack_alerts(uuid),
 public.list_stack_alert_recipients(uuid,integer), public.claim_stack_alerts(uuid,text[]), public.release_stack_alerts(uuid,text[]) to service_role;
