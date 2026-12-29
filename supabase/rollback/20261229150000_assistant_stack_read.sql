-- Ferme la porte des assistants. Couper d'abord le serveur OAuth dans Supabase.
-- require_account_session garde son refus des sessions d'assistant : l'enlever rouvrirait l'écriture à celles déjà ouvertes.
drop function if exists public.read_stack_for_assistant(uuid,uuid,uuid);
