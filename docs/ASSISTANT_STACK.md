# Inclure Ma stack dans un assistant IA

État au 29/12/2026 : construit en local, fermé par défaut, rien d'appliqué dans le Supabase en ligne. Jamais essayé avec un vrai serveur OAuth Supabase.

## Comment ça marche

1. La fenêtre « Connecter mon assistant », case cochée, copie une ligne qui mène à `public/<langue>/agents/connect-stack.md`.
2. L'assistant ajoute `https://tooltrim.com/api/mcp/stack`. Le serveur répond 401 et indique où se connecter.
3. Supabase envoie la personne sur `/oauth/consent`, puis `/fr/compte/assistant` ou `/en/account/assistant`. Elle autorise ou refuse.
4. L'assistant appelle `read_my_stack`. Retrait : Paramètres du compte, Connexion et sécurité, Assistants connectés.

## Le verrouillage

Supabase n'offre pas de droits fins : le jeton d'un assistant est une session complète, que seul `client_id` distingue. D'où trois barrières :

- API : `requireAccount` refuse tout jeton d'assistant (stack, profil, suppression, avis, back-office). `requireAssistant` n'accepte que lui.
- Base : `require_account_session` refuse sa session. `read_stack_for_assistant` est sa seule porte, en lecture, sans le tarif journalier.
- Tables personnelles : aucun droit direct pour `anon` et `authenticated`.

Preuves : `npm run test:assistant:db`, `tests/api/assistant-stack.test.ts`, `src/pages/AssistantConsentPage.test.tsx`.

## Pour l'ouvrir, dans cet ordre

1. Mettre le code en ligne, options éteintes.
2. Appliquer `supabase/migrations/20261229150000_assistant_stack_read.sql`. Vérifier avant que `auth.sessions.oauth_client_id` existe en ligne ; sinon la migration échoue sans rien changer.
3. Dans Supabase, activer le serveur OAuth 2.1 (bêta), avec le chemin d'autorisation `/oauth/consent` et l'enregistrement dynamique des clients. Vérifier que l'adresse du site est `https://tooltrim.com`.
4. Dans Vercel, mettre `STACK_ASSISTANT_ENABLED=true` et `VITE_STACK_ASSISTANT_ENABLED=true`, puis reconstruire.
5. Essayer avec un compte de test : connexion, lecture, refus, retrait. Vérifier aussi qu'avec ce jeton Supabase refuse le changement d'e-mail ou de mot de passe.

L'étape 3 ne doit jamais passer avant les étapes 1 et 2.

Pour fermer : éteindre les deux options, couper le serveur OAuth, puis `supabase/rollback/20261229150000_assistant_stack_read.sql`.

## Coût et limites

- Pas de facturation à part pendant la bêta, selon la documentation Supabase lue le 29/12/2026. Une personne qui connecte un assistant compte comme un utilisateur actif du mois (50 000 inclus dans l'offre gratuite).
- Bêta : le comportement et le prix peuvent changer.
- N'importe quel logiciel peut s'enregistrer et choisir son nom. La page d'accord le dit et montre où part la réponse.
- L'assistant reçoit l'adresse e-mail du compte. La page d'accord le dit.
- Le jeton n'est pas réservé à notre adresse MCP. Avec lui, un assistant a sur les autres tables les droits d'un compte ordinaire.
- La protection de l'e-mail et du mot de passe contre ces jetons dépend de Supabase Auth, pas de notre code : d'où l'essai de l'étape 5.
