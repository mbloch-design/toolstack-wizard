-- Retire les alertes de Ma stack. Détruit les inscriptions et l'historique d'envoi, rien d'autre.
drop function if exists public.release_stack_alerts(uuid,text[]);
drop function if exists public.claim_stack_alerts(uuid,text[]);
drop function if exists public.list_stack_alert_recipients(uuid,integer);
drop function if exists public.stop_stack_alerts(uuid);
drop function if exists public.set_stack_alerts(uuid,uuid,boolean,text);
drop function if exists public.read_stack_alerts(uuid,uuid);
drop table if exists public.stack_alerts_sent;
drop table if exists public.stack_alerts;
revoke select (email_confirmed_at) on auth.users from service_role;
