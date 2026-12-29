-- Plus aucun assistant ne publie. Les avis déjà publiés restent, avec leur mention et hors de la note : enlever la colonne
-- les ferait passer pour des avis de membres. Pour les retirer aussi : delete from public.item_reviews where assistant_client is not null;
drop function if exists public.add_assistant_review(uuid,uuid,uuid,text,text,integer,text,text);
