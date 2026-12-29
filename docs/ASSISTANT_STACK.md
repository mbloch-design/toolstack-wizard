# Connecter un assistant IA au compte : lire Ma stack, publier des avis

État au 29/12/2026 : construit en local, fermé par défaut, rien d'appliqué dans le Supabase en ligne. Jamais essayé avec un vrai serveur OAuth Supabase.

## Comment ça marche

1. La fenêtre « Connecter mon assistant » met Ma stack et le compte gratuit en avant dès que l'option est ouverte (Michael, 29/12/2026 : « au moins on agit sur sa stack »). Le catalogue sans compte reste un lien discret sous le bouton. Elle copie une ligne qui mène à `public/<langue>/agents/connect-stack.md`.
2. L'assistant ajoute `https://tooltrim.com/api/mcp/stack`. Le serveur répond 401 et indique où se connecter.
3. Supabase envoie la personne sur `/oauth/consent`, puis `/fr/compte/assistant` ou `/en/account/assistant`. Elle choisit « Lire Ma stack », « Publier des avis à ma place » (décoché) ou les deux, puis autorise ou refuse.
4. L'assistant ne voit que les outils permis : `read_my_stack`, `add_review`. Chaque droit se retire seul : Paramètres du compte, Connexion et sécurité, Assistants connectés.

## Le verrouillage

Supabase n'offre pas de droits fins : le jeton d'un assistant est une session complète, que seul `client_id` distingue. D'où trois barrières :

- API : `requireAccount` refuse tout jeton d'assistant (stack, profil, suppression, avis, back-office). `requireAssistant` n'accepte que lui.
- Base : `require_account_session` refuse sa session. `read_stack_for_assistant` est sa seule porte, en lecture, sans le tarif journalier.
- Droits : `assistant_rights`, une ligne par personne et par assistant, écrite par la personne seule. Sans ligne, un assistant connecté ne peut rien faire.
- Tables personnelles : aucun droit direct pour `anon` et `authenticated`.

## Les avis écrits par un assistant

Choix de Michael (29/12/2026) : publiés sans relecture, avec la mention, comme chez Toolfolio. Réglages choisis par Claude, faciles à changer :

- `add_assistant_review` ajoute, et rien d'autre. Un avis par fiche et par personne, jamais remis après une suppression. 3 par jour et 20 par mois, tous assistants confondus. Ni lien ni e-mail.
- Mention « Écrit par un assistant » sur la fiche et dans le back-office, où l'avis se masque comme les autres. Note, nombre et répartition des membres ne le comptent pas ; il a son propre compte. Aucun avis de membre ou d'assistant n'est dans les données envoyées à Google.
- Le membre qui modifie l'avis le reprend à son compte : la mention part et la note compte.
- Limite : le vrai usage est déclaré par l'assistant (`used_in_this_conversation`). ToolTrim ne peut pas le vérifier.

Preuves : `npm run test:assistant:db`, `tests/api/assistant-stack.test.ts`, `src/pages/AssistantConsentPage.test.tsx`, `src/lib/itemReviews.assistant.test.ts`.

## L'essai réel, avant toute ouverture

Dans un projet Supabase de test, sur le Mac de Michael. Le site en ligne et son Supabase ne sont jamais touchés : le script refuse leur adresse. Rien à payer si une place est libre : l'offre gratuite permet deux projets actifs. Un projet en pause ne compte pas.

Ce que Michael fait seul, parce que ce sont son compte et ses clés :

1. Sur supabase.com, créer un projet « tooltrim-essai », région au choix. S'il n'y a plus de place gratuite, s'arrêter là et le dire.
2. SQL Editor : coller tout `.essai-assistant/base.sql`, puis Run. Tout passe, ou rien n'est changé.
3. Authentication, URL Configuration : Site URL `http://localhost:5350`, et Redirect URLs `http://localhost:5350/**`.
4. Authentication, Users : créer un utilisateur de test déjà confirmé, avec une adresse et un mot de passe faits pour l'essai.
5. Authentication, OAuth Server : activer le serveur, chemin d'autorisation `/oauth/consent`, enregistrement dynamique activé.
6. Copier dans `.essai-assistant/cles.env` l'adresse du projet, la clé publique et la clé `service_role`. Le fichier n'entre pas dans Git. Ne jamais coller ces clés dans une conversation.

