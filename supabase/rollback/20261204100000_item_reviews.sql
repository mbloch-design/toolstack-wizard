-- Retire les avis des membres. Détruit les avis écrits : sauvegarder public.item_reviews avant.
-- Ne touche ni aux profils, ni à Auth, ni à Ma stack.
drop function if exists public.set_item_review_hidden(uuid,boolean);
drop function if exists public.list_item_reviews_for_moderation(integer,integer);
drop function if exists public.delete_item_review(uuid,uuid,text,text);
drop function if exists public.save_item_review(uuid,uuid,text,text,integer,text,text);
drop function if exists public.read_my_item_review(uuid,uuid,text,text);
drop function if exists public.read_item_reviews(text,text,integer,integer);
drop function if exists public._item_review_json(public.item_reviews,public.profiles);
drop table if exists public.item_reviews;
