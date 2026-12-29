-- Ferme les portes des assistants. Couper d'abord le serveur OAuth dans Supabase, puis passer le retour arrière des avis.
-- require_account_session garde son refus des sessions d'assistant : l'enlever rouvrirait l'écriture à celles déjà ouvertes.
drop function if exists public.read_stack_for_assistant(uuid,uuid,uuid), public.read_assistant_rights(uuid,uuid,uuid),
 public.set_assistant_rights(uuid,uuid,uuid,boolean,boolean), public.list_assistant_rights(uuid,uuid);
drop table if exists public.assistant_rights;