Ce que Claude prépare et lance :

- avant l'étape 2, `node scripts/assistant-essai.mjs sql` écrit `base.sql` et le fichier de clés vide ;
- après l'étape 6, `node scripts/assistant-essai.mjs` ouvre `http://localhost:5350/fr`, options allumées ;
- avec l'accord de Michael, ajout de `http://localhost:5350/api/mcp/stack` à Claude Code sous le nom `tooltrim-essai`.

Puis, ensemble :

| À faire | Ce qu'on doit voir |
| --- | --- |
| Se connecter sur le site avec le compte de test, ajouter trois outils et un coût | Ma stack les garde après un rechargement |
| Dans Claude Code, se connecter à `tooltrim-essai` | La page d'accord, avec le nom de l'assistant et le bon compte |
| Autoriser « Lire Ma stack » seulement, puis demander « Que penses-tu de ma stack ? » | Les trois outils et le coût, sans le tarif journalier |
| Lancer `node scripts/assistant-essai.mjs verrou` et ouvrir l'adresse affichée | Que des lignes OK |
| Recommencer la connexion et cliquer Refuser | L'assistant n'a accès à rien |
| Paramètres du compte, Assistants connectés : retirer l'accès, puis reposer la question | L'assistant est refusé tout de suite |
| Autoriser aussi les avis, utiliser un outil, laisser l'assistant publier | L'avis porte « Écrit par un assistant » et ne change pas la note des membres |

**On n'ouvre pas** si une ligne du script `verrou` dit ÉCHEC. Les deux dernières comptent le plus : elles disent si Supabase laisse un assistant changer le mot de passe. La documentation lue le 29/12/2026 n'en dit rien, et décrit ces jetons comme aussi puissants que ceux d'une session normale. Si le mot de passe a changé, c'est la réponse cherchée : le compte de test est jetable.

Pas couvert ici : l'application Claude et ChatGPT, qui ne peuvent pas joindre une adresse du Mac, le vrai envoi d'e-mails, Google et GitHub.

Retour arrière : arrêter le script, enlever `tooltrim-essai` de Claude Code, supprimer le dossier `.essai-assistant`, puis supprimer le projet de test dans Supabase. Ne pas laisser ses clés traîner.

## Pour l'ouvrir, dans cet ordre

1. Mettre le code en ligne, options éteintes.
2. Appliquer `supabase/migrations/20261229150000_assistant_stack_read.sql`. Vérifier avant que `auth.sessions.oauth_client_id` existe en ligne ; sinon la migration échoue sans rien changer. Pour les avis, appliquer ensuite `20261229160000_assistant_reviews.sql` (il faut `20261204100000_item_reviews.sql` avant).
3. Dans Supabase, activer le serveur OAuth 2.1 (bêta), avec le chemin d'autorisation `/oauth/consent` et l'enregistrement dynamique des clients. Vérifier que l'adresse du site est `https://tooltrim.com`.
4. Dans Vercel, mettre `STACK_ASSISTANT_ENABLED=true` et `VITE_STACK_ASSISTANT_ENABLED=true`, puis reconstruire. Les avis ont leur propre interrupteur : `ASSISTANT_REVIEWS_ENABLED` et `VITE_ASSISTANT_REVIEWS_ENABLED`.
5. Refaire la connexion, la lecture, le refus et le retrait avec un compte de test, dans Claude Code, Claude et ChatGPT.

L'étape 3 ne doit jamais passer avant les étapes 1 et 2, ni avant l'essai réel ci-dessus.

Pour fermer : éteindre les deux options, couper le serveur OAuth, puis passer `supabase/rollback/20261229160000_assistant_reviews.sql` et `supabase/rollback/20261229150000_assistant_stack_read.sql`.

## Coût et limites

- Pas de facturation à part pendant la bêta, selon la documentation Supabase lue le 29/12/2026. Une personne qui connecte un assistant compte comme un utilisateur actif du mois (50 000 inclus dans l'offre gratuite).
- Bêta : le comportement et le prix peuvent changer.
- N'importe quel logiciel peut s'enregistrer et choisir son nom. La page d'accord le dit et montre où part la réponse.
- L'assistant reçoit l'adresse e-mail du compte. La page d'accord le dit.
- Le jeton n'est pas réservé à notre adresse MCP. Avec lui, un assistant a sur les autres tables les droits d'un compte ordinaire.
- La protection de l'e-mail et du mot de passe contre ces jetons dépend de Supabase Auth, pas de notre code : d'où le script `verrou` de l'essai réel.

## Les mesures

Envoyées seulement si la personne a accepté les statistiques. Jamais le nom de l'assistant, une question, une réponse ou un outil de la stack.

| Étape | Événement | Détail |
| --- | --- | --- |
| Fenêtre ouverte | `assistant_connect_open` | lieu du bouton |
| Choix changé | `assistant_connect_mode` | avec ou sans Ma stack |
| Ligne copiée | `assistant_connect_copy` | lieu, avec ou sans Ma stack, avis |
| Page d'accord vue | `assistant_consent_view` | `new_account` : compte créé depuis moins d'une heure |
| Stack connectée | `assistant_stack_connected` | `new_account`, droits donnés |
| Refus | `assistant_consent_refused` | `new_account` |

À regarder : lignes copiées avec Ma stack pour 100 fenêtres ouvertes, puis stacks connectées pour 100 lignes copiées, et la part de comptes nouveaux. Ces chiffres sont des minimums, car une partie des visiteurs refuse les statistiques. `new_account` est une estimation. Si beaucoup choisissent le catalogue seul, revoir la promesse avant de cacher ce choix.

## Étude : l'assistant propose, la personne valide (pas construit)

But : que Ma stack reste juste, et que la personne revienne sur ToolTrim pour décider. Une stack à jour nourrit les économies, les échéances et les alertes.

1. L'assistant reçoit un seul outil en plus, `suggest_stack_change` : ajouter ou retirer un outil du catalogue, avec une raison courte. Il répond « Proposé, à valider sur ToolTrim » et donne le lien vers Ma stack.
2. La proposition va dans une table à part. Elle ne touche jamais la stack.
3. Dans Ma stack, une tuile « Proposé par ton assistant » montre l'outil, la raison, et deux boutons : Ajouter (ou Retirer) et Ignorer. C'est la session de la personne qui enregistre, par le chemin qui existe déjà. Le verrou en lecture seule ne bouge donc pas.

Réglages conseillés :

- un droit à part sur la page d'accord, « Proposer des changements », décoché ;
- cinq propositions en attente au plus, effacées après 30 jours, et pas de nouvelle proposition identique après un refus ;
- le prix reste saisi par la personne : un assistant peut l'inventer ;
- raison affichée en texte simple, sans lien, avec la mention de l'assistant ;
- retirer un outil de Ma stack ne résilie pas l'abonnement : le dire à côté du bouton.

Risque principal : une page lue par l'assistant peut le pousser à proposer un outil. La validation, le catalogue comme seule source et la raison visible le limitent. Aucun lien rémunéré ne doit influencer une proposition, sinon la confiance dans la note est perdue.

À construire : une migration et son retour arrière, un outil dans `api/_mcp.ts`, deux actions dans la fonction du compte, une tuile. Aucune nouvelle fonction Vercel, aucun service payant.

Conseil : ne commencer qu'après l'essai réel réussi. Mesurer d'abord si des personnes connectent leur stack ; sans elles, cette étape ne sert à rien. Ensuite, le chiffre à suivre est la part de propositions acceptées.
