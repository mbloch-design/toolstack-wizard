## 2026-12-30 · Accueil · Rubrique IA et médaille pour un client mis en avant (branche `claude/project-thread-soz8w7`, local)

- L'accueil a une rubrique IA parmi les besoins : elle avait été écartée exprès, l'IA étant jugée transversale.
- `catalogPlacements.ts` accepte `{ placement: "home:ai-general", slug, sponsored: true, until }` : la troisième ligne de ce besoin devient payée (toujours trois lignes), avec une médaille (`src/ds/Medal`). « Sponsorisé » apparaît en tout petit au survol ou au focus, et reste affiché sur écran tactile.
- Premier client : Happia, qui avait déjà sa fiche. Prix relus sur happia.fr le 30/12 (79, 119 et 159 € HT, inchangés) ; l'audit passe de 88 à 114 critères. Mise en avant de 45 jours, jusqu'au 13 février 2027 inclus ; elle se retire seule, sans reconstruire le site.

## 2026-12-30 · Soumettre · Emails de suivi (branche `claude/project-thread-gmdt7o`, local)

- L'équipe reçoit deux emails par demande : [1/3] coordonnées reçues et [3/3] formulaire validé. L'email de l'étape 2 (badge installé ou paiement lancé) est supprimé.
- L'email du coupe-file payé dit « COUPE-FILE PAYÉ · 9 $ » dans l'objet, avec l'outil et la date limite de réponse. - Les trois emails au client sont refaits : une seule mise en page (`api/_mail-layout.ts`), logo en PNG, « vous », signature ToolTrim, une date et une seule offre.
- Offre de chaque email : demande gratuite → coupe-file à 9 $ ; coupe-file payé → fiche à 14,50 $ avec le code -50 %, outil déjà rempli ; fiche à 29 $ → visibilité renforcée.
- Emails commerciaux : information sous le champ email et dans la page Confidentialité, refus en répondant « stop » (à traiter à la main).

## 2026-12-29 · Soumettre · « 5 critères » sans bande bleue (branche `claude/project-thread-gmdt7o`, local)

- Michael : « bug de couleur de fond ». La bande bleu pâle, reste d'une ancienne version et présente aussi sur tooltrim.com, est retirée : la section est posée sur la feuille blanche.
- « 3,8 » en français. Le texte de CommuteBar parlait d'appels ; il suit maintenant la fiche (travail sur Mac avant un trajet régulier).

## 2026-12-29 · Soumettre · La page après l'envoi gratuit vend le coupe-file (branche `claude/project-thread-gmdt7o`, local)

- « {outil} est dans la file d’attente. » : deux cartes, file gratuite et coupe-file, avec leurs dates calculées, puis « Accélérer l’examen de ma fiche · 9 $ ». Remboursement, badge, nofollow et publication non garantie sont lisibles avant de payer. FR et EN.
- La fiche prioritaire à 29 $ a sa propre carte, avec le lien dofollow en titre. La page distingue la date de notre réponse et la publication, qui vient ensuite.
- Page après le paiement du coupe-file : date de réponse dans une carte, puis la fiche à 29 $ avec son lien dofollow ; le formulaire s’ouvre avec l’outil déjà rempli, à 14,50 $ (code -50 %, essai). 
- Code du badge : lien direct vers la page de la langue (plus de redirection), texte alternatif qui décrit ToolTrim, largeur déclarée. Les badges déjà posés restent valides.
- Page Soumettre : les trois offres se comparent d’un regard, sans image (composant `src/ds/Offers`), anciens styles `sp-plan-*` retirés de `src/index.css`. Prix, parcours et paiement inchangés.
- Étape du badge raccourcie : offre à 29 $ compacte, avec ses arguments concrets (sans badge, lien dofollow DR 43, 5 jours ouvrés au lieu de 4 à 6 semaines), aperçu réduit, bouton « Copier le code », plus d’adresse à redonner ni de case à cocher : le badge est vérifié sur la page soumise.
- Page Soumettre et emails : la fiche à 29 $ est publiée sous 5 jours ouvrés, sauf outil contraire aux conditions ; la note n’en dépend jamais. Le gratuit et le coupe-file restent soumis à la sélection. Conditions générales mises en accord ; les 29 $ sont des frais de traitement de dossier, sans remboursement annoncé en cas de refus (décision de Michael). Le coupe-file à 9 $ reste remboursé.
- Quand le paiement est confirmé dans ce navigateur, la page ne propose plus de payer pour la même demande.
- Le nombre de demandes devant n'est pas affiché : les demandes gratuites traitées ne sont marquées nulle part.

## 2026-12-29 · Accueil · Emplacement « Sponsorisé », invisible sans client (branche `claude/project-thread-pb6o88`, local)

- La page Soumettre vend une mise en avant sur l'accueil (« à partir de 99 $ », par le formulaire Contact, sans paiement en ligne), mais l'accueil n'avait pas d'emplacement. Il vient de `catalogPlacements.ts`, comme Outils et les catégories : `{ placement: "home", slug, sponsored: true, until }`, trois au plus.
- Sans entrée payée, rien ne s'affiche, ni titre ni espace. Avec une entrée : titre « Sponsorisé », étiquette sur chaque outil, et la phrase qui dit que la note n'en dépend pas. Une entrée sans `sponsored` ou terminée est ignorée.
- `catalogPlacements` sort du paquet partagé du catalogue, pour ne pas le charger sur l'accueil.

## 2026-12-29 · Confiance · Liens à commission annoncés partout où ils apparaissent (branche `claude/project-thread-pb6o88`, local)

- La fiche outil était seule à le dire. La même phrase (`mentionCommission`) est maintenant sous « Ouvrir … » dans Ma stack, sous les boutons des comparatifs, en tête des guides concernés et à côté de chacun de leurs liens. FR et EN, seulement quand un lien rapporte vraiment.
- Moteurs : les liens d'un guide passés par un sous-domaine de campagne ou un réseau (`try.gamma.app/…`, `tidd.ly`) sortaient en `nofollow` ; ils sortent en `sponsored`, avec la même détection que la mention.
- Affirmations inexactes retirées : « sans affiliation » et « outils testés » (description de secours des guides), « 100 % indépendant, sans accord commercial » (page Méthode).

## 2026-12-29 · Agents · Le compte et Ma stack au centre de la connexion (branche `claude/assistant-compte`, fermé par défaut)

- Michael : se connecter permet d'agir sur sa stack, et ToolTrim est là pour gagner de l'argent et apprendre. La fenêtre met « avec Ma stack » en avant dès que l'option est ouverte ; le catalogue sans compte devient un lien discret. Option éteinte : fenêtre inchangée. Publier des avis demande Ma stack et n'est jamais coché d'avance.
- Mesures avec consentement, jusqu'à la stack connectée. Essai réel préparé sur un projet Supabase de test : `scripts/assistant-essai.mjs`. Étude des changements proposés par l'assistant, sans rien construire. Tout est dans `docs/ASSISTANT_STACK.md`.
- Le script a tourné contre un faux Supabase local. Restent le vrai projet de test, Storybook et la construction complète.

## 2026-12-29 · Accueil · Titre et textes d'entrée au « tu » (branche `claude/project-thread-pb6o88`, local)

- Décision de Michael : « Oui, tout au tu » pour l'accueil. Titre, sous-titre et textes des visiteurs de retour ou connectés. L'anglais et les boutons ne changent pas.
- Le titre et la description Google (`HomePageV2`, `vite.config.ts`) restent au « vous » : le référencement est chez Codex. Les phrases qui décrivent les outils viennent du catalogue et ne changent pas.

## 2026-12-29 · Ma stack et comptes · Passage au « tu » (branche `claude/project-thread-pb6o88`, local)

- La charte (`docs/tooltrim-strategy/08-editorial-guidelines.md`) demande « tu ». Ma stack, échéances, e-mail d'alerte et sa page d'arrêt, écrans de compte, accord donné à un assistant et titre des pistes tirées de Ma stack la suivent. L'anglais ne change pas.
- Restent au « vous » : textes légaux, consentement, formulaires Soumettre et Contact, accueil, autres pages du site, et les modèles d'e-mails Supabase (`supabase/templates/account`), à changer avec le tableau de bord. « Vous êtes combien à l'utiliser ? » est un vrai pluriel.
- Un seul commit de textes, sans changement de logique : `git revert` suffit pour revenir en arrière.
- Vérifié : `typecheck`, `npx vitest run` (1 289), `test:api`, `test:ma-stack` (238), `lint:ds`, e2e comptes et Ma stack. 16 essais anciens (`ma-stack`, `pricing-audit-regressions`, `stack-budget`, `stack-usage`) échouent aussi sans ce commit. Construction complète non relancée.

## 2026-12-29 · Soumission · Coupe-file à 9 $ pour l'offre gratuite (branche `claude/project-thread-gmdt7o`, local, éteint)

- Décision de Michael : 9 $, réponse en 10 jours ouvrés, remboursé si l'outil est refusé. Le coupe-file vend la vitesse seulement ; la fiche à 29 $ reste la recommandée.
- Proposé une fois la demande gratuite enregistrée, et en une ligne sous l'offre gratuite. L'ignorer ne change rien.
- Paiement relu chez Creem par le serveur (`api/_fast-track.ts`, servi par `verify-payment` : toujours 12 fonctions). Back-office : section « Coupe-file », la plus urgente en premier.
- Page fermée après le paiement : Creem prévient aussi le serveur (`/api/creem-webhook`, signature vérifiée, paiement relu). Secret à poser par Michael.
- Produit créé dans Creem et option allumée dans le code le 29/12/2026 : ouverture à la prochaine mise en ligne. Activation : `docs/EXPLOITATION_SOUMISSIONS.md`.
- Vérifié : `typecheck`, `lint:ds`, tests API avec un vrai Redis local, tests de la page et du back-office, parcours FR et EN avec Creem simulé. Non lancés : construction complète, Storybook, e2e.

## 2026-12-29 · Agents · Guides de connexion complétés (branche `claude/guide-assistant`)

- Après lecture du texte de Toolfolio : l'assistant fait lui-même ce qu'il peut après l'accord, vérifie avec `claude mcp get`, active ToolTrim dans la conversation Claude, et sait quoi faire selon l'erreur. FR et EN, catalogue et Ma stack.

## 2026-12-29 · Accueil · « Connecter mon assistant » devient un vrai bouton (branche `claude/accueil-assistant`)

- Deuxième bouton clair à côté de « Construire ma stack », avec les logos de Claude et ChatGPT en une seule couleur. « Explorer les outils » est retiré à la demande de Michael : les outils restent dans le menu et plus bas sur la page. Sous 1 400 px, les deux boutons passent l'un sous l'autre, à la même largeur.
- Logos limités aux assistants couverts par le guide : `src/data/assistantGlyphs.ts`.

## 2026-12-29 · Ma stack · Une raison de revenir : échéances, puis alerte par e-mail (branche `claude/project-thread-pb6o88`, local)

- Demande de Michael : des visiteurs qui reviennent et des comptes créés, pour les freelances. Le référencement est confié à Codex.
- Constat : du 30/10 au 26/12, le catalogue ne montre que trois outils au prix modifié. Xero est une vraie hausse annoncée ; WeTransfer est une correction de source ; DisplaySwitcher n'est pas vérifié. Une alerte de prix seule serait presque muette ; un renouvellement, lui, arrive à coup sûr.
- Échéances : la fiche d'un outil payant de Ma stack accepte une date (renouvellement annuel ou fin d'essai) et la donne à l'agenda (`.ics`, une semaine avant). Tuile « À venir ». Champ facultatif `renewals` de la stack v4, sans changement du validateur SQL.
- Alerte par e-mail, éteinte par défaut (`VITE_STACK_ALERTS_ENABLED`, `STACK_ALERTS_ENABLED`) : case jamais cochée d'avance, dans la tuile et dans les paramètres du compte. Une semaine avant une date, ou quand un éditeur annonce un prix. Les prix viennent de `src/lib/priceChanges.ts`, rempli à la main après lecture de la page officielle, jamais d'un écart entre deux relevés.
- Arrêt en un clic sans connexion ; ouvrir le lien n'arrête rien. Chaque ligne n'est envoyée qu'une fois. Activation : `docs/STACK_ACCOUNT_OPERATIONS.md`, « Alertes de Ma stack ».
- Migration renumérotée `20261229170000` à la réunion : `20261229150000` était déjà pris par la lecture de Ma stack par un assistant.
- Données structurées des comparatifs : l'auteur est ToolTrim, sans nom de personne (Michael : « Non, rester anonyme »).
- Aucun e-mail réel envoyé, aucune migration appliquée, aucun compte créé.
- Vérifié : `typecheck`, `npx vitest run` (1 268), `test:api`, `test:ma-stack` (236), `test:accounts:db`, `test:alerts:db`, `lint:ds`, e2e Ma stack et barre latérale (16), e2e comptes (53 : « late A response… » échouait déjà sur `7bb25219`, car il cliquait un écran d'accueil qui disparaît aussitôt après la déconnexion ; test corrigé, aucun défaut du site). Non lancé : `test:ds`.

## 2026-12-29 · Agents · Un assistant peut publier des avis (branche `claude/avis-assistant`, fermé par défaut)

- Choix de Michael : l'avis part sans relecture, avec la mention « Écrit par un assistant ». Droit à part de la lecture de Ma stack, décoché au départ, retirable dans les paramètres du compte.
- Un avis par fiche et par personne, 3 par jour, 20 par mois, ajout seulement. Comptés à part de la note des membres. Détails et limites : `docs/ASSISTANT_STACK.md`.
- Vérifié en local : base éphémère, tests API et page d'accord. Rien d'appliqué dans le Supabase en ligne ; restent Storybook, le navigateur et un vrai serveur OAuth.

## 2026-12-29 · Agents · « Connecter mon assistant » (branche `claude/copier-ma-stack`)

- Demande de Michael, d'après la fenêtre de Toolfolio, dans le style ToolTrim : trois étapes, un bouton qui copie la ligne, le guide. Bouton secondaire sur l'accueil, principal en haut d'Outils pour l'IA, et dans la page Ma stack. La fenêtre se charge au premier clic. Mesure : `assistant_connect_open`, `assistant_connect_copy`.
- Guide lu par l'assistant : s'arrêter si ToolTrim répond déjà, ne suivre que sa partie, garder les autres réglages, ne dire « branché » qu'après un vrai appel.
- « Inclure Ma stack », en lecture seule, construit et fermé : `docs/ASSISTANT_STACK.md`. Rien d'appliqué dans le Supabase en ligne.
- Vérifié en local : tests API, base éphémère, page d'accord. Restent la construction complète, Storybook, le navigateur et un essai avec un vrai serveur OAuth.

## 2026-12-29 · Coquille · « Ma stack » seulement en haut à droite (branche `claude/copier-ma-stack`)

- Décision de Michael : pas de « Ma stack » dans la barre latérale gauche. Le lien y était, en plus du bouton en haut à droite ; il est retiré. Au téléphone, l'onglet du bas reste.
- `e2e/sidebar-preference.spec.ts` contrôle l'accès à neuf largeurs, barre ouverte et réduite ; à lancer avec les tests navigateur.

## 2026-12-29 · Ma stack · Copier ma stack pour mon assistant IA (branche `claude/copier-ma-stack`)

- Sous « Mes outils », un bouton copie la stack en texte, en français ou en anglais : outils par coût, montants saisis distingués des prix du catalogue, usage, métier, doublons à revoir, liens vers les fiches. Sans compte ni service ; le tarif journalier et le prénom ne sont pas copiés, et la page le dit avant le clic.
- `src/lib/stackExport.ts` (texte) et `src/test/ma-stack/stackExport.test.ts`. Mesure : `stack_copy_for_assistant`, avec le nombre d'outils seulement. Contrôle dans le navigateur à faire.

## 2026-12-29 · Agents · Brancher ToolTrim en une ligne (branche `claude/project-thread-bu2174`)

- `/agents/connect` s'ouvre sur une ligne à coller dans l'assistant, qui lit un guide public (`public/<langue>/agents/connect.md`) : demander l'accord, n'ajouter que ce serveur, vérifier, retirer. Les étapes à la main restent dessous.
- La commande Claude Code passe en `--scope user` : sans cela, ToolTrim n'était branché que dans le dossier courant.
- `src/test/agents/connectGuide.test.ts` garde le guide et la page d'accord. Construction et tests navigateur restent à passer.

## 2026-12-28 · Référencement · Huitième lot, skills sans code et MCP connus partout (branche `claude/agents-lot-2`, non poussée)

- 9 skills officiels d'Anthropic : invoice-chase, proposal-builder, contract-review, social-content-engine, draft-content, email-sequence, competitive-brief, call-prep, frontend-design. Consignes lues en entier dans les dépôts d'origine, licence Apache-2.0, aucun essai.
- Les quatre skills du plugin Small Business s'appuient sur des fiches rangées hors de leur dossier : leur page propose le plugin entier, sans ZIP. Les cinq autres ont leur ZIP.
- 6 fiches MCP : ElevenLabs, HeyGen, Kit, beehiiv, Granola, Squarespace. Documentations officielles lues le 28/12/2026, aucun essai. ElevenLabs, HeyGen et Squarespace ne citent pas d'offre minimale (`plan: unknown`).
- Kit : sa page pour développeurs dit que l'assistant n'envoie jamais, son aide parle d'un envoi confirmé dans Kit. La fiche retient le point commun : rien ne part sans un clic dans Kit.
- Reste à faire : construction et tests complets, puis fichiers llms.

## 29/12/2026 : Cursor devient Grok Build

- Vérifié le 29/12/2026 sur les sites officiels : cursor.com affiche « Cursor is now Grok Build », et ses pages de documentation et de prix redirigent vers docs.grok.com et grok.com. Même produit, nouveau nom. La date du 30/11/2026 vient de la presse.
- Fiche `cursor` : nom « Grok Build (ex-Cursor) », textes et SEO en français et en anglais, adresse inchangée. Prix des nouveaux clients : Plus à 8 $, Premium à 30 $, Super à 100 $, Ultra à 200 $. Les modèles tiers se paient en plus. Les anciens plans continuent sans être vendus.
- Fiches MCP et skills : nom et source du client mis à jour. `~/.cursor/mcp.json` et le lien `cursor://` restent documentés par l'éditeur ; personne ne les a essayés depuis le changement.
- Comparatif GitHub Copilot / Grok Build réécrit en français et en anglais, adresse inchangée. L'ancien promettait un remplacement de Claude ou ChatGPT, un prix fixe chez Copilot et un mode 100 % local : tout est retiré.
- Page dev freelance, stacks et page À propos : nouveau nom, et conseils corrigés sur Copilot, Claude et AGENTS.md. Les budgets des stacks n'ont pas été recalculés.
- Fiche `grok` : plans Plus, Premium, Super et Ultra relevés sur docs.grok.com et grok.com. Les plans SuperGrok ne sont plus vendus.
- Logo : cursor.com montre « Grok Build » avec le même cube. Il ne change pas.
- La date du 30/11/2026 est retirée du site, faute de confirmation officielle.
- Fiches Copilot, Windsurf, Tabnine, Zed et Replit, et quatre articles : nouveau nom. La fiche Copilot ne dit plus que Cursor intègre Copilot, et ses prix sont relus sur la page officielle.
- Budget cible de la stack « IA code » : 24 € au lieu de 40 €, d'après les prix actuels de Grok Build et de Claude. Les autres budgets sont des repères larges, inchangés.
- Reste à faire : seize autres fiches citent encore Cursor sous son ancien nom, sans prix faux.

## 2026-12-28 · Confiance · Ne rien afficher qu'on ne puisse prouver (branche `claude/project-thread-pb6o88`, local)

- Demande de Michael : gagner en notoriété et en sérieux face à Toolfolio, son concurrent principal.
- Note : seule la note v2, appuyée sur les cinq critères, est publiée (`publishedToolTrimScore`) sur la fiche, les comparatifs, les titres de recherche et les données structurées. La formule héritée ne sert plus qu'à trier. Les 664 fiches publiées concernées affichent « Pas encore noté » et n'envoient plus d'avis à Google.
- Récits : les Stories aux personnages inventés portent la mention « Récit fictif » ; la rangée des guides devient « Récits fictifs ».
- Affiliation : une ligne sous les boutons de la fiche outil annonce la commission (`lienAvecCommission`, 63 outils du catalogue). La mention manque encore dans les comparatifs et les guides.
- À propos, Transparence et métadonnées : retrait des affirmations inexactes (vérification humaine de tous les prix, absence d'affiliation) ; date de révision fixe. Contact garde une date automatique ; les mentions légales restent à compléter.
- Vérifié : `typecheck`, `lint:ds`, `npx vitest run` (1 243 tests réussis, 1 échec déjà présent sans ces changements : `seoOverridePrices.spec.ts`), build production PASS (15 962 fichiers pour un plafond de 15 972), captures ordinateur et téléphone. Non lancé : `test:ds`, e2e.

## 2026-12-26 · Référencement · Pages IA (MCP, skills), en anglais et en français (branche `claude/seo-pages-ia`, non poussée)

- Constaté : 29 skills sur 72 sans aucun lien depuis le site, 9 serveurs MCP non reliés depuis leur fiche outil, 2 pages de skills (Word/Excel/PowerPoint, Webflow) sans aucun lien, titres qui commençaient par « Brancher » ou « Connect » alors que Google complète « notion mcp ».
- Titres : « MCP Notion : connecter Notion à Claude ou ChatGPT », « Notion MCP: connect Notion to Claude or ChatGPT ». Google Workspace se présente par « Gmail et Google Drive ». Source unique : `src/lib/agentsSeo.ts`.
- Liens : les fiches proposées en bas de page sont les plus proches et tournent (`src/lib/agentRelated.ts`) ; `/skills/all` liste les skills pour développeurs dans un volet replié.
- Fiches outils : sans bloc `facts.agent`, le bloc vient de la fiche MCP (`scripts/project-agent-access.mjs`). Champ `covers` : Gmail et Google Drive mènent à Google Workspace.
- Données structurées : `CollectionPage` sur les deux guides de skills.
- Supposé : l'effet sur les positions. À mesurer dans Search Console un mois après la mise en ligne.
- Fusion avec `claude/agents-lot-2` faite en local dans `integration/essai-2026-12-26-b`.

## 2026-12-26 · Ma stack · Échap ferme la fiche d'un outil même juste après son ouverture (branche `fix/ma-stack-echap`, non poussée)

- Défaut : la touche Échap pressée dans les 20 premières millisecondes de l'ouverture était perdue (Radix n'écoute pas encore). La fiche restait ouverte, une deuxième pression la fermait. Le test `ma-stack-hero` échouait par moments pour cette raison, sur `main` aussi.
- Réparation dans `src/ds/Drawer` : le panneau traite lui-même la touche quand il a le focus et que personne ne l'a prise. Un champ à l'intérieur garde son propre Échap.
- Test : « Escape closes the tool sheet even when pressed as it opens », qui échoue à chaque fois sans la réparation.

## 2026-12-26 · Référencement · Septième lot, guide facturation et doublon monday.com (branche `claude/agents-lot-2`, non poussée)

- 6 fiches MCP : PayPal, Linear, Jotform, monday.com, Zoom, GitHub. 2 fiches outil : Synthesia et Manus. Sources officielles lues le 26/12/2026, aucun essai des produits.
- Le guide `/fr/guide/logiciel-facturation-assistant-ia` et sa version anglaise s'ouvrent à l'international : Stripe et PayPal passent en tête, les six logiciels français restent.
- Doublon monday.com, à valider par Michael : la fiche `monday`, déjà cachée et redirigée, sort du catalogue. `monday-com` reste seule ; stacks, alternatives et pied de page pointent vers elle.
- Limites des relevés : prix de Synthesia et de Manus en dollars, montants en euros estimés ; la page de confidentialité de Manus ne se lit pas automatiquement, la fiche invite à la lire.

## 2026-12-26 · Référencement · Les fiches outil mènent à leur fiche MCP (branche `claude/agents-lot-2`, non poussée)

- 26 outils avaient une fiche MCP sans que leur fiche outil y mène. Leur bloc `facts.agent` est ajouté dans `research/bundle-editorial/`, avec les faits déjà sourcés de la fiche MCP.
- Un test refuse maintenant une fiche MCP dont la fiche outil n'a pas ce bloc (`scripts/lib/agent-access.test.mjs`).

## 2026-12-26 · Référencement · Sixième lot « outils mondiaux » (branche `claude/agents-lot-2`, non poussée)

- Cap donné par Michael : ToolTrim est international, la France n'est pas la priorité. Les lots suivants visent des outils connus partout, l'anglais a le même soin que le français, et aucun nouvel outil propre à la France n'est ajouté.
- 3 fiches MCP : Semrush, Wix, Cal.com. Sources officielles lues le 26/12/2026, aucun essai des produits. Wix et Cal.com ne citent pas d'offre minimale (`plan: unknown`).

## 2026-12-26 · Référencement · Cinquième lot « réunions, schémas et MCP » (branche `claude/agents-lot-2`, non poussée)

- 2 fiches outil : Fireflies et Napkin AI. 4 fiches MCP : Fireflies, Asana, Typeform, Microsoft Clarity. Sources officielles lues le 26/12/2026, aucun essai des produits.
- Fireflies devient une alternative de Fathom, Granola et Otter.ai, Napkin de Whimsical.
- Un serveur qui s'installe sur l'ordinateur affiche maintenant les étapes données par son éditeur (`agentClients.ts`). Avant, la fiche Clarity disait que rien n'était expliqué pour Claude.
- Limites des relevés : prix de Fireflies en dollars, montant en euros estimé ; Asana ne cite pas d'offre minimale pour son serveur (`plan: unknown`) ; la page de prix de tl;dv ne se lit pas automatiquement, sa fiche attend un relevé à la main.

## 2026-12-26 · Référencement · Quatrième lot « MCP des outils courants » (branche `claude/agents-lot-2`, non poussée)

- 5 fiches MCP : DeepL, Photoroom, Framer, Todoist, MailerLite. Sources officielles lues le 26/12/2026, aucun essai des produits.
- La fiche MailerLite est reliée au comparatif `/fr/guide/mailchimp-brevo-mailerlite-assistant-ia`, dans les deux sens.
- Plafond de fichiers du build : une fiche MCP, un skill ou une page « meilleurs outils » de plus ouvre 3 fichiers, comme un outil en ouvre 16. Le deuxième lot dépassait l'ancien plafond de 9 fichiers (16 013 pour 16 004). Plafonds en octets inchangés.
- Tests du bilan d'assistant : Trello servait d'exemple d'outil jamais vérifié. Il a maintenant sa fiche, Basecamp le remplace.

## 2026-12-26 · Référencement · Troisième lot « outils IA courants » (branche `claude/agents-lot-2`, non poussée)

- 4 fiches outil : DeepL, Claude Code, Codex, Photoroom. Prix, limites et règles d'entraînement lus sur les sites officiels le 26/12/2026, sans essai des produits. Dossiers dans `research/submissions/`.
- Claude Code et Codex deviennent des alternatives de Cursor et de GitHub Copilot, Photoroom de Remove.bg.
- À relire par Michael : la note de Claude Code, rédigée par un assistant du même éditeur. Elle est identique à celle de Codex.
- Limites des relevés : page DeepL affichée en euros pour l'Allemagne ; accès gratuit de Photoroom non chiffré par l'éditeur ; TVA non précisée sur la page de Codex.

## 2026-12-26 · Référencement · Deuxième lot « outils courants et assistants IA » (branche `claude/agents-lot-2`, non poussée)

- 5 fiches MCP : WordPress.com, Mailchimp, Metricool, Trello, n8n. 4 skills officiels : Airtable (marketing, ventes) et HubSpot (nettoyage, bilan des ventes), reliés à leur serveur. Sources officielles lues le 26/12/2026, aucun essai des produits.
- 2 pages qui répondent à une question : `/fr/guide/make-zapier-n8n-assistant-ia` et `/fr/guide/mailchimp-brevo-mailerlite-assistant-ia` (et leur version anglaise). Mode `compare` de `bestOfGuides.json` : pas de classement ni de note, l'ordre du guide, des questions propres à la page.
- Liens dans les deux sens : chaque outil d'une page « avec un assistant IA » mène à sa fiche MCP, et la fiche MCP ramène au comparatif (`src/data/agents/comparisons.json`, généré par `gen-best-of-guides-data.mjs`).
- Fiche outil n8n réécrite : elle disait « entièrement gratuit ». Prix relevés sur n8n.io, licence expliquée.
- Un outil payant sans relevé de prix vérifié n'est plus affiché « Gratuit » dans ces pages (Make : le site refuse la lecture automatique, prix à relever à la main).

## 2026-12-26 · Référencement · Premier lot « facturation et assistants IA » (branche `claude/project-thread-g5j05j`, non poussée)

- Demande de Michael : compléter les fiches IA, skills et MCP côté référencement, à partir de l'analyse de Toolfolio. Ce lot : 4 fiches MCP (Abby, Shine, Axonaut, Sellsy), 2 fiches outils (Abby, Mistral Vibe, ex-Le Chat) et la page `/fr/guide/logiciel-facturation-assistant-ia` (`/en/guide/invoicing-software-ai-assistant`). Sources officielles lues le 26/12/2026, aucun essai des produits.
- Axonaut et Sellsy refaites : prix faux (Axonaut est par utilisateur, pas par entreprise), notes ToolTrim ajoutées, promotions signalées comme telles.
- « Mon astuce » au singulier quand une fiche MCP n'en a qu'une.
- 4 fiches en double ou mortes retirées avec redirections : `greensock`, `rank-math`, `surfer-ai`, `pixco` (accord de Michael).
- Suite proposée : WordPress.com, Mailchimp, Metricool, Trello, n8n, skills Airtable et HubSpot, puis un mois de mesure dans Search Console.

## 2026-12-26 · Catalogue · Descriptions passe-partout réécrites et tests de `main` réparés (branche `claude/project-thread-g5j05j`, non poussée)

- 33 fiches outils partageaient une phrase passe-partout (RH, contrats, ERP, risque fournisseur, messagerie) et 4 un slogan (Make, Stripe, Miro, Google Analytics) : textes propres à chaque outil, au « tu », en français et en anglais. Relecture et sources : `research/catalog-descriptions-2026-12-26.md` (17 fiches dont le site refuse la lecture automatique, à relire en priorité).
- UKG Pro : la version anglaise disait à tort que Dayforce appartenait à UKG ; corrigé.
- « L'avis ToolTrim » au « tu » sur 722 fiches (4 322 textes de `verdict` : « À garder si », « À éviter si », seuil). Conversion par règles, phrases à risque relues ; une quinzaine de phrases sans verbe ou mal conjuguées corrigées au passage. Puis le reste des textes français des fiches au « tu » : avantages, inconvénients, descriptions courtes et longues, textes pour Google (1 860 textes, 953 fiches). Les articles rattachés aux fiches ne sont pas concernés.
- Articles du blog au « tu » (30 articles, `posts-fr.json` et sa copie publique), phrases relues une à une.
- 20 fiches incohérentes réécrites et prix relus sur les sites officiels le 26/12/2026 (Xero, WeTransfer, Claude, Noun Project, Mega HR, Whalesync, Campaigner…) ; les estimations de tiers de Greenhouse, Cision, Meltwater, Docyt et Workday sont retirées. 17 fiches ont un plan gratuit (ou son absence) corrigé.
- « Dès X/mois » dit « en paiement annuel » quand c'est le prix annuel (177 fiches), et `scripts/research/merge.mjs` l'écrit pour les prochaines.
- Test des comptes : le serveur de test garde ses connexions ouvertes ; la coupure à 5 s faisait rejouer une requête par le navigateur et le test échouait par moments.
- Prix : les descriptions Google de `videos-social`, `backlinkgenie` et `unorouter` ne citent plus que des montants de la grille vérifiée (`seoOverridePrices.spec.ts`).
- Test `account-experience` sur téléphone : il ouvre la ligne « Compte et réglages » de l'écran « Plus » (menu du 04/12).
- Système : `Checkbox`, `FormGrid` et `FormFull` gardés, délai `@ds-pending` prolongé de 30 jours (jusqu'au 25/01/2027), à confirmer par Michael ; leur page « Soumettre un outil » reste à brancher.

## 2026-12-26 · Ma stack · Revoir une paire gardée une fois tout réglé (branche `claude/project-thread-i0la7t`, non poussée)

- Défaut : « Revoir ce choix » n'existait que pendant une autre question. Il s'affiche maintenant aussi quand il ne reste rien à trancher, une ligne par paire au-dessus de « Mes outils », en lien texte. Aucune règle CSS ajoutée.
- Annuler la révision garde le choix et rend le focus au lien. Tests : `StackFindings.test.tsx`, `technical-audit-regressions`.
- Analyse de Toolfolio (IA, skills, MCP) et liste de fiches à créer : `research/agents/toolfolio-analysis-2026-12-26.md`.

## 2026-12-26 · Stacks · Les kits métier rejoignent leurs stacks (branche `claude/project-thread-i0la7t`, non poussée)

- Reliquat de R4 : les kits « graphiste » et « consultant·e » vivaient sur deux pages sans lien. Leur contenu s'affiche maintenant dans une section « Ton assistant IA » de 4 stacks du même métier : un skill pour commencer, deux pour la suite, puis deux ou trois serveurs MCP d'outils déjà dans la stack.
- Données : `stacks` dans `research/agents/skill-kits.json` ; `scripts/project-agents.mjs` en tire `src/data/agents/stack_kits.json`, léger, pour ne pas charger les index des skills et des serveurs. La garde refuse une stack inconnue, une stack reliée deux fois et un serveur dont l'outil n'est pas dans la stack.
- Affichage : `src/components/stack/StackAiKit.tsx` reprend les lignes de « Quel outil pour quoi ? », sans nouvelle règle CSS. Une stack sans kit ne change pas.
- Deux « vous » de la page de stack passent au « tu » (« Selon tes besoins », « Ce qui mérite ton attention »).
- Les anciennes pages `/skills/kits/graphiste` et `/skills/kits/consultant` redirigent (307) vers la section de leur stack ; page, vue du système, story et `kits.json` retirés. Chaque skill porte la phrase de risque de sa fiche.
- Tests : `technical-audit-regressions` lit l'état personnel v4 (les anciennes clés ne servent plus qu'à la migration) et ne cherche plus une phrase disparue de Ma stack.

## 2026-12-26 · Agents · ToolTrim interrogeable depuis un assistant (S3, branche `claude/project-thread-bu2174`)

- Demande de Michael : « ouvre les autre chantier pour être meilleur que toolfolio », puis « on est inter, pas que français » : le serveur et sa page existent à égalité en français et en anglais.
- Serveur : `api/_mcp.ts`, cinq outils en lecture seule (`search_tools`, `get_tool`, `search_mcp_servers`, `get_mcp_server`, `search_skills`). Sans dépendance, sans session, sans compte, aucune question enregistrée. Il parle la révision MCP 2026-07-28 et celles de 2025.
- `/api/mcp` est réécrit vers `/api/tool-md?resource=mcp` : Vercel Hobby s'arrête à 12 fonctions et le dépôt en a 12.
- Données : `scripts/emit-mcp-catalogue.mjs` écrit `dist/mcp-catalogue.json` à la fin du build, avec les seules fiches du sitemap. Une nouvelle fiche publiée y entre sans rien faire.
- Recherche : les deux langues à la fois ; un mot rare pèse plus ; « facturé par siège » n'est pas de la facturation. Sans résultat, le serveur le dit.
- Page `/agents/connect` (story `Connect`), composants existants seulement ; un lien depuis les questions de `/mcp`.
- Tests : `tests/api/tooltrim-mcp.test.ts`, sur les vraies données.


## 2026-12-04 · Coquille · Pied de page refait : « La feuille » et « La coupe » (branche `claude/project-thread-u8fs1e`)

- Demande de Michael : une repasse du footer, « digne d'un site d'une entreprise du CAC 40 dans le monde de l'IA, c'est la signature de ToolTrim ». Diagnostic et deux directions dans un Claude Doc ; direction A « La feuille » choisie, twist « La coupe » validé « sur ordinateur, sans animation », badges sur l'accueil seulement. Décisions et bilan gardé / perdu dans `docs/DESIGN_DECISIONS.md` (« Pied de page »).
- Système : organisme `src/ds/Footer` (promesse, plan en cinq groupes repliés sur téléphone, bande de badges, barre du bas, coupe) ; `wordmark.svg` reprend les lettres du logo, dessinées par un masque ; fixtures et stories « Coquille / Pied de page » (à valider), avec tests de jeu à 390, 768 et 1280 px. `ShellLinkProps` accepte `hrefLang` et `lang` (liens de langue).
- Site : `src/components/Footer.tsx` remplit l'organisme (plan, pages légales, cookies, langue en toutes lettres), badges sur l'accueil seulement. Sur téléphone, la coquille cède au pied de page la place de la barre d'onglets (`--tt-footer-tail`) : son gris descend jusqu'au bas de l'écran. Le bouton des cookies garde son nom, « Préférences cookies » / « Cookie preferences » : le bandeau de consentement y renvoie et les parcours de consentement (`e2e/analytics-consent.spec.ts`, `e2e/stack-analytics.spec.ts`) le cherchent sous ce nom.
- Héritage : 323 lignes `.tt-footer*` retirées d'`index.css`, et le sélecteur mort de l'étoile filante dans `main.tsx`. Le geste `.tt-trim` reste en CSS hérité ; ses deux jetons viennent de l'organisme.
- Typographie : le système n'a pas de texte gris (`audit:typo-ds`) : la phrase de présentation, la bande de badges et la barre du bas prennent le ton des liens (entre l'encre et le gris) au lieu du gris ; la langue lue passe en graisse d'emphase ; « Préférences cookies » hérite de l'interlettrage.
- Artefact : les classes de l'organisme commencent par « S », comme celles de la coquille (`vite.config.ts`) : ses règles critiques sont partagées une fois par toutes les pages au lieu d'être copiées dans chacun des 1 228 fichiers critiques (7,5 Ko chacun, CSS du build à 44,9 Mio pour un plafond de 39,8). Bloc commun des fichiers critiques : 17,1 à 25,4 Kio, une seule fois.
- Mesures (build local, comptes éteints) : 805,4 Mio au total (856,3 avant, soit −51 Mio), HTML 683,2 Mio, CSS 36,1 Mio (39,3 avant) ; le pied de page pèse 5,4 Ko par page (9,0 avant, dont 5,9 de badges) et 11,4 Ko sur l'accueil, avec les 19 badges. Plafonds inchangés.
- Vérifié : `lint:ds`, `test:ds` (520), `audit:typo-ds` (0 écart sur 166 stories), `audit:ds-usage`, `validate:design-tokens` (dette en baisse), `typecheck`, `npm test` (1 217), build production PASS (9 min).

## 2026-12-04 · Comptes · Avis des membres sur les fiches outils, skills et MCP (PR 22, branche `claude/project-thread-zn29m4`)

- Demande de Michael : une note sur 5 et un texte, comme une « note communautaire », sur les fiches outils, skills et MCP ; connexion obligatoire pour écrire ; briques existantes. Repose sur les comptes Supabase déjà en ligne (Google et GitHub vérifiés sur tooltrim.com le 04/12) ; aucun service ajouté.
- Base : `supabase/migrations/20261204100000_item_reviews.sql` (table `item_reviews`, un avis par compte et par fiche, masquage, fonctions `service_role` seulement, suppression du compte en cascade), retour arrière et `npm run test:reviews:db` (PGlite, étape CI ajoutée). Migration appliquée par Michael dans Supabase le 04/12.
- API : `/api/reviews` réécrit vers `/api/account-profile?resource=reviews` (Hobby : 12 fonctions au plus, le dépôt en a 12), logique dans `api/_reviews.ts`, règles partagées dans `src/lib/itemReviews.ts` ; `tests/api/reviews.test.ts` (34 cas).
- Site : composant `src/ds/Reviews` (stories « Fiche outil / Avis des membres », à valider), `ItemReviewsSection` sous « Notre avis » sur la fiche outil et avant « D'autres… » sur les fiches agents, chargé à l'approche du bloc ; écrire ouvre la connexion ; retour après connexion autorisé vers `/mcp`, `/skills`, `/agents`. Back-office : onglet « Avis des membres » pour masquer ou rétablir.
- Le bloc ne s'écrit pas dans les pages pré-générées (rendu seulement à l'approche, côté navigateur) : rendu au chargement, il ajoutait ~1,5 Kio à chaque fiche et la CI (comptes activés) mesurait 874,3 MiB, au-delà du plafond. Corrigé : 852,9 MiB en local avec `VITE_STACK_ACCOUNT_ENABLED=true`. Comptes éteints, le build passe de 855,9 à 856,3 MiB (composant et styles dans les fichiers partagés) : plafond relevé à 858,5 MiB.
- À distinguer de l'avis éditorial (« Notre avis », `card`).

## 2026-12-04 · Roadmap · état des jalons de l'axe agents

- `docs/ROADMAP.md` : R1, R2 et R4 marqués publiés sur `main` (PR #14 fusionnée le 04/12/2026), ligne « Axe agents et MCP » du suivi réécrite, R3 désigné comme prochaine étape.
- Mise à jour du même jour : R3 marqué fait (PR #20 fusionnée), R5 outillé (PR #21).
- Les lots du tableau de suivi R3/R7 et R5/R6 deviennent « Ma stack R3/R7 » et « Ma stack R5/R6 », pour ne plus se confondre avec les R1 à R6 de l'axe agents.

## 2026-12-02 · Axe MCP · R4 : les fiches skills et MCP sur un seul modèle, avec garde-fous (branche `claude/r4-skills-676f97`, non poussée)

- Modèle commun : ordre narratif, panneau « L'essentiel » en 4 questions, tableau des autorisations (une ligne par type d'action, repli en liste dense avec identifiants copiables), « Mes N astuces », « Si ça ne marche pas », Source en deux groupes ; dates, typographie et redites traitées sur Word et Notion.
- Conventions d'interface appliquées (copier dans le bloc, repli plein ligne, onglets ARIA, liens externes, curseur, ancres) et page Conventions dans Storybook.
- `npm run audit:rubrique` (`scripts/check-rubrique-text.mjs`, `scripts/audit-rubrique-structure.mjs`, `e2e/rubrique.spec.ts`) : texte, structure, axe, fil d'Ariane, curseur, chevauchement ; étape ajoutée à la CI.
- Contenu : règles d'écriture (une idée par phrase, 20 mots, tutoiement, aucun jargon), libellés d'interface de Claude en français (lus dans l'aide française d'Anthropic) avec l'anglais entre parenthèses, date de la règle des clés Stripe corrigée (11 janvier 2027), prix Microsoft 365 alignés sur Microsoft France.
- Vérifié : build, `check-agents-seo-hydration` (66 pages, 0 écart), `npm test` (1 201), `test:ds` (478), `audit:typo-ds` (0 écart), `guard:agent-access`. Reste : références de captures (CI), chantier catalogue, 205 avertissements.
## 2026-11-25 · Catalogue · 8 fiches et 6 relations pour les pages /alternatives à forte demande

- Cible : les `/alternatives` EN remontées par l'update de novembre, classées sans être cliquées (Supabase position 3,2 et 21 947 impressions pour 0 clic ; Unity 25 972 ; Vault 16 652 ; Google Chat sans aucun substitut). Les pages n'offraient que 2 ou 3 alternatives et leurs titres annonçaient cette liste courte.
- 8 fiches créées depuis les dossiers `research/tool-pages/` (sources officielles lues le 25/11/2026) : GameMaker, Defold, Cocos Creator, Appwrite, PocketBase, Convex, AWS Secrets Manager, Akeyless. FR et EN, tutoiement, verdict, avantages, limites, titres SEO. Grille `pricing_v5` vérifiée pour GameMaker (99,99 $ en achat unique), Convex (25 $ par développeur) et AWS Secrets Manager (0,40 $ par secret, lu dans les exemples de la page) ; les autres n'ont pas de montant de plan relevé.
- Relations : Google Chat et Teams (Slack, Discord et l'un l'autre), Unreal (Unity et Godot devant Twinmotion et Blender, qui ne sont pas des moteurs de jeu), Supabase (+ Appwrite, Convex, PocketBase, PlanetScale), Unity (+ GameMaker, Defold, Cocos Creator), Vault (+ AWS Secrets Manager, Akeyless). Titres et descriptions des pages Unity, Supabase et Vault réécrits sur la nouvelle liste ; description de Teams passée au tutoiement.
- `scripts/apply-alternatives-batch-2026-11-25.mjs` applique le lot par édition de texte (diff minimal, relançable). Le commit ne contient que ces 14 fiches : les modifications d'un autre chantier dans `tools_v4.json` et les fichiers générés (`tools_index.json`, `llms-full*`) restent hors du commit, régénérés au build.
- Noindex : `gen-tool-subpage-noindex.mjs` exige `--window-start` et épargne les fiches absentes du catalogue au début de la période (état git), qui n'ont pas pu accumuler d'impressions. Liste : 1 028 sous-pages (660 `/prix`, 366 `/alternatives`, 2 manuelles), Google Chat FR revient dans l'index.
- Budget de fichiers du build relevé à 15 350 (15 342 mesurés), budgets en octets inchangés.
- Vérification : build production PASS (9 758 URLs), validation SEO et routage PASS, vitest 1 156 PASS (dont le contrôle des prix cités dans les surcharges SEO), typecheck PASS.
- Supabase non modifié : pas de clé service_role locale. Lecture publique : Supabase diverge déjà du JSON (Unity y a une liste vide) et ne contient pas les 8 fiches. Le HTML indexé vient du JSON (source Supabase désactivée au build). Sync à lancer avec la clé, d'abord sans `--apply`.
- Restent à relever dans un navigateur : prix Pro d'Appwrite, limites Free d'Akeyless (conflit 500/50), prix Enterprise de GameMaker, licence de PocketBase.

## 2026-11-25 · SEO · 1 094 sous-pages outil minces sorties de l'index

- Décision prise à partir des exports Search Console du 25/11/2026 (Performances, 3 mois, un export par segment : `/prix`, `/pricing`, `/alternatives`, `/avis`, `/reviews`). Juin à septembre, les sous-pages pesaient 40 % des clics (`/alternatives` 22 %, `/prix` 18 %) : une désindexation en masse aurait coupé du trafic. La règle ne retire donc que des pages sans demande.
- Règles, appliquées par `scripts/gen-tool-subpage-noindex.mjs` (relancé après un build et de nouveaux exports) : `/prix` et `/pricing` à 0 impression et moins de 250 mots rendus (704) ; `/alternatives` qui affichent « Pas de substitut établi » avec 0 clic et moins de 100 impressions (388) ; `ruby/alternatives` FR et EN, qui se classe sur le langage Ruby alors que la fiche est un service d'accueil téléphonique (2). L'export `/alternatives` est tronqué à 1 000 lignes : aucune page n'est retirée sur la seule absence de l'export.
- `src/data/toolSubpageNoindex.json` est lu par `src/lib/toolSubpageSeo.ts`, partagé par le sitemap (page retirée ; page seule sans hreflang si l'autre langue sort), le prérendu (`noindex, follow`, sans hreflang), `getAlternateLinks` et `ToolDetailPage`. Les pages restent accessibles et leurs liens suivis ; une page revient dans l'index en sortant de la liste. Aucune page `/avis` n'est touchée.
- Vérification : typecheck app et node PASS, vitest 1156 tests PASS (dont le contrat `toolSubpageSeo`), build production PASS, validation SEO PASS (9 628 URLs, contre 10 722), routage généré PASS. Navigateur : DOM hydraté conforme au HTML servi sur une page sortie, une paire indexée et une page restée seule.
- À suivre : les `/alternatives` EN remontées par l'update de novembre (Supabase position 3,2, 21 947 impressions, 0 clic ; Unity, Vault, Google Chat) sont à enrichir, c'est le gain principal.

## 2026-11-25 · SEO · comparatifs : fin des paires inversées indexées deux fois

- Audit « source primaire » des 83 comparatifs FR (contexte : core updates Google 2026, recul des agrégateurs en mars, requêtes complexes visées en décembre). Deux requêtes avaient chacune deux pages indexables et auto-canoniques : `zapier-vs-make` / `make-vs-zapier` et `asana-vs-clickup` / `clickup-vs-asana`.
- Pages gardées : `make-vs-zapier` et `clickup-vs-asana`, qui portent le verdict rédigé (fichiers `comparison-battles`). Les deux autres n'affichaient que le rendu générique (`buildFallbackContent`, 287 mots de corps pour Zapier vs Make).
- `COMPARISON_SLUG_REDIRECTS` (`src/data/comparisons.ts`) retire les deux slugs de `FEATURED_COMPARISONS`, donc du sitemap, du prérendu, de l'index de recherche et des fichiers llms. `ComparePage` redirige côté client avant tout hook. `vercel.json` ajoute deux 301 `/:lang(fr|en)/comparatif/…`, et les anciennes redirections de guide `zapier-vs-make-comparatif|comparison-2026` (vercel.json et `App.tsx`) visent directement `make-vs-zapier`, sans chaîne.
- Vérification : `tsc` app PASS, vitest 1152 tests PASS (un dépassement de délai backoffice repasse à la relance), build production PASS, validation SEO PASS (10 722 URLs, 162 comparatifs), audit statique des redirections : 0 chaîne, 0 cible morte, 0 doublon.
- Fausse alerte de l'audit écartée : les 7 guides de décision récents affichent bien leur date (« Revue éditoriale », `dateTime`).
- Reste du chantier : aucune des 83 pages ne revendique d'usage réel (mention « Aucun benchmark pratique ToolTrim » sur toutes). Prochaine étape : bloc de preuve datée et section agentique issue de `research/agent-trial/`.

## 2026-11-19 · Axe MCP · R2 : le SEO de l'avis de free (branche `claude/r2-seo-mcp-7c354f`, non poussée)

- Descriptions de recherche : les 19 `meta_description` (fr/en, 140 à 155 signes) partent du verdict et d'une situation, sans prix, quota ni durée. Seul ce champ change dans `research/mcp/*.json`.
- JSON-LD des fiches serveur (`src/lib/agentsSeo.ts`) : la FAQPage existante reçoit le verdict, les situations, les conseils et les pièges. Google n'affiche plus ni HowTo (depuis 2023) ni FAQ (depuis le 7 mai 2026) en résultat enrichi. FAQPage reste lue par Bing et les assistants. Le choix est justifié dans le commit.
- `llms.txt` (section « AI Agents ») et `llms-full.txt` (avis complet fr/en avant le catalogue, sans crochet pour ne pas gêner `api/tool-md.ts`) via `scripts/lib/llms-agents.mjs`.
- Vérifié : tsc, `npm test` (1 199), `test:seo-contracts`, `check:agents-seo` (54 pages, 0 écart), `validate:seo-generated`, `guard:agent-access`.

## 2026-11-17 · Axe MCP · section agents S1 bis : accompagner, pas un annuaire (même branche, non poussée)

- Contenu ToolTrim : demandes types, « utile si » et « moins utile si » sur les 19 fiches serveur, écrits depuis les outils documentés ; 8 besoins du hub (`research/agents/needs.json`), garde-fou testé (un besoin mène toujours à une fiche).
- Hub `/agents` : besoins, « Avec votre stack », « Par où commencer », puis toute la liste. Fiches en chapitres (ce que ça change, notre avis, trois étapes par assistant, garder la main, technique repliée). Passerelle de la fiche outil : une demande, l'avis, « Brancher Notion à votre assistant ». Vocabulaire de surface sans jargon, « MCP » gardé dans les titres SEO.
- Détail et choix à valider : `docs/ROADMAP.md`, « Fait — S1 bis » ; `docs/DESIGN_DECISIONS.md`, « À arbitrer ».

## 2026-11-17 · Axe MCP · section agents S1 (branche `claude/distracted-grothendieck-64ebde`, non poussée)

- Données : bloc `facts.agent` sur 20 fiches (dont `status`, `capabilities`, `setup`, `safeguards`), 19 fiches serveur `research/mcp/` (catalogue d'outils, installation recopiée de la doc éditeur, clients cités) et 60 skills officiels `research/skills/`, documentation éditeur consultée le 16/11. Projections `agentAccess` (tools_v4, index réduit) et `src/data/agents/*.json`, garde-fou `npm run guard:agent-access` en CI.
- Interface : `src/ds/AgentSheet` (fiches serveur et skill), `src/ds/AgentAccess` (passerelle de la fiche outil), pages `/agents`, `/mcp`, `/skills` et leurs fiches FR/EN avec rendu serveur et sitemap ; `HostPage` ne sert plus la famille `mcp` ; entrée « Agents IA » dans la navigation.
- Guide pilier FR/EN « MCP pour freelances non-développeurs ».
- Manques et arbitrages : `docs/ROADMAP.md`, « Fait — S1 ». À valider par Michael ; références visuelles non posées.

## 2026-11-10 · Back-office · édition de la fiche sur une page

- La fiche présente ses valeurs par section et ouvre les champs dans le bloc ou l’offre à modifier. Terminer applique les changements au brouillon et Annuler écarte uniquement les saisies du bloc.
- Les usages se choisissent dans le vocabulaire ToolTrim. Les offres présentent leur montant, leur unité et leur période, avec ajout provisoire, édition, déplacement et retrait réversible.
- La recette utilise des comptes et des données de test pour la sauvegarde, l’aperçu et la publication groupée.

## 2026-11-12 · SEO · comparatifs : la situation du scénario est rendue

- Le contrat `ComparisonDecisionGuide` porte un champ `situation` (« Vous documentez des processus », « Vous voulez vendre vite, sans technique ») que la carte « Notre avis » ignorait : la page nommait l'outil sans dire à quel cas d'usage la recommandation répondait.
- `ComparisonDecisionPage` transmet et affiche désormais la situation au-dessus du choix, dans `.cp-glance-situation` (12 px, muted, Inter Tight 600). Les scénarios génériques, qui n'en ont pas, ne rendent rien.
- Vérification visuelle au navigateur sur les trois pilotes FR (DeepSeek/ChatGPT, Notion/Trello, Shopify/WooCommerce) et sur DeepSeek/ChatGPT en EN : les deux cartes affichent chacune leur situation, sans débordement ni changement de hiérarchie.
- Effet sur la mesure de l'action 9 : 1 490 / 1 415 / 1 325 mots de corps en FR, 1 284 / 1 261 / 1 238 en EN. Build production PASS, validation SEO PASS (10 726 URLs).

## 2026-11-12 · SEO · comparatifs : trois pilotes enrichis au-delà de 1 200 mots

- Action 9, premier lot. Trois comparatifs passent du contenu générique (`buildFallbackContent`) à un guide de décision complet, en FR et EN : `deepseek-vs-chatgpt`, `notion-vs-trello`, `shopify-vs-woocommerce`.
- `src/data/comparisonDecisionGuidesPilot.ts` réutilise le contrat `ComparisonDecisionGuide` déjà employé par `chatgpt-vs-claude` et `activecampaign-vs-klaviyo` : aucun composant ni balisage modifié. Le guide alimente le prérendu et le client par la même source, donc pas de divergence à l'hydratation.
- Mesure dans le corps de page (`<article class="cp-guide">`, balises équilibrées) : 1 472 / 1 403 / 1 313 mots en FR, 1 267 / 1 252 / 1 224 en EN. Témoins génériques mesurés de la même façon : 430 à 493 mots de médiane sur les 83 pages de chaque langue. Quatre pages par langue dépassent désormais 1 200 mots, dont les trois pilotes.
- Les prix restent ceux du catalogue (relevés du 25/09/2026) et chaque affirmation de coût renvoie à une page officielle listée dans `sources`. Aucun chiffre inventé, aucun benchmark pratique revendiqué.
- `comparisonSchema` et `ComparePage` lisent aussi ces guides : `datePublished`/`dateModified` valent 2026-11-12 des deux côtés, et la description de page reprend l'intro du guide au lieu du texte générique.
- Vérification : `typecheck:app` PASS, build production PASS (13 292 pages HTML, budget 15 262 fichiers / 854,2 MiB), `validate:seo-generated` PASS (10 726 URLs), tests `comparisonSchema` (7) et `toolSchema` (6) PASS.
- Reste 79 comparatifs sous 1 200 mots. Le lot suivant doit être choisi par demande réelle : l'export Performances de Search Console reste bloqué (scope), donc aucun tri par impressions n'est possible pour l'instant.

## 2026-11-11 · SEO · revue senior 2 : unification résiduelle client/prérendu

- Seconde passe de revue senior sur les lots « fiches outils » et « comparatifs ». Deux divergences résiduelles corrigées :
  - `src/pages/ToolDetailPage.tsx` calculait `displayPrice` avec `nativePriceFromTool(tool)` (sans devise), là où le prérendu utilise `toolDisplayPrice(tool, lang)` qui choisit le plan selon la devise de la page. La FAQ client et la FAQ prérendue pouvaient donc citer un prix de référence différent. Le client utilise désormais l'aide partagée.
  - `src/pages/ToolDetailPage.tsx` résolvait les alternatives à la main, alors que le prérendu passe par `resolveToolAlternatives`. Les deux listes pouvaient diverger selon le catalogue chargé. Le client utilise désormais la même fonction.
- Vérification : `typecheck:app` et `typecheck:node` PASS, build production PASS, `validate-generated-seo` PASS (10 726 URLs), tests `toolSchema` (6) et `comparisonSchema` (7) PASS.
- Aucun changement sur les sous-pages `/prix` et `/avis` (conservées telles quelles, par décision).

## 2026-11-11 · SEO · fiches outils : un seul constructeur de balisage

- `src/lib/toolSchema.ts` : `SoftwareApplication` + `Review`, `WebPage` et `FAQPage` sont construits une seule fois, pour le prérendu (`vite.config.ts`) et pour le client (`ToolJsonLd`). `setJsonLd` écrivant dans le bloc existant par id, deux constructeurs se remplaçaient l'un l'autre à l'hydratation.
- Défaut principal : le prérendu posait une `FAQPage` de **4 questions** quand la FAQ visible en compte **5 ou 6**, et répondait « Prix vérifié par ToolTrim. » là où la page affiche une date. Le HTML lu par Google décrivait donc une FAQ qui n'était pas celle de la page. Le client effaçait par ailleurs `Review.name` et `offers.url`.
- Mesure après build complet (PASS) : `FAQPage` à 5 questions sur 1 132 fiches, 6 sur 119 ; `Review.name` 1 251/1 251 ; `offers.url` 790/793 ; `WebPage.name` égal au `<title>` 1 251/1 251 ; 0 JSON invalide. Avant : 4 questions partout, `Review.name` et `offers.url` absents après hydratation.
- Règle d'offre unifiée et conservatrice : aucune offre annoncée pour une fiche incluse dans une suite, en bêta, arrêtée ou d'accessibilité inconnue (794 → 793 offres).
- `src/lib/toolSeo.ts`, `toolFaq.ts`, `toolTrimScore.ts`, `pricing.ts`, `currency.ts` : imports `@/` convertis en chemins relatifs, seuls résolubles quand `vite.config.ts` charge le module (l'alias n'y existe pas).
- 4 tests dans `src/lib/toolSchema.test.ts` : la `FAQPage` doit reprendre mot pour mot les questions et réponses de `buildToolFaqs`.
- Revue technique avant commit : l'URL produit est résolue par `toolProductUrl` (site officiel, sinon lien affilié) — le client ne pouvait plus publier une autre URL que le prérendu sur la même fiche ; `WebPage` porte `@id` = URL et `SoftwareApplication` un `@id` + `mainEntityOfPage` (les renvois entre nœuds pointaient dans le vide) ; la `Review` est omise quand la note n'est pas calculable, une fiche incomplète ne peut plus faire échouer le build ; l'`Article` des comparatifs reçoit `image`, propriété requise par les consignes Article.
- Contrôle structurel des 13 289 pages du build : 0 JSON invalide, 0 `Article` sans image/auteur/date, 0 `WebPage` sans `@id`, 0 `FAQPage` vide ou à questions dupliquées, 0 fil d'Ariane mal numéroté, 0 doublon de bloc.

## 2026-11-11 · SEO · comparatifs : Article, Person et about au prérendu

- `src/lib/comparisonSchema.ts` : construction unique du JSON-LD des comparatifs, appelée par le prérendu (`vite.config.ts`) et par le client (`ComparePage`). Le client annonçait un `Article` que le prérendu n'émettait pas — il ne posait qu'un `BreadcrumbList`. Googlebot, qui lit le HTML prérendu, ne voyait donc ni `Article`, ni auteur, ni `about` sur les 166 pages comparatives, les plus transactionnelles du site.
- L'auteur passe d'`Organization` à `Person` (Michael Bloch, directeur créatif, lien vers `/about` dans la langue de la page), avec `datePublished`, `dateModified` et `about` = les deux `SoftwareApplication` du duel.
- Dates par priorité et non par maximum : guide éditorial, puis duel, puis donnée des fiches. Une date de donnée plus récente écrasait la date de relecture affichée sur la page (vu sur `chatgpt-vs-claude`, balisage au 25/09 pour un guide daté du 20/09).
- Mesure sur le build : 166 pages (83 FR + 83 EN) avec `Article`, auteur `Person`, `about` à deux entrées, dates ISO, URL égale au canonical ; 0 JSON invalide ; 7 tests dans `src/lib/comparisonSchema.test.ts`.
- Limite assumée : le contenu reste mince (médiane 619 mots en FR, 541 en EN, 82 des 83 comparatifs sous 1 200 mots). C'est le second volet de l'action 9, non traité ici.

## 2026-11-11 · SEO · recette post-déploiement : contrôle des shards llms-full

- `verify:postdeploy` passe de 19 à 20 contrôles. Il lit les familles annoncées dans `/llms.txt`, récupère chaque `/llms-full/{famille}.txt` sur la base vérifiée (donc `--base` fonctionne en préprod), et exige : HTTP 200, contenu texte, JSON valide, compte de fiches conforme à l'index, et partition exacte — la réunion des shards doit égaler le catalogue de `/llms-full.txt`, sans doublon. Un libellé de famille différent de son URL échoue aussi.
- Double preuve : contre un `dist` local, « 24 shards · 1251 fiches · partition exacte » en PASS ; contre la production actuelle, FAIL « aucun shard indexé dans llms.txt », ce qui est exact tant que le lot n'est pas déployé.
- Fichiers : `scripts/verify-production-postdeploy.mjs`, étude §13. Aucun commit.

## 2026-11-11 · GEO · llms-full.txt découpé par famille

- `llms-full.txt` pèse 2,61 Mo : aucun agent ne l'ingère utilement en une requête. Le catalogue est désormais aussi publié en 24 shards par `categoryId` (`public/llms-full/{family}.txt`, miroir dans `dist/llms-full/`), avec le même schéma d'enregistrement que le fichier complet.
- Le découpage est strictement additif : `llms-full.txt` reste publié avec le même contenu, parce que `api/tool-md.ts` le lit à chaque requête (cache 1 h) et que `verify:postdeploy` vérifie son HTTP 200. Aucun consommateur existant n'est modifié.
- `llms.txt` gagne une section « Catalogue Shards » listant chaque famille avec son nombre exact de fiches et son URL. Le générateur refuse de publier si les shards se recouvrent ou ne couvrent pas exactement le catalogue du sitemap.
- `src/lib/llmsFiles.test.ts` : deux tests ajoutés (partition sans recouvrement ni perte, index exact dans `llms.txt`). Le plus gros shard reste `creation` (351 fiches, 706 Ko) : une subdivision plus fine serait à décider si un usage réel le réclame.
- `scripts/audit-build-output.mjs` : les 24 shards portent l'artefact mesuré à 15 260 fichiers et 852,7 MiB, au-delà des plafonds de 15 245 fichiers et 852 MiB — l'audit échouait, donc le build Vercel s'est arrêté sur « Budget et doublons de l'artefact » (15260 > 15245, 853,9 > 852,0 MiB). Plafonds relevés à 15 265 fichiers et 856 MiB, dimensionnés sur la mesure Vercel (853,9 MiB, soit 1,2 MiB de plus que les 852,7 MiB locaux pour le même arbre) et non sur la mesure locale, qui n'aurait laissé que 0,1 MiB de marge. Le HTML reste à 735,9 MiB sur Vercel : l'ajout ne coûte rien par page.

## 2026-11-11 · SEO · Review des fiches : cadrage corrigé et balisage daté

- La recommandation de l'étude (« supprimer le `Review`/`Rating` auto-déclaré, non conforme ») reposait sur une lecture erronée de la règle Google. La restriction « self-serving » vise les avis portant sur sa propre entité (`LocalBusiness`, `Organization`) ; un média qui note un outil tiers est le cas autorisé, et `SoftwareApplication` reste dans les types éligibles aux review snippets. Supprimer le balisage aurait fait perdre un rich result.
- Le balisage est conservé et renforcé : `datePublished` / `dateModified` sur le `Review` depuis `pricing_v5.verified_on`, auteur `Organization` avec `url`, note sérialisée au même format (chaîne `toFixed(1)`) des deux côtés, et `reviewBody` non tronqué — le prérendu coupait à 280 caractères alors que le client servait le texte entier, donc deux versions divergentes pour la même URL.
- Fichiers : `vite.config.ts` (fiche et sous-pages `/prix`, `/avis`), `src/components/tool/ToolJsonLd.tsx`. L'absence d'`aggregateRating` reste volontaire : une note éditoriale unique n'est pas un agrégat d'avis.
- Étude mise à jour : §5.5 (cadrage corrigé, sources à l'appui), §6 action 10, §9.1 et §9.2. Vérifié par `typecheck:node`, `typecheck:app` et un build complet (7 506 blocs `Review` analysés dans le HTML prérendu).

## 2026-11-11 · SEO · priorisation des réécritures par manque à gagner

- Nouveau `scripts/analyze-gsc-performance.mjs` (alias `npm run analyze:gsc-performance`) : à partir des exports Performances (Pages et Requêtes), il chiffre pour chaque page `impressions × (CTR attendu à la position − CTR réel)` et range chaque ligne dans une action — réécrire (prioritaire sous 1 % de CTR, sinon normale), approfondir au-delà de la position 20, protéger si la page dépasse la courbe, sous le seuil si elle manque d'impressions.
- La courbe de CTR n'est pas cachée : trois profils explicites (`composite` par défaut, `awr2026` desktop US juillet 2026, `prudent`), plus `--curve-file`. Le rapport imprime toujours celle qui a servi, parce que les études publiées vont de 7,1 % à 39,8 % en position 1.
- La cannibalisation n'est calculée que si un export requête × page est fourni : les exports « Pages » et « Requêtes » ne permettent pas d'attribuer une requête à une URL, et le script le dit au lieu d'inventer.
- Deux défauts trouvés en test et corrigés : le signe `%` était retiré sans être appliqué (« 1,0 % » valait 100 %, ce qui faisait tomber les pages à fort manque à gagner dans « rien »), et les zones d'action laissaient un trou entre « réécrire » et « approfondir ».
- Vérifié : les opportunités de chaque ligne sont recalculées indépendamment en Python depuis la même courbe et concordent, cannibalisation détectée sur un cas à deux pages, profil `awr2026` divisant le manque à gagner total (339 → 10 sur le jeu de test), exécution déterministe, code de sortie 1 avec message clair si une colonne manque. Aucun commit.

## 2026-11-11 · SEO · sondage InspectUrl pour retrouver les pages non indexées

- Nouveau `scripts/gsc-inspect-plan.mjs` (alias `npm run audit:gsc-probe`). Le rapport « Indexation des pages » n'ayant pas d'équivalent dans l'API Search Console, le seul accès programmatique à un état d'indexation est `InspectUrl`, une URL à la fois. Le script prépare un sondage stratifié déterministe sur le sitemap (10 726 URLs, 20 familles), avec plan de quota par lots de 8 et rendement attendu.
- Second mode `--classify` : convertit les réponses `InspectUrl` (formes API `inspectionResult.indexStatusResult` ou objet nu) en `export-synthetique.csv` au format Search Console, directement consommable par `audit-seo-coverage.mjs --all --live`. Il détecte aussi les divergences `googleCanonical` / `userCanonical`.
- Mesuré : 300 URLs tirées (38 lots de 8, 15 % du quota journalier), ~47 URLs « explorée, non indexée » attendues à 15,7 % de base, tirage reproductible (deux exécutions identiques, 0 doublon). Conversion testée sur sept états réels (`Crawled - currently not indexed`, `Duplicate, Google chose different canonical than user`, `Excluded by 'noindex' tag`, `Page with redirect`, `Submitted and indexed`, `URL is unknown to Google`, réponse vide) et chaînage vers le classifieur validé.
- Limites écrites dans le plan généré : sondage et non recensement, état `InspectUrl` mis en cache par Google, et URLs hors sitemap inaccessibles à cette méthode. Aucun commit.

## 2026-11-11 · SEO · recette post-déploiement automatisée

- Nouveau `scripts/verify-production-postdeploy.mjs` (alias `npm run verify:postdeploy`) : la checklist de recette devient une porte exécutable, code de sortie 1 dès qu'un contrôle échoue, 0 si tout passe (un SKIP ne fait pas échouer).
- Contrôles invariants : redirection racine vers `/en`, statut 200 + canonical autoréférente + hreflang fr/en/x-default sur dix pages clés, `og:image` du guide sans origine concaténée, métadonnées de fraîcheur (`data-verified-date`, `data-freshness`, `ai-summary`) cohérentes et datées de moins de 180 jours, `lastmod` réellement varié sans date future, catégories toujours `noindex, follow`, 404 réels, `llms.txt` / `llms-full.txt` servis non vides.
- Aucun chiffre de catalogue n'est codé en dur : les valeurs exactes restent optionnelles (`--expect-sitemap-urls`) pour épingler une release. `--base` permet de viser la préprod, `--allow-indexed-categories` d'anticiper la refonte des hubs.
- Tests exécutés : production réelle 19/19 PASS (dont 66 valeurs de `lastmod` et 10 726 URLs), échec simulé par valeur épinglée → code 1 avec le contrôle fautif nommé, base injoignable → code 1 sans plantage et 19 FAIL explicites. Aucun commit.

## 2026-11-11 · SEO · script d'échantillonnage du rapport Couverture

- Nouveau `scripts/audit-seo-coverage.mjs` (alias `npm run audit:seo-coverage`) : il ingère l'export CSV Couverture / Indexation des pages de Search Console dès qu'il est fourni, filtre le motif « explorée, actuellement non indexée », tire un échantillon stratifié déterministe par famille, enrichit chaque URL en direct avec `--live` (statut, canonical, robots, title, mots, JSON-LD) et classe doublon / thin / hors intention / à qualifier avec la preuve de chaque verdict.
- Formats couverts : exports FR et EN, séparateur `,` ou `;`, BOM, guillemets échappés, colonnes `Reason`/`Status` et ancienne `Validité`; `--col-url` et `--col-reason` permettent de forcer une colonne.
- Limites assumées dans le rapport : les doublons sont mesurés dans l'échantillon (plancher, pas recensement) et « hors intention » reste une suspicion argumentée, faute de données de requête.
- Tests exécutés : `node --check`, quatre exports de contrôle (EN virgule + BOM, FR point-virgule + en-têtes accentués, colonne `Validité`, motif absent → sortie 1 avec liste des motifs présents), déterminisme vérifié sur deux tirages identiques, puis `--live` sur quatre URLs de production (4 × 200, sitemap de 10 726 URLs lu, classement cohérent). Aucun commit, aucun déploiement.

## 2026-11-11 · SEO · état d'avancement de l'étude

- `docs/SEO_ETUDE_2026-11-10.md` reçoit une section 9 « État d'avancement au 11/11/2026 » : livré et vérifié (actions P0-1 à P0-4, P1-8 et l'arbitrage des sous-pages), reste à faire avec dépendances et blocages, arbitrages à trancher, mesures encore manquantes, et entrées nécessaires pour lancer l'action 5.
- Deux incohérences consignées : la cible « ≤ 3 500 URLs indexables » est incompatible avec le maintien de `/prix` et `/avis` (10 008 URLs outils) et doit être rebasée par famille ; les 16 redirections vers des cibles `noindex` restent à trancher avec la refonte des hubs.
- Aucun changement de code, de donnée ni de build. Rien n'est commité.

## 2026-11-10 · Catalogue · rattachement des 28 fiches orphelines

- Treize identifiants de catégorie hérités (`assets`, `illustration`, `design`, `publishing`, `video`, `marketing`, `3d`, `photo`, `ai-code`, `website-builders`, `developer-tools`, `motion-design`, `audio`) ne correspondaient à aucune des 24 catégories : 28 fiches restaient invisibles depuis les pages catégorie.
- Rattachement : 17 fiches en `creation`, 3 en `communication`, 2 en `analytics`, 2 en `prototyping`, 1 en `storage`, 1 en `email-productivity`, 1 en `nocode-web`, 1 en `design-tools`. `georankers` portait un `categoryId` explicite (`marketing`) qui primait sur `category` : aligné sur `analytics`. Les tableaux `tools` de `categories_index.json` sont mis à jour (27 ajouts, `pterocos` y figurait déjà).
- Vérifié sur le build : 0 fiche orpheline, `photopea`, `krita`, `adobe-stock` et `reaper` présents dans `creation-design`, `klaviyo` dans `email-marketing`, `georankers` dans `analytics`. Sitemap inchangé (10 726 URLs), build production PASS.
- Les catégories restent `noindex` : aucun effet d'indexation attendu avant la réouverture des hubs.

## 2026-11-10 · SEO · audit des redirections

- Nouvel audit reproductible `scripts/audit-seo-redirects.mjs` : analyse statique des 283 règles de `vercel.json` (doublons, chaînes, destinations absentes du build, `canonical` divergente, cibles `noindex`) puis rejeu en direct avec `redirect: "manual"` pour compter les sauts réels.
- Résultat : 154 règles à source exacte et 129 à motif, 0 doublon, 0 chaîne, 0 cible morte, 0 cible non canonique, 0 lien `www` dans `dist/`. 279 sources rejouées en production : toutes en un seul saut, statut final 200, destination conforme.
- 16 règles pointent vers une page `noindex` (14 anciens slugs de catégorie, 2 vers `/ma-stack`) : sans effet sur les chaînes, mais à arbitrer avec la réindexation des hubs.
- Les 5 571 « pages avec redirection » de Search Console comptent des URLs, pas des règles. Validation : script `node --check` + exécution complète PASS. Aucun commit, aucun déploiement.

## 2026-11-10 · SEO · `lastmod` adossé à la donnée et `og:image` des guides

- Le sitemap n'écrit plus la date du build sur toutes les entrées. Chaque URL reçoit la dernière date réellement connue : `pricing_v5.verified_on`, `lastActivityVerifiedOn` ou `researchedOn` pour une fiche et ses sous-pages, la fiche la plus récente pour une catégorie, les deux fiches comparées pour un comparatif, les outils de la stack pour une stack, `post.date` pour un guide. Sans date source (accueil, listings, pages fixes, best-of), la balise `lastmod` est omise plutôt que fabriquée.
- Mesure sur le build : 10 726 URLs, 66 valeurs de `lastmod` distinctes (2026-01-27 → 2026-11-10) au lieu d'une seule, 2 010 URLs sans `lastmod`. Les 166 comparatifs et 424 stacks indexables restent datés.
- `og:image` et `twitter:image` des guides ne préfixent plus une couverture déjà absolue : `absoluteAssetUrl()` ne touche qu'aux chemins relatifs. Vérifié sur le HTML généré, aucune occurrence de `tooltrim.comhttps` dans `dist/`.
- `index.html` ne contient plus ni date ni compteur figés : les jetons `%CATALOG_VERIFIED_DATE%` et `%CATALOG_TOOL_COUNT%` sont remplacés au build depuis `src/data/tools_v4.json` (dernière vérification tarifaire, taille du catalogue). Le prérendu recopiant `dist/index.html`, les 13 291 pages générées portent `2026-11-10` et « 1,360 tools » ; zéro jeton résiduel dans `dist/`.
- Validation : `npm run typecheck:node` PASS, build production complet PASS (budgets inclus). Aucun commit, aucun déploiement.

## 2026-11-10 · Back-office · édition et aperçu des fiches

- La fiche auteur conserve ses champs et ses offres dans une composition allégée. Un aperçu privé du brouillon permet de parcourir les sous-pages et de revenir à la même session d’édition.
- La revue de publication groupée occupe une vue distincte ; les contrôles de version et la confirmation restent en place. Les stories restent à valider.
- Après revue, le titre d’administration reste visible au défilement, la rubrique active se distingue en sombre et la pagination conserve le focus. La revue de publication annonce son titre au clavier et l’aperçu ne lance pas de lecteur vidéo tiers.

## 2026-11-10 · Back-office · en-têtes et lien de détail

- Après revue : navigation de compte atomique et focus robuste au chargement asynchrone ; liste de fiches du système avec actions secondaires, lignes utilisateurs simplifiées et export associé aux onglets du diagnostic.

- Ajout d’un en-tête de page du système, stories à valider, action de publication portée par le catalogue et détail utilisateur associé à l’URL. Le rechargement de la liste conserve le détail ouvert.

## 2026-11-09 · Back-office · navigation unifiée

- La déconnexion admin utilise le garde du brouillon, le menu mobile annonce les sorties bloquées, et les clics modifiés de changement de langue préservent la saisie. Le diagnostic utilise la même URL Supabase configurée que l’authentification.

- Les rubriques d’administration occupent le cadre partagé sur ordinateur et le menu sur mobile ; le retour au site reste disponible avant connexion et les rubriques apparaissent après vérification côté serveur.
- Les sections suivent l’URL et l’historique, avec conservation du garde de brouillon du catalogue. Les stories restent `a-valider` ; vérification visuelle finale à effectuer.

## 2026-11-10 · Catalogue · Influnity, Micro Man et Noryzia

- Ajout des fiches FR/EN, des logos et des visuels officiels. Les badges ToolTrim ont été vérifiés sur les sites des éditeurs, dont la page Presse de Micro Man.
- Les tarifs distinguent les frais à la transaction d’Influnity, la facturation électronique à l’unité de Micro Man et les forfaits Association et Essentiel de Noryzia selon sa page Tarifs.

## 2026-11-09 · Back-office · corrections de fiabilité de l’édition directe

- Une offre payante sans référence est présentée comme prix non communiqué et ne reprend pas les anciens prix ; les changements tarifaires exigent une référence éligible avant publication, sans bloquer la sauvegarde du brouillon ni les données historiques inchangées.
- L’annulation d’une offre respecte les faits liés actuels et les choix de référence ; la suppression du brouillon enregistré demande confirmation. La provenance conserve sa date et son montant sur une seule ligne à 390 px.
- Tests ciblés applicatifs et API, typecheck et story mobile vérifiés localement. Les étiquettes EN, les refus silencieux sous droits partiels et le test IME intermédiaire restent différés selon la revue finale.

## 2026-11-09 · Back-office · édition de fiche dans le système de design

- Les contrôles et la mise en page de l’éditeur utilisent des CSS Modules et les jetons de `src/ds`. Les champs de prix s’empilent dans la carte en édition. Les gabarits publics conservent leur balisage hors édition.
- Storybook couvre les contrôles et l’édition à partir d’une fiche Notion et d’un brouillon incomplet, en français et en anglais. Les stories restent marquées `a-valider` en attente de la revue visuelle.

## 2026-11-06 · Back-office : recette de l’édition directe des fiches

- Recette locale sur les données réelles de Notion, Attio, Asana et Chronokura, plus une fiche sans offres ni notation : ouverture sans modification, champs typés, premier ajout, ordre, annulation après modification voisine, IME et brouillon relu à l’identique. Parcours FR/EN à 390, 768 et 1 440 px ; aucun catalogue réel publié par les tests.
- Les listes de vocabulaire et leurs options sont conservées entre les frappes. Mesure locale Notion, tous les réglages ouverts : médiane événement→image de 73,2 à 28,2 ms ; observation de recette, sans garantie de latence.
- Corrections d’intégration : le prix JSON-LD prérendu suit désormais la devise de la page (Attio : 39 EUR en français, 44 USD en anglais) ; le hero grandit avec les réglages et ses traductions occupent toute la grille ; retrait des champs optionnels/offres par pictogramme Iconoir accessible avec annulation conservée. Le texte explique l’effet d’un prix partagé sur l’autre langue.
- Vérifications ciblées finales : 89 tests applicatifs, puis les 29 tests de contrôles après correction de leur typage ; typecheck complet, chargement Node natif des quatre API et gate des tokens passent. Les 7 parcours d’édition passent sur six cas initiaux plus la reprise isolée EN390 après une navigation pendant le formatage des sources. Six parcours de parité HTML généré/hydraté et deux de contraste clair/sombre passent. Captures du haut de fiche, des prix et des réglages avancés relues en FR/EN à 390 et 1 440 px.
- Avant les derniers ajustements d’icônes/grille : suite applicative complète 1 114 tests, API avec Redis réel 428 tests, Ma Stack 238 tests et build de production complet passent. Le nouveau `main` concurrent doit encore être intégré puis le build final relancé. Les anciennes assertions comptes/Ma Stack ne donnent pas une CI globale verte sur cette base ; leur évolution amont reste à vérifier après fusion.
- Les doublons JSON-LD SSR/client, certaines étiquettes de vocabulaire EN et l’explication du refus d’opérations de collection sous droits partiels restent documentés. Aucun fait catalogue ni artefact généré inclus. Commit local uniquement : push, déploiement Vercel READY et sauvegarde/relecture authentifiée réelle restent des étapes de release séparées.
## 2026-11-06 · Design system refait sur une base saine : Storybook, CSS Modules, tests visuels ; Budget et Répartition

- Process refondu (spec et plan dans `docs/superpowers/`) : les composants React de `src/ds/` sont la seule source, montrés dans Storybook dans tous leurs états réels (FR/EN, données extrêmes, 390/768/1280, clair/sombre). Chaque module suit le circuit brief validé, stories d'abord, composant, revue par un agent indépendant, validation de Michael, références, intégration et retrait de l'ancien code.
- Socle : jetons dans `src/ds/tokens.css` (valeurs calculées identiques avant/après), CSS Modules et Stylelint (jetons seulement, ni `!important` ni `:global`), invariants de mise en page et accessibilité (axe) sur chaque story, captures comparées au pixel en CI dans l'image Playwright, workflow « Visual baselines » lancé à la main après validation.
- Carte Budget (vue d'ensemble de la stack et de son coût) et carte Répartition (domaines puis outils, part ouverte qui se détache de l'anneau sur carte large) intégrées à Ma stack ; jauge de coupe reconstruite dans le système pour la carte Décision. Jetons validés : espacements `--tt-space-*`, tuile de logo, couleurs de domaine `--tt-area-*`, bleu des traits `--tt-brand-mark` ; chiffres d'affichage lisibles (`displayFigure`).
- Défauts trouvés en route et corrigés : `test:ds` tournait en réalité à 1 200 px pour toutes les « largeurs » (corrigé, mesuré) ; le contrôle de débordement échouait à travers `display: contents`, ce qui avait fait entrer des écrans d'erreur Storybook dans les références à 390 px (références recalculées, le test visuel refuse désormais l'écran d'erreur).
- Vérifié : 1 022 tests unitaires, 238 Ma stack, 95 du système aux trois largeurs, e2e Ma stack ; `pricing-audit` « recorded saving » échoue comme avant (texte retiré par `5529fca2`, en to-do).

## 2026-10-30 · Ma stack sur le système, du fil d'Ariane au pied de page

- Fil d'Ariane (tout le site) en molécule `.tt-crumbs` ; atome titre de section ; étiquettes `.tt-tag--overlap` / `--live`. Un pont d'atomes branche l'en-tête, les titres de section, les groupes, les cartes d'outils, « À découvrir », le budget et le pied de page sur les tokens d'atome.
- « Vos usages » devient l'organisme `.tt-usage` de la planche : répondre à la souris fait avancer (700 ms pour lire la phrase), « Passer » / « Suivant » / « Terminer » au bout de l'échelle, retour et pause dans l'en-tête, échelle en barres fines. Au clavier, les flèches choisissent sans avancer. Test ajouté.
- Vérifié : 1 045 tests, typecheck, gate, e2e accessibilité et hero Ma stack. Échecs connus inchangés : `pricing-audit-regressions` ×3 (déjà en to-do), fluidité instable sur serveur de dev.

## 2026-10-30 · Design system : la couche d'atomes

- Le système partagé est rangé en couches : tokens, atomes (token composite + classe), molécules, organismes. La carte de décision, la carte de verdict et les surcharges du site lisent les tokens d'atome : modifier un atome se répercute partout.
- Planche : chapitre « Atomes » (chaque atome, sa classe, ses tokens, où il est utilisé) et atelier qui modifie les atomes en direct et copie les réglages ; organismes « budget » et « vos usages » dessinés uniquement en atomes (molécules « part d'un total » et « échelle d'usage »). Déclaration UTF-8 ajoutée à la source de la planche.
- Site : carte de décision inchangée visuellement, désormais branchée sur les atomes. 1 044 tests, typecheck et gate passent.

## 2026-10-30 · Ma stack : la carte de décision redessinée dans le système

- Organisme `.tt-decision` et molécule `.tt-choice` (carte de verdict) ajoutés au système partagé, dessinés dans la planche (chapitre 06, « Décider »), puis appliqués à la carte de décision de Ma stack : tuile gris froid, surtitre et étapes en traits fins, titre en Uncut Sans, phrase en Inter, trois cartes de verdict en rangées (logo, « Garder X », ce qui quitte la stack, montant vert du gain), « Garder les deux » en dernier. Choix retenu : anneau bleu et coche qui rebondit ; les autres s'effacent ; validation en 180 ms conservée.
- Fond teinté, pastille bleue, faces centrées et inclinées retirés ; les boutons quittent les classes `mf-face` / `mf-duel-both` (couches historiques en `@layer` avec `!important`) pour `mf-choice--keep` / `mf-choice--both`. Tests unitaires et e2e alignés.
- Vérifié : 1 044 tests, typecheck, gate, e2e fluidité des décisions et hero Ma stack. Les e2e `account-experience` exigent la messagerie locale et les fournisseurs OAuth du banc dédié, absents du serveur de dev.

## 2026-10-30 · Design system : les cas du site tranchés

- Chapitre « À passer en design » de la planche : 9 cas réglés, 1 planifié, rangés en atomes, molécules et organismes.
- Ma stack : jauge de coupe (`.tt-cutgauge`, système partagé) sous le budget dès qu'un montant est à examiner ; carte choisie du duel entourée de bleu, montant en vert, validation en 180 ms conservée ; « Passer » en bouton gris.
- Soumettre un outil et Contact passent au vouvoiement ; tests unitaires et e2e alignés.
- Champs du site au filet et halo bleu de la planche ; texte indicatif en gris.
- Exception écrite : le bandeau de consentement garde deux boutons de même poids.
- Planifié : vouvoiement du catalogue (≈ 1 800 phrases, source Supabase), chantier de contenu relu à la main.
- Typecheck, 1 044 tests, gate des tokens, e2e soumission (16), accessibilité et hero Ma stack passent.
- Suite design : atomes « retour » (toast d'encre), « attendre » (reflet `.tt-skeleton` et phrase `.tt-loadcap`, composant `LoadingCaption`) et molécule « carte qui s'incline » (`[data-tt-tilt]`, cartes « À la une » de l'explorateur) ajoutés au système partagé et appliqués.

## 2026-10-30 · Design system : la planche devient la référence du site

- Fichiers partagés `src/styles/tooltrim-system.css` (tokens `--tt-*`, composants `.tt-*`) et `src/styles/tooltrim-system.js` (comportement), importés par le site et inlinés dans la planche. Source de la planche dans `design-system/planche.html`, build `npm run planche` ; la planche reconstruite est identique à la version publiée (comparaison pixel, clair et sombre).
- Lot 1 appliqué au site : les tokens historiques (`--color-bg`, surfaces, encre, bordure, accent, statut, polices) deviennent des alias des `--tt-*`, mode sombre compris ; texte secondaire et métadonnées passent à l'encre (règle « jamais de petit gris ») ; lecture en Inter à taille optique, interface en Inter Tight ; les appels qui mènent (hero, fiche outil, comparatif, pages secondaires, pied de page) prennent la pilule de la planche et son étoile filante au survol.
- Lot 2 : rayons du système (cartes 16, tuiles 24), anneau de focus bleu unique, trait bleu sous l'onglet actif, puces actives en encre avec coche, interrupteurs à ressort, liens au trait qui se dessine, départ de Ma stack en encre avec étoile filante. Tokens de contrôle (`--tt-focus`, `--tt-tab-ink`, `--tt-switch-on`, `--tt-chip-on`) dans le système.
- Lot 3, premier passage : sourire poli à l'annulation d'un retrait et à la limite du compteur de personnes ; souffle du gain derrière le budget allégé de Ma stack.
- Lot 3, suite : verbes dans la recherche (« Dans ma stack », « Peut remplacer X »), ligne de coupe sous le budget allégé, coche qui rebondit à la copie du lien, gris de Ma stack à l'encre, champ du prénom au filet bleu.
- E2E ciblés : accessibilité, hero Ma stack et fluidité passent (fluidité instable 1/36 sur serveur de dev) ; `card-system` échoue déjà sur `main` (3 tests), noté dans la to-do.
- Les ciseaux du logo sont préparés dans le système mais pas appliqués (dernier chantier). Trim du duel Ma stack en attente d'arbitrage (`docs/TODO.md`).
- La gate des tokens scanne aussi le fichier partagé. Typecheck, gate et 1 044 tests passent.

## 2026-10-30 — CI : assertions navigateur et récupération déterministe

## 2026-10-30 — Accueil : supprimer le flash CSS et le changement de typo initial

- Cause reproduite en production : le CSS critique ne retient pas les sélecteurs descendants du hero actuel. Le titre s’affichait d’abord en Inter Tight à 56 px, puis en Uncut Sans à 63,36 px sur desktop à l’arrivée du CSS principal différé.
- Les accueils `/`, `/fr` et `/en` appliquent désormais le CSS principal avant le premier affichage. Aucun style ni composant visuel modifié ; le CSS compilé conserve exactement l’empreinte de production `index-Bbyfqpi-.css`. Les autres routes conservent leur chargement différé.
- Régression navigateur intégrée à la suite sur HTML généré : CSS ralenti, typo du titre et du chrome stable en FR/EN à 1 440 et 390 px. Le test échoue sur la production avant correction et les quatre cas passent sur le build corrigé.
- Validation : build de production complet PASS, TypeScript complet PASS, 1 044 tests applicatifs, 41 contrats SEO et 4 parcours navigateur PASS. Le build régénère aussi les fichiers LLM pour inclure DisplaySwitcher, déjà présent dans les données de main.
- Le remplacement du HTML de l’accueil par `createRoot` reste un sujet distinct ; aucun changement d’hydratation dans ce correctif.

- Périmètre limité aux tests : aucun changement de composant, de CSS ou de comportement produit. Les quatre parcours Ma Stack attendent le titre de doublon actuellement publié et vérifient les deux choix individuels ainsi que « Garder les deux ».
- Les deux assertions d’usage restées à hauteur exacte sont alignées sur le comportement sans scroll déjà publié : hauteur minimale, commandes alignées au bord inférieur et au bord droit de la carte, contrôles de chevauchement et de cibles conservés. Cela ne réintroduit pas une hauteur fixe dans le produit.
- Le test de récupération à froid retient explicitement la réponse Auth tant que l’état de vérification n’a pas été observé ; suppression du délai de 800 ms qui pouvait expirer pendant la navigation. Assertions de mot de passe, rechargement et absence de faux lien expiré conservées.
- Le premier run distant sur le main actualisé révèle aussi 176 fiches sans voisin pour un plafond de 175, après l’ajout de DisplaySwitcher. Correction de la classification existante de 1Password : `securite` devient le tag canonique `security`, déjà utilisé par Bitwarden/Dashlane/LastPass. Source fonctionnelle : https://1password.com/ . Aucun changement du plafond, aucune alternative ajoutée à DisplaySwitcher. Index régénéré avec le script du dépôt ; régression explicite sur l’affinité 1Password/Bitwarden. Les 1 044 tests applicatifs passent.
- Le run Linux suivant valide les anciens échecs mais révèle une course du test de contraste back-office : `evaluateAll` reçoit le panneau de chargement déjà détaché (trace : fond calculé vide, ratio 1). Le test attend maintenant le titre de la fiche chargée avant mesure. Le seuil 4,5 et toutes les vérifications clair/sombre restent inchangés ; dix exécutions locales (cinq par thème) passent.
- Validation locale : 29 parcours Ma Stack passent ; 118 autres parcours comptes passent, puis le test de récupération corrigé passe cinq fois consécutives. Résultat complet Linux vérifié séparément après push.

## 2026-10-29 · Accueil : direction « luxe », couleurs P3, netteté des images

- Hero : scène gris froid, lueur Display P3 (taches `oklch` animées en `transform` seulement, ~4 % du CPU contre ~80 % avant), grain, trois orbites de 42 glyphes de marque (Simple Icons CC0, intégrés dans `src/data/heroGlyphs.ts`) avec halos qui effacent la ligne sous chaque logo. Surtitre fin, titre Uncut Sans, boutons « pilule + lien ». Visiteur avec stack : « Reprendre ma stack » avec 3 logos et le compte ; connecté : salutation par prénom et titre selon l'heure.
- Sections : titres en Uncut Sans display, en-têtes titre/intro à gauche et « Tout voir » à droite, 96 à 140px entre sections. Stacks en tuiles gris froid (titre « Des stacks prêtes à l’emploi »). Besoins : 3 outils (référence, choix, découverte), logos alignés, survol sans boîte. Comparatifs : la question est le duel (logos dans la phrase, « ou » en italique) sur tuiles compactes. Guides et pied de page dans la même voix. Composant `Rail` retiré (inutilisé).
- Couleur : jumeaux `oklch` P3 pour les jetons saturés (accent, alerte, statuts) et les couleurs de domaines de Ma stack (`--color-area-*`, `AREA_COLORS` renvoie des `var()`). Règle écrite dans `docs/DESIGN_SYSTEM.md` (« Couleur et image »).
- Images : ChatGPT et Notion en SVG local, logos distants demandés à 2x jusqu'à 256px. Typecheck, 1 043 tests, gate des tokens passent.

## 2026-10-29 — CI : reprise après intégration du redesign Ma Stack

- Intégration de `50d85f0191` sans remplacer la nouvelle structure ni ses dimensions. Le correctif étroit est placé après les règles de jauge qui le surchargeaient ; pas de changement de hauteur.
- L’animation d’accueil ne prend plus le focus quand un contrôle est déjà actif : le retour clavier du dialogue comptes reste prioritaire. Les tests de fermeture, authentification tardive et clavier sont conservés.
- La gouttière de test reste interne à la question ; suppression de la modification artificielle de la gouttière du document. Typecheck complet et tokens passent ; les 119 parcours comptes Chromium passent localement, dont les 12 enveloppes FR/EN, OAuth, factures, synchronisation, back-office et découverte. CI distante contrôlée séparément après push.

## 2026-10-29 — CI : compatibilité ES2020 et runner Chromium

- Remplacement des appels `Object.hasOwn` du validateur catalogue par `Object.prototype.hasOwnProperty.call` : même contrôle des propriétés propres, compatible avec le contrôle ES2020 de la CI. Les protections contre les clés héritées restent actives.
- Les deux jobs utilisent Ubuntu 24.04, pris en charge par Playwright 1.58.2 ; `ubuntu-latest` avait basculé vers Ubuntu 26 et bloquait l’installation Chromium. Actions checkout/setup-node v5 et upload-artifact v6 pour leur runtime Node 24, sans modifier le runtime applicatif ni retirer de contrôle.
- La première exécution distante révèle aussi deux sélecteurs OAuth obsolètes (onglet utilisateurs et nouveau panneau de détail) et les cibles de jauge trop étroites sur certains rendus à 320px. Parcours OAuth actualisé sans retirer les assertions profil ; réduction du padding/gap de la jauge étroite, sans modifier la hauteur de carte. Régression avec gouttière interne native, police de secours et scène de 236px (sans changer la gouttière globale du document) ; assertions détaillées de chaque cible et palier. Les 14 parcours OAuth et enveloppes FR/EN passent localement, avec captures inspectées et gate design tokens vert.
- Vérification locale : contrôle ES2020, typecheck complet, 1 043 tests applicatifs, 371 tests API (24 ignorés), contrats runtime comptes et 41 contrats SEO passent. Résultat du workflow distant contrôlé après push.

## 2026-10-28 — Ma Stack : ouvrir la découverte avec les cartes du site

- La section « Pour aller plus loin » devient « À découvrir » : trois pistes renouvelables, issues des relations qualifiées du catalogue et diversifiées par famille, outil source et direction. Les alternatives et usages proches deviennent explorables ; suppression de la promesse non démontrée « aucun doublon ». Les outils déjà présents, modules rattachés et comparaisons à vérifier sont exclus.
- Réutilisation effective de `ToolCardEditorial` média, sans coque additionnelle : miniature 16:10, identité/catégorie et contexte en texte simple. Titre et lien de section Ma Stack, bouton secondaire du kit. Les options `contextRole`, `mediaActions` et `onOpen` enrichissent uniquement les cartes qui les fournissent ; aucun changement visuel par défaut des autres consommateurs. La première proposition de cartes bordées et CTA bleus a été retirée après le retour de Michael.
- Fiche et Explorer comme destinations, ajout secondaire sur la miniature via le comportement partagé. Protection pendant l’animation, état ajouté conservé, renouvellement avec retour au début et focus, contexte Explorer conservé et retrait des pistes dont la source disparaît. Rail mobile avec carte suivante visible ; cibles tactiles ≥44px.
- Vérification bornée : 1 043 tests applicatifs passent, types app et validation des tokens passent. Cinq parcours Chromium réels avec comptes synthétiques : FR/EN à 320/1440px (renouveler, ouvrir la fiche, ajouter, revenir depuis Explorer, recharger), et pointeur tactile réel. Assertions de rendu : pas de bordure/coque, fond transparent, ratio 16:10, cibles et absence de débordement. Captures mobile/desktop inspectées, y compris avec les images publiques autorisées ; fallback partagé conservé pour les sources bloquées. Relecture indépendante des relations, états, composant partagé et design system. Build production complet (routes, SEO, budgets) : PASS. Publication contrôlée séparément.

## 2026-10-27 — Usages Ma Stack : jauge et parcours interactif

- Refonte de la box comme une mini-app à hauteur extérieure constante : contexte de l’outil et de son prix, jauge, réaction et barre de commandes stable. La progression distingue position de l’outil et nombre de réponses ; le titre « Son rythme chez vous ? » est retiré.
- Cinq niveaux croissants sur une base commune, zones radio de même taille, sélection bleue avec repère et paliers pêche. Les pictos réagissent dans une zone dédiée au survol/sélection, accompagnés d’humour ; ils ne remplacent plus les niveaux. Libellés courts entiers à taille normale, navigation clavier et mouvement réduit conservés.
- Résumé réellement éditable : chaque outil expose sa réponse ou « À renseigner » et permet une correction directe. Pause/reprise, précédent, passer, terminer et historique gardent des emplacements et rôles cohérents. Les réponses restent locales immédiatement sans avance automatique ni fausse confirmation cloud.
- Régressions corrigées : compteur 5/5 ambigu pendant la revue, prix isolé à l’autre bout de la carte, légende de survol héritée d’un outil supprimé, commentaire rogné avec un nom long. Recette actualisée dans `MA_STACK_USAGE_ACCEPTANCE.md` et captures réelles inspectées sur mobile/desktop.
- Intégration de `origin/main` ea96a20318 : optimisations catalogue/décisions et localisation du back-office conservées. 1 031 tests applicatifs, types app et validation des tokens passent ; 27 parcours Chromium FR/EN passent, incluant hauteur/footer constants, jauge croissante, textes non coupés, cibles accessibles, correction directe, comptes, reprise après erreur et historique. Relecture indépendante du composant. Build production complet (routes, SEO, budgets) : PASS. Publication contrôlée séparément.

## 2026-10-27 — Localisation des API du back-office

Inspection des fournisseurs : fonctions du déploiement précédent dans `iad1` (Washington), base ToolTrim `rtfyfuwfdpnsogovkwai` dans `eu-central-1` (Francfort). Les endpoints comptes et catalogue effectuent plusieurs appels séquentiels à Auth/Postgres. Configuration ciblée des deux seules API du back-office dans `fra1`, conformément à la configuration par fonction Vercel ; les autres endpoints conservent leur région. Aucune migration, aucun changement d’authentification ou des données. Le gain de latence réseau attendu n’est pas présenté comme une mesure après publication.

## 2026-10-26 — Factures Ma Stack : devise native et budget cohérents

- Retour testeur Cursor/GitHub/Vercel : suppression de l’euro codé en dur. Saisie rapide avec devise de facture visible et indépendante de la devise d’affichage ; montant natif conservé, équivalent mensuel converti et taux de référence daté expliqués. Les centimes déclarés restent visibles dans le budget et ses montants associés.
- Accès détaillé nommé « Devise, utilisateurs ou facture annuelle », ouverture directe du formulaire. Parseur commun pour les deux éditeurs : décimales et groupements locaux valides, refus des valeurs invalides/exposants/hexadécimaux sans effacer le prix enregistré ; zéro explicite, annuel, sièges et total de facture traités distinctement.
- Corrections connexes couvertes par régressions : marge d’illustration obsolète qui écrasait le titre mobile, zéro empêchant de réactiver le payant, focus après annulation/enregistrement et brouillon conservé à la frontière de scope. CTA tactiles et bleu Ma Stack ; aucun changement de schéma, de prix catalogue ou de taux.
- Recette bornée dans `MA_STACK_INVOICE_ACCEPTANCE.md` : comptes et serveur synthétiques, 4 parcours facture FR/EN à 320/1440 px, zéro, scope et centimes ; régressions usages/décisions conservées. Revue indépendante du calcul, de la persistance et de l’ergonomie ; captures réelles contrôlées. 1 025 tests applicatifs, types app et design tokens passent ; 34 parcours Chromium passent (7 factures + 27 régressions usages/décisions). Le parcours existant inscription/confirmation/sauvegarde/rechargement passe aussi. Build production complet, routes, SEO et budgets : PASS. État du push et du déploiement contrôlé séparément.

## 2026-10-26 — Fluidité des décisions Ma Stack

Le choix d’un outil attendait 720 ms avant toute décision, puis relançait une entrée de 480 ms retardée de 120–190 ms ; « Garder les deux » partait immédiatement et pouvait être déclenché pendant l’attente d’un autre choix. Les trois réponses utilisent désormais le même acquittement de 180 ms, protégé contre un second clic. L’entrée des trois boutons est simultanée en 160 ms, sans mouvement de sortie de l’autre outil. La disposition et les couleurs restent identiques. Le mode mouvement réduit garde une décision immédiate.

Régressions reproduites puis corrigées : délai maximal et double réponse concurrente. Recette Chromium : douze parcours couvrent les trois réponses à 390 et 1440 px, en mouvement normal et réduit, avec enregistrement d’une unique décision et passage à la paire suivante en 200 ms de temps contrôlé. Ce temps de test ne mesure ni le réseau ni la vitesse de rendu de tous les appareils. Captures synthétiques sous `/tmp/tooltrim-pair-fluidity-{390,1440}.png`.

Validation finale après intégration de `main` 9b487fc : 1 027 tests applicatifs, 371 tests API (24 tests Redis ignorés sans serveur dédié), 12 parcours Chromium, types app/node/API, design tokens et build production complet passent. Relecture indépendante sans défaut bloquant.

## 2026-10-26 — Diagnostic et correction des relectures du catalogue back-office

Chaque recherche, page et ouverture de fiche relisait le JSON complet (16 631 802 octets) depuis GitHub après des appels réseau séquentiels. Mesure ponctuelle depuis le poste : réponse HTML 0,14 s ; téléchargement raw public 4,29 s (mesures distinctes, pas un profilage de la session privée de production).

Le serveur conserve désormais une seule source immuable par SHA dans chaque instance chaude et mutualise les téléchargements simultanés. Le HEAD de main et les droits administrateur restent vérifiés à chaque requête ; changement de commit ou échec GitHub jamais masqué par un TTL. Métadonnées du commit et contenu sont téléchargés en parallèle. Aucun cache public des comptes ou brouillons. Un démarrage à froid conserve le coût de la première lecture ; cette correction ne mesure ni ne résout tous les délais Supabase. Tests : réutilisation, concurrence, changement de HEAD, refus distant et nouvelle tentative après erreur.

## 2026-10-26 — Édition des fiches JSON et publication groupée

Nouvel onglet Fiches dans le back-office actif : recherche et filtre des brouillons, formulaires FR/EN pour contenu, verdict, tarifs sourcés, liens/médias et SEO, aperçu de contenu et sauvegarde privée. Le bouton principal « Publier toutes les modifications » ouvre le lot global à relire puis envoie les fiches sauvegardées ensemble dans un seul commit sur main. Les champs techniques et les propriétés historiques non prises en charge sont conservés et affichés en lecture seule.

API réservée aux sessions actives et emails administrateurs confirmés. Les brouillons utilisent un hash Redis dédié avec versions monotones et compare-and-set ; publication sur le HEAD GitHub courant, conflits par fiche, mise à jour sans force push, réconciliation des délais réseau ambigus et nettoyage conditionnel préservant les nouvelles sauvegardes. Les identifiants restent immuables ; montants, devises, sources et dates sont validés sans génération de faits ni conversion automatique. Aucune fiche réelle modifiée pour la recette.

Relecture indépendante : saisie bloquée pendant les requêtes, sortie protégée via liens, déconnexion, navigation locale et historique du navigateur ; propriétés imbriquées autorisées dérivées du schéma partagé. Tests de régression rouges puis verts. Vérification : 945 tests applicatifs ; 390 tests API, dont Lua exécuté sur un Redis local isolé ; 16 parcours Chromium FR/EN 390/1440 px, puis 6 parcours éditeur renouvelés après la protection de déconnexion. Types app/node/API et design tokens passent. Build production complet et budgets : PASS ; contrôle renouvelé sur l’état final avant publication. Les anciennes fiches aux rubriques nulles ou au résumé de prix textuel offrent une initialisation structurée explicite ; les alertes de facturation peuvent être ajoutées à une liste vide.

Intégration de `origin/main` e279666d17 par rebase : changelog conservé des deux côtés et CSS ajouté sans modifier les scènes Ma Stack. Après intégration, 966 tests applicatifs, types complets, design tokens, compilation SSR et 16 parcours navigateur renouvelés passent.

Activation de production : Redis et comptes déjà configurés ; `BACKOFFICE_GITHUB_TOKEN` reste à ajouter côté serveur avec accès Contents lecture/écriture au seul dépôt concerné. Aucun jeton CLI personnel copié. Le commit catalogue déclenche le build existant ; « commit envoyé » est distingué de « déployé ». Voir `docs/BACKOFFICE_CATALOG_EDITOR.md`.

## 2026-10-26 — Ma stack : recette des usages et annulation des choix

- Révision d’une paire : trois réponses seulement, annulation séparée avec cible tactile de 44 px, choix conservé avant confirmation et retour du focus à l’historique. La destination s’ouvre sur mobile. L’historique n’est plus répété sous la carte de décision ; l’avis de devise inconnue reste accessible avec un seul outil.
- Usages : aperçu lié à l’identité de l’outil, focus récupéré après retrait ou passage au gratuit, noms accessibles contenant les libellés visibles FR/EN. Texte agrandi et noms longs se déploient dans la scène interne sans changer l’enveloppe initiale (285 px téléphone, 295 px tablette, rangée desktop 230–290 px).
- Palette bleu/pêche, choix ronds et humour conservés. Sauvegarde immédiate distincte des actions de navigation ; aucune annulation fictive d’une réponse déjà enregistrée.
- Recette documentée dans `MA_STACK_USAGE_ACCEPTANCE.md` : 950 tests applicatifs, types app et design tokens passent ; 27 parcours Chromium, puis les 8 parcours concernés rejoués après la dernière correction, passent. Régressions reproduites avant correction, revue source indépendante et captures réelles mobile/desktop. Les comptes sont synthétiques ; aucun parcours privé en production ni lecteur d’écran natif n’est certifié.
- Build production complet, routes générées, SEO et budgets de sortie : PASS. Push et état du déploiement vérifiés séparément.

## 2026-10-25 — Back-office aligné sur le système graphique actif

Retour utilisateur sur la capture : l’habillage précédent ajoutait une seconde coque de dashboard au shell du site. Suppression du logo et de la sidebar internes, navigation locale en segments, actions du kit Ma Stack, indicateurs regroupés dans une surface fonctionnelle sans bordures décoratives, listes ouvertes et classement des outils à la place de l’encart « Beyond registration ». Typographies, espacements, surfaces et boutons suivent les tokens et composants actifs. Aucune modification des API ou droits d’accès.

La recette vérifie une seule sidebar, le shell complet et les parcours FR/EN à 390/1440 px. La revue indépendante confirme l’intégration graphique ; son défaut de réouverture du compte sélectionné est reproduit puis corrigé avec régression (fiche conservée, focus et défilement restaurés). Les données affichées dans les captures sont synthétiques. Validation locale : 922 tests applicatifs, 10 parcours Chromium, types app et design tokens passent. Build production complet et budgets : PASS. Compilation SSR finale renouvelée après la correction de réouverture du compte.

## 2026-10-25 — Intégration du back-office dans main

Fusion du back-office avec `origin/main` c6692fe291 à la demande de l’utilisateur. Résolution additive des conflits CSS et changelog, sans retirer les nouveautés catalogue, Ma stack et déconnexion. Vérifications sur la fusion : 921 tests app, 304 API, 10 parcours navigateur, types app/API, design tokens et compilation SSR passent. L’ancien dist local, antérieur à Uniqode, est écarté des tests source ; aucun artefact généré versionné. Publication GitHub demandée, état du déploiement distinct.

## 2026-10-25 — Back-office : pilotage et fiches utilisateurs

- Navigation permanente, vue d’ensemble avec totaux globaux et inscriptions récentes, liste utilisateurs avec recherche/pagination conservées, classement des outils utilisés et envisagés.
- Fiches lisibles par rubriques : sélection, tableaux, budget déclaré, usage 1–5, décisions et données du snapshot ; métier, TJM, inscription, connexion Auth, langue et confirmation visibles sans ouvrir le JSON. L’identité reste consultable avant toute première sauvegarde.
- API existante enrichie en lecture seule, après vérification admin/session : résumés limités aux comptes paginés et identité chargée uniquement en détail. Pas de migration, aucune écriture dans les comptes. Les montants gardent devises, périodes, sièges et provenance déclarative ; aucune facture ou statistique d’usage n’est inventée.
- Sur mobile, ouverture de fiche avec déplacement du focus et défilement vers le détail ; fermeture avec retour à la ligne du compte. Les erreurs d’accès et de source restent distinctes d’un résultat vide.
- Périmètre explicite : comptes confirmés actifs. GA4, regroupement leads/soumissions et administration éditoriale restent à intégrer ; leurs états sont indiqués dans « Données disponibles ». La navigation historique et la déconnexion privée sont conservées.
- Validation : 915 tests applicatifs, 304 tests API (18 tests externes ignorés), TypeScript app/API, design tokens, 10 parcours Chromium FR/EN à 390/1440 px, refus d’accès et nettoyage de déconnexion. Revue indépendante sans défaut important ; son point sur l’identité sans snapshot est corrigé par régression. Build production complet : PASS, 844,7 Mio ; compilation SSR renouvelée après les dernières corrections UX/CSS.
- Livraison dans le worktree `backoffice-pilotage` sur la base origin/main `23c103c42a`. Aucun push ni déploiement effectué. Recette navigateur isolée avec des comptes synthétiques, pas une validation authentifiée sur le domaine public.

## 2026-10-25 : Ma stack entièrement gratuite

- État compact à deux cartes alignées quand aucun abonnement payant ni question ne reste : retrait des zones vides réservées à la répartition et aux décisions. Les cartes d’une même rangée prennent la hauteur de la plus grande, sans hauteur fixe ni contenu coupé ; les boutons de bilan restent en pied de carte.
- Bilan adapté aux formules gratuites, sans répétition du message d’absence de forfait payant ; accès aux choix et à l’inventaire conservé.
- Vérifications : huit parcours FR/EN validés (gratuit, budget encore inconnu, bilan payant, révision), égalité des hauteurs à 1440 et 820 px et absence de débordement à 390 px ; 22 tests unitaires ciblés, TypeScript et design tokens validés ; capture du rendu contrôlée.
## 2026-10-25 : Usages — scène compacte et choix explicites

- Retour à l’enveloppe initiale : 285 px sur téléphone, 295 px sur tablette et rangée desktop de 230 à 290 px. Question, réponse, correction, résumé et historique gardent la même hauteur.
- Cinq choix tactiles ronds, disques blancs/pêche et icônes de la lune à la fusée, question directe, réponse enregistrée sur place puis Suivant/Terminer explicite ; possibilité de passer, faire une pause et reprendre sans inventer de réponse.
- Humour FR/EN dans les retours et léger mouvement des icônes, désactivé en mouvement réduit ; clavier radio et focus sans saut de page.
- Historique dans une scène à défilement interne. Logos de paire contenus aussi lorsque le visuel utilise une initiale.
- Vérifications : 929 tests unitaires, typecheck, tokens et 22 parcours navigateur authentifiés, dont invariance mesurée dans six formats FR/EN et noms/historiques longs. Revue visuelle indépendante validée ; défaut de mouvement réduit reproduit puis corrigé avec contrôle navigateur. Build production complet et budgets : PASS.

## 2026-10-25 : Révision du bento — hauteur et reconnexion

- Les rangées du bento suivent la hauteur des réponses et de l’historique, sans recouvrir les contrôles de l’inventaire.
- Le helper de connexion couvre aussi l’accueil après la déconnexion. La recette volumineuse conserve ses contrôles de comptage et de débordement, avec une attente ciblée adaptée au chargement à froid.
- Vérifications ciblées : dix parcours navigateur validés, dont révision d’une paire, reconnexion A/B, affichage desktop et 60 outils sur mobile.

## 2026-10-25 : Déconnexion accompagnée

- Animation du logo ToolTrim et message léger pendant la déconnexion réelle, sans temporisation artificielle ; animations désactivées si les mouvements réduits sont demandés.
- Succès : retour à l’accueil dans la langue courante et confirmation discrète. Échec : confirmation et possibilité de réessayer ; avertissement des changements non enregistrés conservé.
- Vérifications : attente, succès, échec et absence de redirection anticipée en tests unitaires ; parcours FR mobile et EN desktop avec réseau ralenti, retour depuis les paramètres.

## 2026-10-25 : Ma stack — réponses révisables et logos contenus

- Remplacement des verdicts de puissance non étayés par un suivi explicite des usages déclarés ; état final clair et accès aux choix précédents.
- Revoir une paire conserve la réponse enregistrée tant qu’une nouvelle réponse n’est pas confirmée ; annulation sans perte et focus restauré.
- Logos des choix limités à la colonne réservée, y compris au survol ; contrôle navigateur desktop et mobile.
- Vérifications ciblées : huit parcours navigateur validés, tests applicatifs 906 et Ma stack 237 validés avant intégration du dernier main. Publication directe sur main demandée par l’utilisateur.

## 2026-10-25 — Changer de langue sans recharger Ma stack

Les sélecteurs de langue de la barre latérale et du menu mobile utilisent désormais les liens du routeur interne. Le lien natif rechargeait tout le document, relançait Auth et la lecture de la stack et provoquait le flash signalé sur Ma stack. La destination traduite et les attributs accessibles sont conservés. Régression reproduite avant correction ; deux parcours navigateur (390/1440) prouvent la conservation du document, du compte et des outils, sans nouvel appel profil/stack. Les 903 tests applicatifs, les types et le contrôle des design tokens passent. Validation distante avant publication.

## 2026-10-24 — Connexion : arriver dans Ma stack pendant le chargement

Le retour OAuth général ouvre Ma stack dès que l'identité est connue, sans attendre la lecture complète des données ; la connexion par mot de passe suit la même logique pour cette destination. Le module de la page est préchargé dès l'ouverture du formulaire. Le profil et la stack partaient déjà en parallèle : aucun nouvel abonnement Auth, cache privé ou appel API n'est ajouté.

Un aperçu partagé présente le titre Ma stack, le picto officiel animé doucement et « On retrouve vos outils… », puis une indication si l'attente dépasse huit secondes. Pas de progression inventée ni de minimum d'attente ; les emplacements décoratifs sont cachés aux lecteurs d'écran et l'animation respecte la réduction de mouvement. Les outils déjà en cache restent dans leur périmètre de compte. Une première lecture ne peut afficher un faux onboarding ou un budget à zéro ; l'onboarding ne se démonte pas pendant ses sauvegardes normales. Les erreurs, brouillons et conflits gardent leurs actions existantes ; les retours contextuels vers une fiche restent conservés.

Validation locale : 903 tests applicatifs, 237 tests Ma stack, 70 parcours comptes, types et design tokens passent. Build activé sous plafonds inchangés : 845,8 Mio au total, 731,5 Mio HTML. Revue indépendante sans défaut confirmé ; le module lent conserve effectivement l'aperçu grâce à la transition Router. CI complète verte (run 40113617267), puis publication le 25 octobre 2026 du code `340036463d` via le déploiement préparé `dpl_Af5WwMbwZHo3dMwxqFwU5fcmrrLX`. Accueils, Ma stack FR/EN, callbacks et refus des API anonymes revérifiés sur le domaine public.

## 2026-10-24 — Comptes publiés sur ToolTrim

Code `dfd61b9db1`, CI complète verte (run 40106909635), intégration main sans push forcé et promotion du build Production testé `dpl_9s7cQjkj5wv2sVCbQWR4VSa4XRyv`. Accueil sans recherche en double, récupération sans faux lien invalide au rechargement. Sondes privées réelles réussies avant et après promotion ; réception des e-mails, récupération réelle, retour connecté sur Ma stack et refus de rejeu vérifiés. Deux comptes jetables révoqués et supprimés, configuration et procédure détaillées dans STACK_ACCOUNT_OPERATIONS.md. Compte rendu seul : aucun code supplémentaire, aucune migration ni modification des comptes existants.

## 2026-10-24 — Une seule recherche dans le header

Retrait du champ historique qui doublonnait la recherche du groupe d'actions sur l'accueil. Le même contrôle reste à droite sur toutes les pages et sur mobile, avec Ma stack à sa droite. Régression reproduite en FR/EN sur ordinateur, puis quatre parcours mobile/ordinateur vérifient un seul déclencheur visible et l'ouverture du dialogue partagé. La préférence de navigation reste conservée. Rendu navigateur inspecté ; 901 tests applicatifs et cinq parcours de shell passent.

## 2026-10-24 — Récupération sans faux lien expiré au rechargement

Le SDK peut émettre SIGNED_IN pendant sa restauration locale avant INITIAL_SESSION. La preuve de récupération existante est désormais restaurée sur ces deux notifications, uniquement pour le même propriétaire, la même session et avant expiration. Aucun lien ni paramètre URL ne donne de droit supplémentaire. Régression unitaire reproduite avant correction ; 901 tests applicatifs passent. Les scénarios navigateur de récupération à froid/rechargement et refus des liens expirés passent trois répétitions chacun. Le run CI précédent avait son contrôle général vert, mais ce parcours compte en échec ; nouvelle CI requise avant publication.

## 2026-10-24 — Hydratation avec comptes activés

Le mode activé reproduisait React 421 lorsque le module d'une fiche arrivait lentement : l'initialisation Auth publiait son état au-dessus d'une frontière Suspense pas encore hydratée. Un marqueur sans rendu, placé dans cette frontière, autorise maintenant le démarrage unique du coordinateur après son premier commit. Le coordinateur reste au-dessus des routes : navigation, déconnexion et changement de propriétaire ne différèrent aucun état privé. Régressions sur attente de route, StrictMode, démarrage unique, changement de compte et nettoyage ; revue indépendante sans défaut confirmé. Le même test navigateur en échec passe trois répétitions avec les comptes activés, et le build conserve ses plafonds inchangés. La CI vérifie ce scénario dans le mode activé ; les suites complètes restent requises avant promotion.

## 2026-10-24 — Contrats des deux modes de comptes

Le SDK Supabase est acquis à la première utilisation : désactiver les comptes n'initialise plus GoTrue et ne renouvelle plus une ancienne session sur le catalogue public. Les consommateurs existants gardent les méthodes du SDK liées à leur instance et le renouvellement normal lorsqu'ils utilisent effectivement Auth. Régressions d'initialisation, mode désactivé et StrictMode vérifiées ; parcours catalogue local FR/EN conservant l'interdiction de toute requête Supabase. Le squelette décoratif du compte réserve le même espace sans annonce vocale de statut, ce qui réduit la répétition du HTML. Build avec comptes activés : 851,8 Mio au total et 737,6 Mio HTML, sous les plafonds inchangés. La CI construit désormais les deux modes. Tests applicatifs 898/898, Ma stack 237/237, types et design tokens passent ; contrôles distants du correctif en cours avant promotion.

## 2026-10-24 — Intégration comptes et main avant publication

Intégration des deux historiques, sans remplacer le catalogue, les métadonnées SEO, CookieConsent v3 ni la navigation récents de main. L'onboarding et le bento des comptes restent présents. Les ajouts animés et leurs actions Annuler vérifient le propriétaire et la génération de session avant toute mutation ; le refus d'ajout ne déclenche aucun succès. Le bootstrap des URL d'authentification reste bloquant et ne charge plus DataFast. L'accès Ma stack indique la page courante. Les parcours de test suivent les commandes réelles du header et de l'Explorer, avec consentement initial explicite et assertions privées conservées. État de validation local : build complet, 896 tests applicatifs, 237 tests Ma stack, 298 contrats API et SQL/rollback passent ; suites navigateur complètes et publication définitive encore en cours. Incident de promotion/retour à la version précédente consigné dans STACK_ACCOUNT_OPERATIONS.md.

## 2026-10-24 — Informations de confidentialité des comptes

La page de confidentialité FR/EN décrit les identités de connexion, le contenu des stacks sauvegardées, les champs métier/tarif facultatifs et les e-mails de compte via Resend. Elle précise les seules informations de base demandées à Google/GitHub. Aucun changement de collecte, de droit ou de durée de conservation. TypeScript app et design tokens validés avant commit ; recette de production encore en cours.

## 2026-10-24 — Footer : version épurée, fond blanc, logo

Le footer passe sur une grille de 12 colonnes : le logo, la promesse et les deux actions sur les colonnes 1 à 4, les quatre colonnes de liens sur les colonnes 5 à 12. Fond blanc, filets entre les zones, typo du site (Inter Tight 600 pour les titres, 400 pour les liens en 15 px et les mentions en 13 px). Les badges passent avant la ligne légale. La carte « Ma stack » du footer est retirée (elle n'apportait rien), avec l'instantané `stackSnapshot` qui ne servait qu'à elle.

## 2026-10-23 — Suite de revue avant production : sauvegarde et CI comptes

L’autosauvegarde saine (debounce et requête en cours) reste discrète, sans boîte de panne ni invitation à réessayer. Les erreurs réelles, conflits et sessions expirées gardent leurs actions. Tests de régression sur les états sains et l’échec réel ; recette navigateur avec PUT suspendu. CI : job isolé pour SQL/rollback et parcours comptes ; routes générées comptes vérifiées dans le job principal après build. Le test réseau attend la réponse PUT et la révision serveur avant l’affichage confirmé, sans retry automatique ajouté. Port de fixture paramétrable pour éviter les collisions locales. Documentation fournisseur/migrations/onboarding actualisée. Aucune promotion en production ni modification distante de configuration. Validation finale : 802 tests applicatifs, 66 parcours comptes, 11 routes générées ; tests SQL/rollback, TypeScript, design tokens et build complet réussis. Les parcours navigateur sont exécutés après les générateurs du build pour éviter leur rechargement à chaud.

## 2026-10-23 — Ma stack : présence personnelle et suite de l'onboarding

L'en-tête de l'espace salue par le prénom selon l'heure, avec une phrase qui suit l'état de la stack (juste après l'onboarding, décisions en attente, tout à jour) et les pastilles métier et tarif journalier avec la valeur de l'heure. Juste après l'onboarding (30 minutes), la box décision devient « Étape suivante » et accompagne la première formule. Avec un tarif, chaque offre affiche son équivalent en temps de travail (journée de 7 heures). Les noms d'offres séparent leur qualificatif (« Professional », puis « Dev seat »), la tuile gratuite ne se répète plus et le pied de box empile le libellé au-dessus du montant. Le toast d'arrivée devient une carte avec les logos de la personne. Tests unitaires : 798.

## 2026-10-23 — Ma stack : landing non connectée et onboarding personnalisé

Non connecté, `/ma-stack` devient une landing dont le hero est le produit : la personne touche ses outils, une lecture en direct (nombre d'outils, coût connu, doublons issus du catalogue) nomme un outil de chaque paire et garde l'autre pour le compte. Puis viennent trois frictions illustrées par des fragments du produit, les étapes, les questions et un final qui reprend ses logos. Les choix restent un brouillon local (7 jours) transmis au compte. Connecté avec une stack vide : onboarding en quatre écrans (bonjour en plusieurs langues puis le prénom, demandé s'il manque ; métier ; tarif journalier ; trois premiers outils parmi ceux qui reviennent le plus dans les stacks éditoriales du métier ; écran « C'est prêt » avec la lecture et la valeur de l'heure sur 7 heures). Rien n'est épinglé avant « Ouvrir mon espace ». Le prénom va dans le profil, le métier (`trade`) et le tarif (`dailyRate`) dans `PersonalStackV4` : migration `20261023100000_personal_stack_onboarding`, champs facultatifs, retour arrière qui conserve les données. Correctif : la zone `aria-live` de la lecture laissait la page accessible derrière la fenêtre de connexion (Radix garde visibles les régions live). Tests : unitaires 770, API 294, SQL éphémère avec retour arrière, e2e comptes.

## 2026-10-23 — Hero personnel et premier pas budgétaire

Accueil, titre, nombre d’outils et phrase de contexte réunis dans un hero. L’état budget non renseigné devient une invitation courte : « On fait les comptes ? Promis, pas de tableur. » Le lien ouvre la prochaine formule, y compris sur mobile. Suppression de l’avertissement technique redondant lorsqu’aucun montant n’est encore connu.

## 2026-10-23 — Parcours analytics sur le stockage personnel actuel

La recette analytics lisait encore tooltrim-ma-stack-mvp-v3 après migration. Préparation et lecture utilisent désormais l’enveloppe personnelle v4 ; assertion wishlist conservée et vérification de persistance après rechargement ajoutée. Les données collectées et le consentement restent inchangés. Validation : les 19 tests de l’étape CI analytics/consentement/CSP passent.

## 2026-10-23 — Sauvegarde intégrée au titre de la stack

Suppression de la ligne orpheline Stack saved avant le titre. Le statut sain devient un pictogramme discret adjacent au titre, avec libellé accessible et infobulle native, sans encart. Les erreurs, conflits et demandes de reconnexion restent dans leur surface actionnable.

## 2026-10-23 — Espace personnel adapté au premier outil

La connexion générale du header aboutit à Ma stack ; les intentions contextuelles conservent leur destination. Avec un seul outil renseigné, budget compact et prochaine étape explicite remplacent les cartes de répartition et d’optimisation prématurées. Le bouton Ajouter un autre outil ouvre la recherche existante.

## 2026-10-23 — Navigation compacte par défaut

La barre latérale démarre compacte en l’absence de préférence explicite. Le choix déployé/réduit reste mémorisé sur ordinateur ; la classe de largeur suit désormais l’état réellement affiché aux largeurs intermédiaires.

## 2026-10-23 — Accueil personnel Ma stack

Salutation avec le nom choisi du compte courant, repli naturel sans e-mail ni nom inféré, message adapté au premier outil ou aux choix restants. Un signe de bienvenue discret demandé par Michael. Aucun nouveau champ collecté ni persona déduit.

## 2026-10-23 — Alignement des parcours CI Ma stack

Le journal GitHub du run 39985062879 révèle cinq échecs dans My stack discovery journeys : quatre assertions attendent l’ancien libellé du budget et une attend l’ancien titre de l’état vide. Les assertions utilisent désormais les libellés actuels ; le parcours ajout, retrait, annulation, persistance et les contrôles mobile restent inchangés.

## 2026-10-23 — Cinq régressions prioritaires du bento

Prix personnel nul conservé sans retour au catalogue ; baisse budgétaire comptée une seule fois par outil retiré ; réponses de formule atomiques avec annulation exacte et protection du compte ; temporisations annulées à la sortie et contrôlées avant mutation ; Plus tard libère une question ciblée depuis le budget. La réponse gratuite groupée efface aussi les anciens choix payants. Le libellé des économies désigne une baisse du budget estimé, pas une résiliation effective.

Reproduction rouge puis verte des régressions de données et interactions ; relecture indépendante des transitions. Aucun changement catalogue ni migration SQL.

## 2026-10-23 — Premier outil sans formule choisie

Aucun montant nul suggéré avant confirmation de la première formule : budget à renseigner, répartition et optimisation masquées, grille réduite aux cartes utiles. Validation : 14 tests unitaires, typage complet et deux scénarios navigateur (première formule, quatre outils dont deux gratuits).

## 2026-10-23 — Outils gratuits visibles dans le budget

Le budget distingue les lignes payantes des outils gratuits, nommés avec leur logo et sans coût ajouté. Les formules non renseignées restent exclues explicitement, jamais assimilées à du gratuit. Le compteur des autres coûts ne compte que les lignes payantes restantes.

## 2026-10-23 — Contrôle des tokens après fusion Ma stack

Centralisation des quatre couleurs SVG de StackKit dans la palette CSS et réutilisation pour les mêmes accents du dashboard. Baseline et règle CI inchangées.

## 2026-10-23 — Cohérence des données affichées dans Ma stack

Budget partiel qualifié dans le bilan et l’inventaire, nombre d’outils renseignés plutôt qu’un pourcentage de fiabilité, répartition disponible sans seuil arbitraire de trois domaines et limitée aux montants connus. Sauvegarde saine condensée ; erreurs et conflits préservés. Aucune donnée catalogue ni règle de calcul modifiée.

## 2026-10-23 — Ma stack : l'usage des outils suit le compte

Les réponses d'usage de la box Optimisation (5 niveaux, de « Sieste » à « Plein gaz ») rejoignent la stack personnelle (`usage` dans `PersonalStackV4`) au lieu du seul navigateur : elles suivent le compte et la fusion du brouillon anonyme (la réponse du compte l'emporte). Champ facultatif : les stacks enregistrées avant restent valides. Migration Supabase `20261023090000_personal_stack_usage` (validation des niveaux entiers 1 à 5 à l'écriture, retour arrière qui conserve les données), reprise une fois de l'ancienne clé locale. Tests : unitaires 762, API 287, SQL éphémère avec retour arrière, e2e de l'aller-retour.

## 2026-10-23 — Compatibilité API ES2020

Remplacement de String.replaceAll par une expression régulière globale et de Object.hasOwn par Object.prototype.hasOwnProperty.call dans les modules partagés du compte et de la stack. La cible de compatibilité CI reste inchangée.

## 2026-10-23 — Correction du contrôle design tokens

Couleurs des pictogrammes Google et langues centralisées dans des tokens dédiés. Réutilisation des tokens de palette et de rayons dans le CSS, sans relever la baseline. Contrôle design tokens : 123 couleurs CSS, 74 rayons CSS, 12 couleurs TSX ; aucune régression par rapport aux plafonds existants.

## 2026-10-23 — Ma stack : composition éditoriale de l’état vide

Reprise du premier écran connecté : promesse ToolTrim, explication des trois bénéfices avec pictogrammes et schémas illustratifs, puis recherche et ajouts directs. Typographie alignée sur les tokens du design system. Aucun chiffre de budget ni outil fictif attribué au compte. Validation TypeScript et cinq parcours navigateur FR/EN, mobile/desktop et retour de connexion.

## 2026-10-23 — Retour OAuth et premier outil

- Retour OAuth : titre technique retiré visuellement, attente compacte accessible, animation respectant reduced-motion, footer marketing absent uniquement sur le callback. Redirection sécurisée et choix de brouillon/conflit conservés ; sortie explicite si le chargement se prolonge.
- Stack vide connectée : titre compact, recherche dans le même bloc, raccourcis de vrais outils du catalogue et annonce de sauvegarde future, sans prétendre qu’une stack vide a déjà été enregistrée. Focus transmis à l’inventaire après le premier ajout.
- Aucun changement de périmètre Auth, d’API, de catalogue ou de permissions.
- Vérification : 55 parcours navigateur de comptes, 26 tests unitaires ciblés et TypeScript complet passent. Revue indépendante sans problème bloquant. Régression du faux statut vide reproduite avant correction.

## 2026-10-23 — Recette administrateur réelle en préproduction

- Après accord explicite du propriétaire, son compte est ajouté à l’allowlist serveur de la seule branche Preview ; administrateurs existants conservés.
- Build Vercel READY sur 9fd2bf8830. Tableau réel, compteurs comparés à la base, recherche et détail du propriétaire vérifiés dans Chrome ; accès anonyme refusé (401).
- Transition OAuth notée dans TODO : retour automatique fonctionnel, présentation de la page technique à reprendre. Aucun changement de production web.

## 2026-10-23 — E-mails : logo réel et design system actuel

- Logo officiel rasterisé en PNG haute résolution pour les clients mail, hébergement public vérifié ; aucun suivi ajouté.
- Palette actuelle, hiérarchie, espacements et CTA arrondi appliqués aux deux e-mails.
- Modèles enregistrés puis rouverts dans Supabase depuis le profil Chrome propriétaire ; sauvegarde préalable hors Git. Aperçus confirmation/récupération vérifiés.
- Quatre rendus locaux mobile/ordinateur passent ; réception des nouvelles versions pas encore recettée. SMTP intégré inchangé.

## 2026-10-23 — E-mails de compte : sources ToolTrim

- Modèles confirmation et récupération : identité ToolTrim, un CTA, textes FR/EN, aucune ressource distante ni suivi.
- Conservation du lien Supabase `{{ .ConfirmationURL }}` ; procédure d’installation, recette et retour arrière documentée.
- Sources locales uniquement : aucune configuration hébergée ou SMTP modifiée. Installation distante en attente d’accès Dashboard au projet.

## 2026-10-23 : comptes, accès et accueil de Ma stack

- Header stabilisé : recherche généreuse avec raccourci, Se connecter explicite, puis Ma stack en bouton plein à droite avec compteur, selon la logique d’un panier. Avatar pour le compte connecté, menus sans doublon.
- Nouvelle règle validée : un compte est requis avant le premier ajout lorsque la fonctionnalité de compte est activée. Le hook partagé bloque les ajouts depuis Ma stack, les fiches/cartes et l’explorateur ; une demande centrale ouvre l’inscription ou la reconnexion. Aucun faux message de réussite ni nouvel événement d’ajout avant authentification. Les flags de déploiement restent inchangés.
- Accueil déconnecté de Ma stack : promesse « Les bons outils. Juste l’essentiel. », bénéfices concrets, pictogrammes et illustration abstraite sans répétition, prix ni outil recommandé inventés. Créer ma stack et accès au compte existant ; recherche d’ajout disponible après connexion.
- Paramètres privés : attente de l’initialisation Auth, retour à l’accueil après déconnexion, visite anonyme ou session expirée ; suppression de l’ancienne page intermédiaire d’export/connexion. Aucun profil privé affiché sans session.
- Confirmation de déconnexion structurée, distinction abandon/suppression et focus conservés. Le contexte de lecture du compte est séparé du client Auth pour éviter une initialisation SDK depuis le hook local.
- Aucun changement de catalogue JSON, d’API/RLS, de scopes OAuth ou de configuration distante.

## 2026-10-22 : passe UI/UX des comptes

- Paramètres en pleine largeur dans le shell actif : en-tête compact avec pictogramme et retour Ma stack, un seul fil d’Ariane dans la barre supérieure, navigation des quatre rubriques par liens directs, une rubrique affichée à la fois. Les formulaires restent montés pour conserver les saisies en cours ; retour arrière et liens directs conservent la rubrique. Identité, personnalisation et informations secondaires sont séparées.
- Inscription en deux colonnes sur ordinateur avec contexte ToolTrim et illustration locale ; version mobile centrée sur le formulaire. Modale de connexion plus lisible, fournisseurs avec marques SVG locales, CTA distincts, inscription explicite dans le header sur ordinateur. Accents bleus mesurés, thème sombre adapté et zone de suppression identifiée.
- Préférences à choix immédiats : aperçus clair/sombre, devises et langues avec état sélectionné, retour discret et transitions courtes respectant la réduction des animations. Le helper de recette attend désormais la fin effective de la déconnexion avant de naviguer ; aucune logique Auth changée.
- Header réorganisé : recherche, Ma stack, puis compte ; contrôles harmonisés à40px, avatar compact et identité conservée dans son menu. Textes inutiles supprimés, pictos de langue locaux et action d’enregistrement alignée en bas à droite, pleine largeur sur mobile. Vérification de proportions/débordement sur320/390/768/1008/1440, invité et connecté.
- Aucun changement Auth/API/SQL ni nouvelle collecte. Contrôles composants, TypeScript, lint, parcours de compte et rendus isolés 390/1440 clair/sombre consignés dans les preuves de livraison ; les services réels restent à activer séparément. Aucune publication automatique.

## 2026-10-22 : conservation des données OAuth utiles

- Google et GitHub fournissent désormais, à partir de l'identité vérifiée, un nom, un avatar et une langue fournisseur facultatifs. L'import est unique et préserve tout nom ou avatar existant ; un nom personnalisé ou effacé reste prioritaire. L'e-mail, les identités et les droits gardent leurs autorités précédentes. Aucun scope ni étape d'inscription supplémentaire.
- Le menu et les paramètres affichent l'avatar avec initiale de secours ; le détail administrateur expose les trois scalaires cosmétiques, après garde serveur. Migration locale `20261022073822_account_oauth_profile.sql` et rollback préservant les données ; aucune migration distante ni activation fournisseur.
- Tests ciblés app/API/SQL et navigateur `.invalid` Google/GitHub avec image interceptée localement ; types et lint vérifiés. La recette fournisseur réelle et les gates intégrés restent à mener avant toute activation.

## 2026-10-22 : bootstrap analytics partagé et échec fermé

- Le garde précoce et l’injection DataFast quittent le HTML répété pour un unique asset local `/analytics-bootstrap.js`, chargé en premier par un script classique bloquant. Le SDK conserve ses URL ; les documents sensibles restent exclus pendant toute leur vie. En cas de bootstrap absent ou défaillant, Vercel reste supprimé même si le SDK a déjà nettoyé l’URL.
- Régressions avec chargement du vrai fichier local, délai du bootstrap, ordre d’exécution et échecs de chargement/exécution : RED 4 bootstrap +1 Vercel avant correction ; GREEN bootstrap/compact26 et GA/Vercel24, types app/Node et lint PASS. Mesure avec le compacteur existant : 1 378 octets retirés par document, asset partagé de 1 489 octets ; économie estimée de 17,338 MiB sur 13 194 documents. Aucun budget modifié ; build complet et confirmation des budgets restent au contrôleur.

## 2026-10-22 : validation des routes de compte localisées

- Le validateur du dist traite désormais les alias de compte selon leur langue canonique : dix chemins valides vers le shell privé, dix variantes dans l’autre langue obligatoirement en 404 directe. Les autres routes App conservent leur contrôle FR/EN et les rewrites du produit restent identiques.
- Régression exécutant le véritable validateur sur un dist temporaire : contrat valide accepté, chemin de compte valide manquant, alias interdit servi et page publique absente toujours détectés. RED 4/4 avant correction, GREEN 12/12 tests routage/harness ; validateur sur dist existant PASS (13 168 URL sitemap, 150 cas App), types Node et lint PASS. Rebuild complet et recette navigateur du dist réservés au contrôleur.

## 2026-10-21 : recette complète de l’expérience de compte

- Fixture locale adaptée aux appels SDK inscription/confirmation/renvoi, mot de passe/récupération, Google/GitHub et profil ; boîte de liens locale, identités `.invalid` et blocage des origines externes. Les parcours publics remplacent le code e-mail sans retirer les contrôles de stack complète, CAS, reprise et isolation A/B.
- Recette navigateur conservée : 43/43 PASS, dont les huit combinaisons FR/EN, 390/1440 px, clair/sombre avec clavier, focus, menu, fenêtre et paramètres ; 24 captures. Vérification ciblée de reprise : analytics 23/23, bootstrap/serveur/routage 24/24, types app/Node/E2E et lint PASS.
- Confidentialité des URL Auth : fragments et paramètres privés exclus des champs GA4 et du referrer ; DataFast et Vercel Analytics omis pour toute la vie d’un document initial sensible, avec filtrage Vercel des événements suivants. Le SDK conserve son transport et les documents publics ordinaires conservent leur mesure ; la perte d’audience sur les documents sensibles est volontaire.
- Serveur de recette générée étendu aux en-têtes `vercel.json`, avec cache local `no-store` ; recette dédiée préparée pour les dix routes privées flags désactivés, HTTP noindex, 404 et fiche publique. **Build final et exécution sur dist frais en attente du contrôleur** : `npx playwright test --config playwright.accounts-generated.config.ts`. Exploitation Google/GitHub, SMTP/templates, callbacks et migrations documentés ; aucun service distant activé ni publication.

## 2026-10-21 : expérience visible du compte

- Revue lot 3 : menu modal avec focus contenu et retour au déclencheur, styles du bloc Ma stack rétablis et état de vérification initiale du lien de récupération avant toute conclusion. L’initialisation attend la notification différée prévue par le SDK ; elle ne confère aucun droit de récupération.

- Connexion et inscription partagées (Google, GitHub, e-mail/mot de passe), pages de retour et récupération, avatar/menu et paramètres FR/EN : profil facultatif, identités réelles, préférences de cet appareil, export propriétaire et contrôles de sortie/suppression.
- Le parcours attend la lecture de stack et le choix du brouillon ; Ma stack utilise les mêmes actions, sans second formulaire public ni abonnement Auth. Les intentions destructives sont annulées au changement de compte et les avertissements de stockage restent accessibles après sortie.
- Routes privées exactes rendues côté client avec noindex ; catalogue et 404 conservés. Vérification ciblée composants/routage, TypeScript app et ESLint ; rendus isolés FR/EN, 390/1440 px, clair/sombre contrôlés en simulation locale. Recette fournisseur et intégration finale restent distinctes. Flags désactivés par défaut, aucune opération distante ni publication.

## 2026-10-21 : corrections finales comptes et stack

- Déconnexion du back-office raccordée au cycle partagé : confirmation des modifications non enregistrées, annulation, reprise après échec et effacement des caches personnels. Le mode administrateur sans activation conserve sa connexion par mot de passe ; un nettoyage local bloqué affiche un avertissement distinct d’un échec d’authentification.
- Agrégats SQL indisponibles si un snapshot global éligible est illisible, même hors recherche ou page ; formes anciennes et reprise tolérante des membres conservées. Le nouveau garde-fou reste réservé au serveur et figure dans le rollback.
- Ma stack possède son provider dans le véritable rendu SSR des quatre alias FR/EN. Les fragments OAuth et les ancres encodées ne passent plus dans un sélecteur CSS ; les tâches de défilement périmées sont annulées. Les nouvelles surfaces comptes/back-office utilisent le token de thème existant en clair et sombre.
- Régressions ciblées : 13 tests composants/SSR, 66 tests API et recette SQL PASS ; 5 parcours navigateur ciblés PASS, dont retour Google sans erreur de page et contraste calculé clair/sombre. Le contrôleur conserve les vérifications intégrées finales ; aucune activation, migration distante ou publication effectuée.

## 2026-10-20 : comptes et stack complète, recette locale préparée

- Livraison A derrière deux flags désactivés par défaut : code e-mail/Google, sauvegarde complète v4, caches par compte, conflits explicites et suppression reprenable. Le back-office comptes/stacks utilise AppShellV2 et les fiches JSON, avec autorisation administrateur côté serveur.
- Recette Playwright dédiée `npm run test:e2e:accounts` : serveur Auth/API exclusivement local, blocage des réseaux externes, parcours FR/EN mobile/bureau et réutilisation de la recette suppression. Les fixtures restent hors du code de production.
- [Guide opérateur](STACK_ACCOUNT_OPERATIONS.md) : variables, Google/e-mail, migrations, recette fournisseur et rollback préservant les données. Migrations distantes, RLS réelle, GoTrue/PostgREST et livraison des codes restent à vérifier sur recette isolée ; aucune activation publique n'est déduite des mocks. Aucun catalogue, paiement ou abonnement modifié.

## 2026-10-19 : stockage prive des stacks personnelles v4

- Migration dediee avec verification de session Auth en base, revision CAS, verrou par proprietaire et statut de suppression reprenable. Acces directs clients et execution publique des RPC revoques ; politiques proprietaire conservees.
- RPC de lecture, sauvegarde, suppression et consultation comptes reservees au serveur. Agregats globaux calcules hors pagination, outils comptes par compte et intention ; aucune modification du catalogue.
- Tests SQL reproductibles sur PostgreSQL embarque PGlite 0.5.10 : isolation A/B, validation du payload, session revoquee/expiree, conflits et suppression. Rollback de configuration conservant les snapshots. Types ajoutes manuellement depuis la migration locale, generation CLI indisponible ; Auth/OAuth reels et connexions SQL concurrentes restent a verifier sur recette Supabase.

## 2026-10-16 : correction du garde-fou des tokens sur les tags

- Le commit `78f2e72c` avait ajouté un rayon littéral de 6 px sur les tags de fonctionnalités, portant le compteur CSS à 222 pour une limite de 221 et bloquant la CI.
- Remplacement par le token existant `var(--radius-sm)` (0,375 rem, soit 6 px à la taille racine standard). Baseline conservée.
- Validation : `npm run validate:design-tokens` PASS (221 rayons littéraux) ; test `ToolFeaturesBlock` et build production complet PASS.

## 2026-10-24 · Fiche affiliée Uniqode

- Nouvelle fiche FR/EN : QR dynamiques pour supports imprimés, distinction avec QR statiques gratuits et cartes de visite numériques, note éditoriale sourcée 3,8/5. Paliers actuels Essential/Core/Plus/Business+/Enterprise en USD, taux mensuels publiés avec facturation annuelle explicitée.
- Premier lien affilié pour les CTA généraux, second lien fourni pour les tarifs, tous deux sponsorisés. Le champ tarifaire optionnel `affiliate_url` conserve le lien principal en fallback et rejette les protocoles non HTTP(S).
- Logo officiel, image OG et trois visuels produit sourcés, sans captures fabriquées. Publication demandée le 25 octobre 2026, intégrée au dernier main sans changement des autres fiches ni de la configuration des comptes.

## 2026-10-23 · Retrait d’AutoPhotos.ai

- Suppression de la fiche AutoPhotos.ai FR/EN à la demande du propriétaire du site, qui signale l’arrêt du produit : pas de fiche archivée promotionnelle ni de redirection vers un autre outil.
- Retrait du catalogue, de l’index de recherche, de la couleur de marque, de l’exception dofollow et du visuel OG public. Routes, sitemap et fichiers LLM régénérés sans cette fiche. Les preuves éditoriales historiques restent dans Git et les dossiers de recherche non publiés.

## 2026-10-20 · Maillage des sous-pages, llms-full, Proton Pass et Keeper

- Sous-pages prix et alternatives : bloc de liens vers les mêmes sous-pages des 5 premières alternatives (« 1Password pricing », « Prix de Bitwarden ») et vers la sous-page sœur.
- `llms-full.txt` filtré par le sitemap : 1 245 outils publiés, plus aucune URL en 404 ou 308.
- Fiches Proton Pass et Keeper (grilles officielles relevées le 20/10, $ et €), ajoutées au classement des gestionnaires de mots de passe et aux alternatives de NordPass, 1Password, Bitwarden, Dashlane et LastPass. Pas de note ToolTrim.

## 2026-10-20 · Consentement GA4 par région, nouveau bandeau

- Constat : Vercel compte environ 7 fois plus de visiteurs que GA4, parce que GA4 ne compte que les visiteurs qui acceptent les cookies (Consent Mode avancé, refus par défaut).
- `api/consent-region.ts` lit le pays fourni par Vercel (`x-vercel-ip-country`). Dans l'EEE, au Royaume-Uni et en Suisse, ou si le pays est inconnu, le bandeau s'affiche comme avant. Ailleurs, GA4 mesure dès l'arrivée et « Préférences cookies » permet toujours de refuser.
- Bandeau réécrit (« Help us improve ToolTrim / Aidez-nous à améliorer ToolTrim »), boutons toujours à égalité ; politique de confidentialité complétée ; 2 tests e2e ajoutés (hors région, échec de la détection).

## 2026-10-20 · Magnific (ex-Freepik) : prix en crédits, fiche et maillage

- Grille officielle en euros relevée le 20/10 (annuel et mensuel), `usage_sensitive`, mises en garde sur le coût en crédits par modèle ; suppression de la fausse offre de lancement à 7,25 $.
- Fiche réécrite : Freepik renommé Magnific, agrandisseur conservé, écosystème MCP, ComfyUI, API ; titre, meta fiche et meta prix dédiés.
- Pilote prix : `magnific` remplace le doublon redirigé `magnific-ai` ; FAQ « le prix dépend-il de l'usage ? » pour les outils facturés à l'usage ; réponse prix qui signale les tarifs promotionnels et les engagements de 2 ans.
- « Pas d’offre gratuite » (de élidé) était lu comme une offre gratuite : 30 fiches payantes (Pipedrive, Castmagic, Moosend, Teachable…) titraient « free plan ». Règle corrigée, test ajouté.

## 2026-10-20 : guides et classements « meilleurs outils », refonte

- /guides : en-tête resserré (titre, une phrase, une barre filtres + recherche compacte + tri) ; derniers guides en 4 colonnes après la rangée vedette ; classements par besoin après le flux daté, en lignes compactes (trois logos, titre, nombre d'outils).
- Page classement (BestOfGuidePage) au gabarit des articles : en-tête avec couverture des 4 premiers outils, table des matières collante, colonne de 760 px ; choix sur surface douce, tableau avec logos, chaque outil au langage de sa fiche (forces/limites, cartes « Garde-le si / Évite-le si », « Avant de payer », bouton vers la fiche), FAQ à l'échelle des fiches, « Autres classements ».
- Couvertures légères `src/data/bestOfCovers.json` (3,7 Ko) via `scripts/gen-best-of-covers.mjs`, appelé par le générateur des classements, pour ne pas charger les 184 Ko de données dans l'index.

## 20 octobre 2026 : prix inventés retirés, pilote des pages prix, désindexations

- 66 fiches portaient des prix génériques jamais recherchés (Salesforce « 15 €/mois ») : retirés, puis grilles relevées sur les pages officielles (37 vérifiées, 16 sur devis, 2 arrêtées). NordPass, 1Password, Bitwarden, Dashlane, LastPass et MongoDB Atlas : grilles complètes, promotions signalées.
- Pilote `/pricing` sur 20 fiches : phrase-réponse, coût par sièges, FAQ tarifaire + FAQPage, depuis la grille vérifiée (`src/lib/toolPricingDetail.ts`, `ToolPricingDetail.tsx`).
- `/explorer/around/*` et catégories en noindex, follow ; explorer/around hors sitemap.
- Page « meilleurs gestionnaires de mots de passe pour freelances » (FR/EN).

## 19 octobre 2026 : SEO des guides et des stacks

Constat (GSC du 18/07 au 17/10) : 424 pages de stacks pour 1 clic et 350 impressions, guides à 20 clics pour 5 500 impressions. Les stacks n'étaient liées que depuis leur hub, sans donnée structurée, avec un titre calé sur « stack ».

- Maillage : bloc « Stacks » en fin de fiche outil (`src/lib/toolStacks.ts`, index `src/data/tool_stacks_index.json` généré par `scripts/gen-stacks-catalog-index.ts`, 3 stacks par outil réparties pour couvrir les 212) ; « Les guides pour choisir » sur les stacks ; « Les stacks qui les utilisent » sur les guides ; « Autres stacks » par outils et sous-profils partagés.
- Prérendu : BreadcrumbList + ItemList sur les stacks, les comparatifs « meilleurs outils » et les piliers persona (liste lue dans le rendu serveur).
- `src/lib/stackSeo.ts` : titre et description des stacks partagés entre prérendu et client (« X stack: best tools and budget (2026) »).
- 456 rôles d'outils traduits dans les pages anglaises des stacks ; sigles des titres FR.
- 20 guides anglais passés sur un slug anglais, 301 dans les deux sens.
- Guide Loom : prix revérifiés sur loom.com/pricing, titre et FAQ sur « is loom free » ; liens internes vers les guides et fiches concernés.
- `/ma-stack` et `/my-stack` en noindex, follow.
- Reporté : slugs anglais des stacks (voir docs/TODO.md).

## 16 octobre 2026 : rail de filtres commun, titres harmonisés, CI réparée

- Rail segmenté de l'Explorer (rail gris, curseur blanc glissant `RailThumb`, compteurs) appliqué à Outils, Catégorie, Stacks, Comparatifs, Guides et Recherche ; logique de filtre inchangée. Mode télescope (Stacks) : segment parent « ‹ objectif » qui porte le curseur et fait remonter d'un niveau.
- Titres de page au style Explorer (police de marque, 600) ; compteur d'outils en exposant après le titre.
- Explorer : le rail reste visible même avec une seule catégorie.
- Tests e2e mis à jour après les changements voulus (libellés du budget, interrupteur d'ajout, logos des cartes de guides) ; suppression de StackSaveDialog, plus utilisé.
- Validation reproduisant la CI : API, contrats SEO, tokens, types, 198 tests Ma stack, build (HTML 705,5 Mio), 70 e2e, R11 21, paiement 16, hydratation 57.

## 16 octobre 2026 : Explorer refait zone par zone, ajout à Ma stack unifié

- Hero : tuile Apple (image OG jamais rognée, logo + nom + catégorie, boutons sur une ligne), élision FR (« autour d'Airtable »), catégories en casse de phrase, typographie FR (espace fine avant %).
- Filtres : contrôle segmenté centré sous le titre de section, curseur qui glisse, compteurs, catégories < 3 outils regroupées dans « Autres », transition de vue sans flash ; flèche retour visible avant défilement ; lien « Ma stack » dans la barre collée quand la barre du haut est masquée.
- Grille : masonry Pinterest (placement colonne la plus courte), épingle = image, nom, relation courte précise (« Alternative · Retouche photo »), description 1 ligne ; 12 cartes prérendues (le reste au défilement), fin de liste, squelettes en épingles, état vide reformulé, filtre de relation en pastille.
- Ajout à Ma stack commun au site (`useAddToStack`, `src/lib/stackAddStory.tsx`) : envol du bouton vers « Ma stack », ajout à l'atterrissage, compteur animé, pilule de confirmation Annuler/Voir ; le bouton devient un interrupteur avec confirmation de retrait. Fin de la fenêtre de collection dans l'Explorer (Mon Stack V1).
- Menu latéral : plus de flash déplié au rechargement (index.html).
- Validation : 392 tests app, 170 API, garde-fou tokens, build PASS (HTML 704,8 Mio), e2e Explorer/Ma Stack 26/26.
## 2026-10-16 : fonctionnalites presentees en tags informatifs

- Tuiles remplacees par des tags compacts : texte 13 px, espacement 6 x 10 px, icone 14 px, coins 6 px, largeur naturelle et retour entre les mots.
- Aucun lien, bouton ou focus propre aux tags. Bordure et animation au survol retirees ; curseur standard. Les fonctionnalites et la confidentialite de Sovkern restent inchangees.
- Tests app : 395 PASS ; TypeScript app PASS. Styles calcules et rendu reel controles dans le navigateur.

## 2026-10-16 : blocs de fonctionnalites adaptatifs

- Les tuiles de fonctionnalites des fiches utilisent leur largeur naturelle et passent a la ligne selon l'espace disponible, au lieu de conserver trois colonnes fixes. Césure automatique et coupure au milieu des mots desactivees.
- Libelle « Conformité et sécurité » localise en FR/EN ; libelles precis pour le tableau de bord, le plan d'action, le registre RGPD, les analyses d'impact, les risques et les preuves multi-referentiels.
- Donnees Sovkern completees uniquement dans l'apercu prive, hors catalogue public. Tests app : 394 PASS ; TypeScript app PASS. Controle navigateur du libelle, des styles calcules et de la largeur naturelle.

## 2026-10-16 : Sovkern, relecture privee actualisee

- Apercu isole reconstruit avec le template courant de main, sans ajout au catalogue public, au sitemap ni aux fichiers LLM.
- Valeur ajoutee et simplicite revaluees a 4/5 selon le perimetre annonce pour les TPE/PME ; utilisation et puissance a 4/5, reversibilite a 3/5. Moyenne controlee : 3,8/5.
- TypeScript app PASS. Rendu et navigation Verdict controles dans le navigateur ; nouveau deploiement Preview READY avec Vercel Authentication, acces anonyme redirige (302), lien temporaire de sept jours teste. Aucun push ni deploiement de production.

## 2026-10-16 — Registre de relecture réaligné sur le catalogue versionné

- Contrôle initial en échec : registre de 1 177 entrées pour 1 349 entrées catalogue sur main. Régénération par le moteur existant : 172 entrées ajoutées en QUEUED, aucune supprimée.
- 71 validations PUBLISHED et une RENDER_VERIFIED deviennent STALE après changement d'empreinte. Décisions, réviseurs, dates et affectations de lots conservés ; aucune nouvelle approbation ni publication de fiche.
- Contrôle de couverture, assertions Node du registre et régénération idempotente PASS. Catalogue, application et API inchangés. Les trois entrées supplémentaires du checkout principal non publié ne sont pas embarquées.

## 16 octobre 2026 : GEO, verdict exposé aux moteurs de réponse

- `llms-full.txt` : chaque outil porte `verdict_fr` / `verdict_en` (note sur 5 axes seulement si la grille est complète, 594 outils ; libellé, à garder si, à éviter si, 3 points forts et faibles) et `price_verified_on`. En-têtes `llms.txt` / `llms-full.txt` expliquant la note (jamais influencée par un paiement).
- JSON-LD Review : `positiveNotes` / `negativeNotes` repris des avantages et limites visibles, à l'identique au prérendu (vite.config.ts) et côté client (ToolJsonLd).
- `/{lang}/tool/{slug}.md` : fiche Markdown servie par une seule fonction (`api/tool-md.ts`, lit le `llms-full.txt` du site, cache 1 h + CDN 24 h, canonique vers la page HTML). L'option 2 698 fichiers statiques dépassait le budget de nombre de fichiers (17 607 > 15 050), abandonnée.
- Aucune modification de mise en page. Validation : 388 tests app, 170 tests API (+4), garde-fou tokens, build PASS (HTML 713,2 Mio), 57 tests d'hydratation.

## 2026-10-16 — Nettoyage du code, dépendances et références (local, non publié)

- Graphe TypeScript des imports statiques/dynamiques et revue des chemins lus par les scripts/tests : retrait de 42 modules UI sans consommateur, de 20 composants/pages hérités de l'ancienne homepage et de la page de démarrage Index. AppRoutes utilise HomePageV2 ; HeroSectionV2 et StackGoalsSection restent actifs. Aucun changement des URL ou redirections.
- Le test discoverySurfaceLinks couvre désormais les deux composants de la homepage active au lieu des quatre sources retirées ; ses contrôles de liens restent identiques.
- Retrait de 35 dépendances directes inutilisées ; package-lock passe de 565 à 489 entrées. Installation npm propre réussie (386 paquets pour cette plateforme). Retrait de bun.lock et de la fixture Lovable Playwright inutilisée ; npm/package-lock reste le workflow de la CI.
- Références design : DESIGN.md devient une entrée vers docs/DESIGN_SYSTEM.md ; critiques/profil Impeccable de mai et ancien audit SEO d'avril retirés (historique Git). Architecture et design system corrigés pour la homepage actuelle ; PRODUCT.md reconnaît l'exploration déjà disponible autour de la stack.
- Conservation explicite : diagnostic/dashboard et leurs modules métier, migrations et scripts de validation associés, documents GO/diagnostic référencés, preuves catalogue, sauvegardes et travaux concurrents. Une route retirée de la navigation n'est pas une preuve que tout son moteur ou sa procédure de reprise peut être supprimé.
- Contrôles après installation propre : 383 tests application, 166 API et 39 SEO PASS ; 18 tests API Redis ignorés. Types application/Node/API PASS. Build production complet, équivalence HTML, SEO/routage et budgets PASS. 23 parcours Chromium recherche/stack/responsive PASS et quatre contrôles homepage FR/EN mobile/ordinateur PASS. Relecture indépendante sans point restant. Aucun changement du catalogue, des API ou des URL publiques.

## 2026-10-16 — Nettoyage des anciens fichiers de pilotage IA (local, non publié)

- Retrait du plan Lovable périmé, des trois handoffs numérotés de juin et du handoff documentaire de mai. Historique conservé dans Git ; aucun dossier d'archives ajouté.
- CLAUDE.md renvoie désormais au guide commun AGENTS.md plutôt que dupliquer une stack et une palette divergentes. Les entrées catalogue et diagnostic restent accessibles.
- AI_HANDOFF.md conservé pour les validateurs du diagnostic ; son en-tête distingue cet historique du pilotage global actuel.
- Recherches, configurations Claude/Impeccable, sauvegardes et travaux locaux hors périmètre conservés. Le chemin de .claude/launch.json est effectivement utilisé par les processus Claude actuels : aucune modification. Les artefacts .build-trash d’un build actif restent intacts.
- Deuxième passe : retrait de six scripts/extraits ponctuels sans référence dans les fichiers suivis (`_all-published`, `_cat-summary`, `_inspect-asana`, `_tmp-push-organization-recategorization`, `_verdict-null`, `_verdict-null-proj`). Aucun script de migration catalogue actif retiré.
- Nettoyage local du checkout principal : copies de builds `dist 2` et `dist-ssr 3`, dossiers `e2e 2` et `src/test/ma-stack 2`, copies `stackPricing 2.ts`, `validate-ma-stack-e2e 2.mjs`, `og-image 3.svg` retirés après comparaison et contrôle des références : 1 382 159 005 octets logiques supprimés. Copies de CV, recherches, sauvegardes et changements catalogue conservés.
- README : remplacement de la liste de fonctionnalités « à venir » périmée par les commandes et liens vers les roadmaps actives, sans ajouter de document.
- Nettoyage local additionnel : seconde installation de dépendances `node_modules 2` retirée (655 200 363 octets de fichiers réguliers), après vérification des processus actifs ; `node_modules` courant conservé.
- Troisième passe : 91 anciens lots éditoriaux autonomes et sorties SQL longdesc retirés (13748 lignes). Chaque lot est sans référence dans les fichiers suivis ; les scripts MJS ne sont pas des modules exportés et écrivent un contenu figé dans le JSON catalogue. Les sources catalogue publiées et les preuves recherche restent inchangées.
- Prévention : motifs gitignore réservés aux builds numérotés et règles d'hygiène communes dans AGENTS.md ; exclusions Vercel nettoyées des familles supprimées.
- Validation finale : 383 tests application, 166 API et 39 SEO PASS ; 18 tests API Redis ignorés dans cette exécution. Types application/Node/API PASS. Build production complet, équivalence HTML, SEO/routage et budgets PASS. Références actives et diff vérifiés ; relecture indépendante sans point restant. Aucun code applicatif ni contenu catalogue modifié.

## 16 octobre 2026 — Recherche par usage et alternatives, exploitation vérifiée

- Deux défauts reproduits dans la page et la fenêtre globale : appointment scheduling sans résultat, alternative à Notion mettant Notionlytics en tête. Le moteur commun fusionne le synonyme avec les résultats d’origine et utilise uniquement les alternatives explicites lorsque la source est exactement reconnue. Catalogue, prix, relations et interfaces conservés.
- Trois tests rouges avant correction ; contre-revue : réécriture exclusive perdant un résultat anglais, reproduite en rouge puis corrigée par fusion/déduplication. Dix tests moteur inclus dans les 383 tests applicatifs PASS ; types app/Node/API et build complet PASS. Six parcours FR/EN sur artefact final PASS (8,1 s), ajoutés à la CI. Aucun défaut actionnable restant à la revue finale.
- Livraison précédente 0cdd87898b : CI/Vercel réussis, 16 parcours publics de soumission avec API simulées PASS (27,3 s). Fixture réseau adaptée à l’origine choisie pour permettre cette recette sans appel API réel.
- Redis : PING et lecture du registre PASS ; maintenance401 sans secret,400 avec secret et action invalide. Sauvegarde privée600, hors worktree temporaire et ignorée, relecture identique ; pas de copie hors poste ni de restauration production prétendue. Rotation non exécutée, relais utilisateur requis par le contrôle navigateur.
- GA4 : deux propriétés identifiées, rapports sur 14–15 octobre ; explorer_view2 par propriété, save/back non observés. Aucune somme des propriétés, conversion ou validation utilisateur déduite. Sponsoring et R5/R6 restent différés. [Bilan](POST_R11_SUIVI_2026-10-16.md).

## 15 octobre 2026 — Soumissions locales isolées et preuve badge stricte

- Six appels API du formulaire/reprise restent sur l'origine courante ; retrait du routage localhost vers la production. Endpoints et payloads production conservés.
- Un HTTP 200 sans jeton badge ne confirme plus la vérification. Quatre réponses invalides reproduites en rouge puis corrigées ; tests navigateur FR/EN ajoutés.
- Recette réseau observe les requêtes même quand un mock spécifique prend priorité. Aucun paiement/email réel. Sponsoring reporté explicitement, offre conservée ; R5/R6 restent différés.
- Bilan et points d'exploitation : [POST_R11_OPERATIONS_2026-10-15.md](POST_R11_OPERATIONS_2026-10-15.md). 379 tests applicatifs, types application, build complet et budgets PASS. 16 parcours simulés FR/EN sur Vite PASS ; 16 parcours sur le véritable HTML généré PASS (18,8 s). Correctif local non publié. R10/R11 précédents : CI 38763760190 et Vercel réussis, 21 contrôles publics R11 PASS et descriptions des deux guides présentes.

## 15 octobre 2026 — Clôture technique locale R10/R11

- Suite explicitement demandée après le premier lot : remédier aux dépendances restantes et achever les contrôles médias/liens/indexation, sans publier implicitement ni reprendre R5/R6.
- R10 : migration Tailwind 3.4.19 → 4.3.3/PostCSS, retrait de lovable-tagger et du plugin typographique sans usage rendu. Audit npm **9 → 0**, 90 entrées de lock retirées et 31 ajoutées ; versions changées : Tailwind, jiti et tailwind-merge 3.7.0 compatible v4. Aucun avis ignoré ni paquet renommé. L’usage SWC de Vitest, omis dans le premier lot, est corrigé vers le plugin React utilisé par Vite. Modules indépendants du checkout principal, installation conservée dans le worktree.
- Cascade v3 conservée par un traitement PostCSS testé ; utilitaires renommés vers leurs équivalents v4. La comparaison Chromium de 24 variantes FR/EN mobile/ordinateur retrouve les dimensions et styles relevés ; 24 rendus WebKit et une 404 avec retour SPA sont validés.
- Le premier build Node 20 a dépassé le budget CSS (36,3 Mio). Mutualisation sans perte d’un préfixe critique commun, en conservant l’ordre préfixe → page → socle, avec tests rouges puis verts de reconstruction et de frontières. Aucun seuil relevé : build final **784,8 Mio**, dont **27,2 Mio CSS**, budgets PASS. Le CSS principal est plus lourd qu’en v3 ; aucun gain de vitesse ou de Core Web Vitals n’est revendiqué.
- R11 médias/liens : **62 corrections exactes sur 54 outils**, dont quatre sites éditeur retrouvés après stockage accidentel de fins de phrase dans les champs URL. Aucun lien affilié inventé ; 46 remplacements vérifiés et 16 retraits. Règles communes projection/live/sync et snapshots ; prix, offres et textes inchangés. Filtre des captures blanches/anti-bot appliqué aux fiches, cartes et comparaisons, vraie galerie conservée. Inventaire final 3 512 URL, zéro fichier local absent ni valeur malformée ; refus de robots et pannes temporaires restent explicitement indéterminés.
- R11 SEO : descriptions/LLM du premier lot conservées, 264 résumés complets. Vrais 404 hors routes client, shell noindex sans canonical d’accueil pour les routes dynamiques légitimes, alias préservés. Sept redirections EN→FR obsolètes retirées après confirmation des traductions anglaises existantes. Nouvelle gate croisant **13 148 URL sitemap et 130 cas App**, plus 43 328 blocs JSON-LD analysés sans erreur de syntaxe.
- La recette a trouvé une perte du noindex des 404 à l’hydratation : marqueur de document 404 lu au démarrage, écran introuvable et absence de canonical conservés pour le chemin en erreur ; navigation vers une page valide rétablie normalement, sans script inline ni état persistant. Contrôles rouges puis verts ; quatre familles d’erreurs et retour accueil couverts.
- Validation : **375 tests app**, **39 contrats SEO/CSS**, **144 tests Ma Stack**, types app/Node/API et compatibilité API ES2020 PASS. Contrats API : **166 PASS, 18 ignorés** faute de prérequis d’intégration locaux ; aucune attestation du backend distant. Build complet sous Node 20.20.2 PASS.
- Recettes sur l’artefact : **21 R11, 26 Ma Stack, 21 accessibilité, 14 paiement simulé, 57 hydratation, 19 analytics/consentement** PASS. 20 contrôles supplémentaires de statut/métadonnées après hydratation PASS. Pas de paiement, email ou écriture distante de recette. R11 ajouté à la CI ; aucune exécution GitHub distante prétendue avant push.
- Search Console consultée dans la session existante : sitemap lu avec succès le 15 octobre, deux guides rédaction et Explorer Notion inspectés comme indexés sur des crawls antérieurs. Les exclusions historiques ne sont pas déclarées disparues ; publication et réexploration Google sont distinctes des corrections locales.
- Contre-revues indépendantes du code, de la mutualisation, des données et du bootstrap 404 : défaut initial des hôtes corrigé ; aucun problème actionnable restant à la dernière revue. [Bilan de clôture et preuves](R10_R11_CLOTURE_2026-10-15.md). R5/R6, essais utilisateurs et renouvellement Redis conservent leur chantier séparé.

## 15 octobre 2026 — R10/R11 : nettoyage ciblé et références SEO

- Périmètre approuvé : retrait du plugin React SWC inutilisé, décision Tailwind documentée, deux descriptions de guide et correction des références LLM. Travail validé localement ; aucune publication dans ce lot.
- R10 : Vite utilise déjà `@vitejs/plugin-react`. Retrait de `@vitejs/plugin-react-swc` et de 14 entrées SWC du lock, sans autre version modifiée. Lock préparé dans un dossier temporaire ; `npm ci --dry-run --ignore-scripts` PASS. Les node_modules partagés restent inchangés. Audit avant/après identique : neuf entrées, cinq hautes et quatre modérées. Tailwind 3 conservé ; dépendance v3 de lovable-tagger et compatibilité du plugin typographique à traiter avant une migration. Aucun gain de sécurité ou de vitesse revendiqué.
- R11 : descriptions SEO FR/EN ajoutées au guide rédaction freelance, sans modifier ses articles ni recertifier ses prix. Le générateur LLM distingue les alternatives (`/tool/{slug}/alternatives`) de l’écosystème (`/explorer/around/{slug}`). Exports régénérés : 264 résumés sur 264, contre deux absences avant correction.
- Tests rouges reproduits avant correction, puis 360 tests applicatifs dans 58 fichiers PASS. Types app/Node/API, contrôle des tokens et build production complet PASS, incluant prérendu, équivalence HTML, SEO et budgets.
- Quatre contrôles navigateur Chromium PASS sur l’artefact généré : FR/EN à 390/1440 px, descriptions initiales et hydratées, Open Graph, canonical et hreflang corrects, contenu d’article identique au public. Contre-revue indépendante sans problème actionnable.
- Bilan et limites : [R10_R11_LOT1_2026-10-15.md](R10_R11_LOT1_2026-10-15.md). Les neuf alertes, la migration éventuelle, les médias et l’indexation restent ouverts. R5/R6 et les tests utilisateurs différés ne sont pas repris.

## 16 octobre 2026 : fiche outil, colonne de droite, guides et finitions

- Box verdict : anneau d'activité dans la couleur de l'outil (se dessine puis « pop »), 5 critères en mini-barres (CSS `data-v`, quelques octets), sélecteur « Pour toi si / Pas pour toi si » (boutons à bascule, zone tactile 44 px), anneau cliquable vers le détail (`score_detail_open`), fond teinté de l'outil, pastille et bouton blancs.
- Contrastes mesurés (clair/sombre, Asana et Notion) : anneau et barres 2,75 → 4,73:1, libellé sombre 4,47 → 9,33:1 ; aucun texte sous le seuil sur la page.
- « Souvent utilisé avec » en liste iOS (tuile 36 px, chevron), carte d'exploration en bouton distinct ; doublon de la carte verdict supprimé en mobile ; Partager / Signaler en boutons-icônes centrés.
- Guides en cartes (vignette ou logo de l'outil, catégorie · temps de lecture), lignes compactes en mobile ; index des guides enrichi (vignette, temps de lecture).
- Rentabilité : « Rentable dès · 14 min gagnées par mois », phrase explicative suivant le curseur, panneaux équilibrés ; « Pour. / Contre. » ne masque plus jamais le texte prérendu (masquage seulement sous la ligne de flottaison, après JS).
- Échelle typographique resserrée (14 tailles), cibles tactiles 44 px (onglets, info, lien officiel, curseur), passe de micro-animations (appui, signet, onglets, FAQ, curseur, cartes), mouvement réduit respecté.
- Budget de poids : HTML 722,1 Mio (échec) → 710,7 Mio sous 716 Mio, en remplaçant 5 SVG par carte. Vérif SEO vs production (Notion FR/EN, Asana, Zelt) : titres, méta, liens internes et JSON-LD identiques ; mots −0,1 à −1,9 % (doublons retirés).
- Validation : 363 tests, garde-fou tokens, build complet, 57 tests d'hydratation.

## 15 octobre 2026 : fiche outil, harmonisation zone par zone

- Prix (commit df4ec8a0) : 5 prix mensuels certifiés sur la page officielle (Coast, Loox, PageFly, Planoly, Docyt) ; le contrôle « pas de plan gratuit » ne se déclenche plus sur « aucun agent IA » ; un prix certifié passe avant le marqueur « non communiqué ». Pages EN sans offre JSON-LD : 342 puis 327.
- Échelle : plancher de lisibilité à 12 px, graisses 400/500/600/700, plus de bleu sur la fiche (onglet actif, épingle, lien catégorie), pictos en 14/16/20 px.
- Zone 1 : hero gardé en retrait ; galerie refaite en piste défilante native (glisser, trackpad, flèches chevron sous les médias, désactivées aux extrémités, mouvement réduit respecté) ; colonne droite alignée sur le bord intérieur de la carte verdict.
- Zone 2 : la barre locale n'apparaît qu'une fois les onglets de page sortis de l'écran ; fonctionnalités en tuiles, usages en cartes texte ; « Pour qui » en fiche technique (lignes fines, lien seul sans titre « Lien »).
- Zone 3 : « Avantages et limites » et « Quand ça a du sens » fusionnés en une feuille « Pour. / Contre. » (tokens --color-pro / --color-con, clair et sombre) ; seuil de rentabilité interactif (prix ÷ valeur horaire, curseur) ; le premier « à garder / à éviter » reste dans la seule carte verdict.
- Zone 4 : plans en fond doux, plan retenu soulevé, lignes alignées entre cartes (subgrid), un seul filet ; contenu des offres découpé en liste à l'affichage, seulement sur de vraies énumérations (audit des 2 472 textes, 4 tests) ; pièges de facturation en alerte ; suite incluse en une ligne ; lien « Tarifs officiels » unique et mesuré.
- Zone 5 : alternatives en cartes de décision (note, « Gratuit, puis dès X »), outil courant retiré, plus de fondu de bord, `alternative_click` source `alternatives_cards` ; comparatifs en grille légère ; substituts déjà affichés non répétés.
- Zone 6 : détail de la note en 5 lignes avec jauge ; doublon « Ce que comprend » supprimé (et prix en monospace 11 px corrigé) ; section IA au format des autres titres ; FAQ datée en toutes lettres (aussi dans le JSON-LD prérendu), conversion de date sans exception (test ajouté) ; guides en lignes légères.
- Validation : 363 tests, garde-fou tokens (styles inline 117 puis 100, gain figé), build complet PASS ; vérifications navigateur desktop/mobile et sombre sur Notion, Airtable, ClickUp, Figma.

## 14 octobre 2026 — Publication R9 et portabilité de la recette

- Lot R9 publié avec le correctif tokens sur 5db09fd39d ; déploiement Vercel réussi. La correction de marges 773b57373e conserve le lot.
- 19/19 contrôles consentement/analytics PASS sur tooltrim.com (22 s), services simulés. Une unique visite réelle distincte : zéro cookie GA avant accord ; affichage Explorer, enregistrement confirmé puis retour dans Ma Stack, sélection visible.
- Les trois événements sont acceptés par les deux destinations existantes G-DL5MJKQ3JE et G-PQPPPH19MH (six réponses HTTP 204, consentement G101). Cette preuve réseau ne certifie pas leur affichage dans les rapports : noms non encore observés dans les aperçus temps réel lors du contrôle. Aucun réglage GA4 modifié ni entonnoir créé.
- La première CI avec la suite consentement reproduit un chemin de capture Mac incompatible Linux (ENOENT), 18/19 autres scénarios passent. Capture déplacée vers test.info().outputPath ; scénario mobile public rejoué PASS et capture présente dans le dossier de résultats. Aucune assertion, logique métier ou protection abaissée. La nouvelle CI revalide la chaîne complète.

## 14 octobre 2026 — Tokens de la nouvelle version Soumission

- La publication ea04a3d373 ajoutait 17 rayons littéraux et bloquait le gate design. Substitutions par les tokens existants et deux tokens de composant strictement locaux à .stp-page pour préserver les rayons spécifiques de 28 et 40 px, sans modifier l’échelle globale ni la baseline.
- Contrôle des tokens PASS (223 rayons, stable) ; captures intégrales strictement identiques avant/après sur /fr/submit et /en/submit à 390/1440 px, animations neutralisées pour la comparaison. Contre-revue sans anomalie.

## 14 octobre 2026 — Mesure consentie du parcours Explorer

- Ajout de `explorer_view` (type de source), `explorer_save` (type de source et intention après confirmation) et `explorer_back` (clic de retour). Les événements existants sont conservés. Aucun nom/identifiant de collection, liste d’outils ni nouvel identifiant dans les nouveaux paramètres.
- La vue attend le tag et le consentement ; une acceptation tardive mesure la vue encore ouverte. Nettoyage à la navigation, pas de rejeu des clics antérieurs, pas de nouvelle vue sur les filtres ou rerenders. Trois tests rouges reproduits avant implémentation ; recette navigateur rouge reproduite sur la vue manquante.
- Validation : 356 tests applicatifs, 144 tests Ma Stack, types app/Node/API, contrôle des tokens et 30 contrôles navigateur PASS. Les sept scénarios analytics couvrent FR/EN, mobile/ordinateur, refus, retrait, accord tardif, chargement lent, intention À essayer et collection privée. Le scénario tardif attend la disparition normale du toast après déplacement du pointeur ; aucun clic forcé ni changement UI.
- Build production complet PASS, avec prérendu, équivalence HTML, audits SEO et budgets ; 19/19 contrôles analytics/consentement réussis sur cet artefact (15,6 s). Le test historique de tag lent attend désormais DOMContentLoaded : attendre load était contradictoire avec son script volontairement retenu sur le HTML généré.
- Recette analytics/consentement ajoutée à la CI (19 contrôles, services externes simulés), traces séparées. Contre-revue du code, des tests, de la CI et du contrat des événements sans problème actionable.
- Intégration avant publication sur ea04a3d373 : 356 tests app, types app et 19 contrôles analytics/consentement PASS ; le build complet de l’ensemble est revalidé par la CI.
- Roadmaps consolidées : anciens tableaux datés explicitement historiques, recette technique distincte de la réception réelle. Aucun compte GA4 réel interrogé ni entonnoir distant configuré. R9 utilisateur, R5/R6, migration, WebKit et paiement réel restent différés ou hors périmètre.


## 14 octobre 2026 — /submit : refonte complète section par section

- Logos : 16 outils réels du catalogue (4 connus + 12 indépendants, logos vérifiés), défilement continu en pause au survol, figé en reduced-motion. Titre « {outil} joins 1,200+ tools compared on ToolTrim. »
- Formules : 3 offres (Standard 0 $ avec badge, Priority 29 $ recommandée au centre, Featured dès 99 $ sur contact), structure cumulative. Featured promet des emplacements home et stacks signalés sponsorisés : à créer avant la première vente (TODO).
- Bloc note : « 5 criteria. », carte CommuteBar (notes et citation sourcée recopiées de la fiche, 3.8 vérifié en prod), lien en nouvel onglet, bandeau bleuté pleine largeur.
- Frise « Live in 5 days » à la place des étapes et des garanties redondantes ; FAQ réduite à 6 questions dont « What if my score is low? » ; conclusion personnalisée.
- Formulaire : vocabulaire « Priority review » partout, récap avant paiement, autocomplétion. Parcours gratuit : comparaison et upgrade au moment du badge, étapes numérotées, placeholder et bouton désactivé lisibles, erreur sous le champ, écran de succès avec upgrade (nouvel identifiant de demande, donc deux demandes possibles pour un même outil).
- Tests : libellés mis à jour (aucune logique modifiée). Vérifié desktop 1440, mobile 375, mode sombre, FR/EN, avec et sans paramètre ; appels API interceptés pendant les essais du tunnel. Limite connue : en local le formulaire appelle les API de prod (TODO).

## 14 octobre 2026 — Tokens du nouveau visuel de soumission

- Les 12 rayons littéraux ajoutés par le hero de soumission bloquaient le contrôle des tokens. Remplacement par les variables existantes, sans modifier le seuil de dette ni le design.
- Validation : contrôle des tokens PASS (223 rayons, stable) ; captures Chromium strictement identiques avant/après sur /fr/submit et /en/submit à 390 et 1440 px, animations désactivées pour la comparaison. Le build et la chaîne complète sont relancés par la CI de publication.

## 14 octobre 2026 — Hero /submit : promesse, visuel produit, specs

- Promesse réécrite pour tous les prospects (pas seulement Product Hunt) : « Get {outil} found by people choosing their next tool. », sous-titre « We write an independent review… You don't write a word. », CTA « Get {outil} reviewed · $29 ». Le mot « review » remplace « listing ».
- Visuel produit : fiche de l'outil invité « en cours de rédaction » dans une fenêtre en perspective, logo réel, note marquée « after review » (aucune note inventée), halo dégradé discret (exception notée dans DESIGN_SYSTEM.md). Animations coupées en prefers-reduced-motion.
- Bandeau de specs pleine largeur sous le titre « Included in the $29 review » : DR 43, Dofollow (gratuit = nofollow, dit explicitement), 5 days, 0 words. Remplace le bandeau gris redondant.
- Réassurance près du CTA : « You check the facts before it goes live », réponse à l'objection « et si la note est mauvaise ».
- Validation : 28 tests submit, types, build, contrôle visuel 1280 px et 375 px. Mode sombre non vérifié visuellement.

## 14 octobre 2026 — Refonte conversion /submit

- Page pensée pour les ~150 emails de prospection quotidiens : CTA unique noir, carte payante sombre façon « Pro », DR 43 + lien dofollow remontés sous le CTA, rangée de logos réels du catalogue. Formule gratuite affichée en nofollow (dofollow fixé à la main par Michael sur les fiches payantes) ; FAQ et section formules alignées.
- Mentions de l'offre expirée au 30 septembre retirées.
- Lien personnalisé `/en/submit?tool=…&site=…` : hero, CTA et aperçu au nom de l'outil, formulaire prérempli, note « réponds à mon email ». Parseur borné et testé ; variable non remplie = page générique.
- Revue design-superpowers L2 (3 P1 corrigés) et audit de conversion. Validation : 28 tests submit, types, build production avec prérendu, contrôle visuel desktop et mobile 375 px. Voir SUBMIT_REDESIGN_2026-10-14.md.
## 14 octobre 2026 — Accessibilité des filtres et scénarios hérités remis à jour

- Trois anciens tests visaient un menu de carte, un filtre catégorie et un panneau stacks remplacés. Ils couvrent maintenant les contrôles actuels : tabulation réelle vers l’enregistrement d’une carte, ajout unique persistant, ouverture des filtres, choix au clavier, réouverture, Escape, fermeture mobile et restitution du focus. Matrice FR/EN à 390/1440 px, aucune assertion Axe abaissée ni test ignoré.
- La recette actualisée a reproduit deux violations sérieuses `aria-dialog-name` sur les panneaux outils/stacks. Les PopoverContent reçoivent désormais un nom accessible repris du titre existant, traduit par l’appelant dans CatalogToolbar. Deux attributs ARIA ajoutés ; aucun nouveau texte visible ni CSS.
- Suite Chromium de 21 scénarios ajoutée à la CI ; traces d’échec dans a11y-test-results, conservées par le téléversement d’artefacts existant.
- Validation sur le lot avant intégration de la nouvelle recherche distante : 346 tests applicatifs, types app/Node/API et build production avec contrôles SEO/équivalence/budgets PASS ; 21 scénarios sur serveur dev puis 21 sur HTML produit PASS (1,1 min), dont tabulation et visibilité des actions. Contre-revue sans problème actionable. Recherche distante conservée par rebase sur b775b72905 ; recette intégrée rejouée : 21 contrôles Chromium (47 s), 346 tests app et types PASS. Le build et les vérifications de l’ensemble intégré sont rejoués par la CI de publication.
- Recette publique complémentaire : 21 scénarios rejoués deux fois, 42/42 PASS en 2,3 min. Une alerte ponctuelle à 4,44:1 provenait de l’opacité pendant l’entrée animée de la recherche : couleur réelle rgb(111,111,104), opacité stabilisée à 1 après 335 ms. Le test attend désormais les promesses de fin des animations finies, sans délai fixe ni assouplissement des règles Axe. Contre-épreuve en navigateur isolé : un vrai contraste insuffisant injecté reste détecté. Contre-revue de cette attente sans problème actionable.
- La CI de l’ensemble intégré sur 4b32a465c0 (recherche et soumission conservées) et son déploiement Vercel sont réussis. La stabilisation ultérieure ne modifie que le test de recherche et ce compte rendu.
- Roadmap et support R9 actualisés : les trois scénarios hérités sont repris. Cela ne clôture pas l’accessibilité exhaustive, WebKit ou les essais avec de vraies personnes ; R5/R6 et migration restent différés.

## 13 octobre 2026 — Premier clic fiable après hydratation et préparation R9

- Obstacle reproduit deux fois sur une fiche publique : un clic sur Ajouter peut précéder le chargement du code de ToolDetailPage et ne rien enregistrer. PinToolButton reste désactivé dans le HTML prérendu et pendant le premier rendu d’hydratation ; il devient actif après montage des handlers. Aucun nouveau texte, style ou changement de catalogue.
- Régression unitaire RED avant correction puis GREEN : même bouton conservé, aucune erreur récupérable d’hydratation, premier clic enregistré une fois. Nouvelle recette sur HTML généré : scripts bloqués, CTA visible mais inactif, activation après libération, enregistrement persistant et retour au même outil.
- Échec CI distinct : une assertion ancienne interdisait tout `$0` sur la page, alors que le budget publié expose maintenant les outils gratuits/freemium. Test recentré sur le retrait de l’identifiant invalide, la conservation de Figma et son statut freemium. Garde undefined/null maintenue ; les tests unitaires conservent l’interdiction de zéro pour un coût inconnu. Fixture consentement Ma Stack alignée sur le JSON daté existant.
- Validation locale : 346 tests app, 144 Ma Stack, types app/Node/API, build production et ses contrôles SEO/équivalence/budgets PASS ; 26 parcours sur dev et 26 sur HTML de production, 57 hydratations PASS (5 min). Contre-revue du correctif sans problème actionable.
- Accessibilité ciblée : sept scénarios publics PASS. Tests de recherche alignés sur le bouton visible, le dialogue Recherche globale et sa fermeture actuelle ; consentement préalable explicitement choisi. Trois scénarios hérités de menus/filtres restent à reprendre, aucune certification de la suite exhaustive R8.
- [Support R9 prêt](R9_RECETTE_UTILISATEURS.md) et roadmap actualisée : essais avec de vraies personnes différés à la demande du propriétaire ; aucun résultat utilisateur inventé. R5/R6 catalogue et couverture exhaustive restent différés. Nouvelle CI à contrôler après publication.

## 2026-10-13 — GA4 Consent Mode avancé

Sur demande explicite, chargement GA4 en état refusé pour signaux limités sans cookies, puis cookies/événements détaillés après accord. Refus/retrait, expiration et onglets synchronisés ; URL et référents minimisés ; publicité désactivée. Texte FR/EN explicite. Aucune exemption CNIL ni éligibilité à la modélisation prétendue. Voir GA4_ADVANCED_CONSENT_2026-10-13.md. Validation : 345 tests sur main à jour, types application, 12 tests navigateur et vrai SDK Google.

## 13 octobre 2026 — Captures de recette portables en CI

- La première CI du fil échouait sur les chemins de capture macOS `/private/tmp`, indisponibles sur Linux. Les trois suites Ma Stack utilisent désormais `test.info().outputPath()` ; captures conservées dans les artefacts Playwright, sans modifier ni affaiblir les assertions.
- Produit inchangé ; le déploiement initial et onze parcours publics FR/EN sont réussis. Nouvelle CI déclenchée après validation des vingt-six parcours avec les chemins portables.

## 2026-10-13 — Ma Stack : prix attestés des fiches réutilisés dans le budget

- `pickNativePrice` conserve la priorité des plans structurés et utilise ensuite le relevé daté déjà utilisé par les fiches (`nativePrices.ts`, généré depuis `pricing_truth.csv`). Le statut d’offre gratuite de ce relevé est également conservé : Claude et Perplexity sont freemium, comptés gratuits jusqu’à déclaration payante, puis leur tarif natif alimente le budget.
- Générateur enrichi avec période mensuelle explicite et présence d’offre gratuite. Les périodes inconnues, annuelles et achats uniques du relevé sont exclus du repli mensuel ; les plans canoniques annuels restent mensualisés par le calcul existant. Aucun montant ni source tarifaire édité, aucune extraction de prix depuis le texte ou la valeur normalisée EUR.
- Les tarifs non publics, sur devis, canoniques à achat unique ou dans une devise non prise en charge ne sont pas remplacés par un ancien relevé. Les coûts personnels déclarés restent prioritaires.
- Recette : 302 tests applicatifs, TypeScript, build production complet et quatre parcours Chromium FR/EN à 390/1440 px PASS, déclaration payante et persistance après rechargement incluses. Tests des données réelles Claude/Perplexity, priorité des plans, annualisation, absence de source et génération de relevés ; comparaison des 41 relevés avant/après : montants, devises et dates inchangés.
- Correctif local, non publié ; aucune migration du catalogue ni écriture serveur. La limite de lecture des prix signalée dans l’entrée précédente est corrigée.

## 2026-10-13 — Ma Stack : tous les outils visibles dans le budget

- Budget ouvert par outil ; suppression de la limite de six lignes et ajout des outils gratuits, freemium comptés gratuits et au coût inconnu. Chaque nom ouvre le détail existant pour renseigner le coût ; les inconnus restent hors du total et affichent un tiret.
- Calcul, tarifs catalogue et persistance inchangés. Répartition par domaines conservée.
- Recette : 102 tests Ma Stack, 294 tests applicatifs, TypeScript, build production complet et quatre parcours Chromium FR/EN à 390/1440 px PASS ; vérification visuelle des captures et ouverture des détails. Délais d’attente transitoires dans SearchGuideNavigation, useToolBySlug et HostPage pendant le build : suite complète rejouée avec un seul worker, 294/294 PASS.
- Limite identifiée : Ma Stack lit les plans de comparaison structurés de `pricing_v5.plans`, tandis que les fiches utilisent aussi le relevé `nativePrices.ts`. Claude et Perplexity peuvent donc être non calculables dans Ma Stack malgré des tarifs présents ailleurs ; aucune modification ni reconstruction de prix dans ce correctif.
- Correctif local, non publié ; travaux préexistants catégories/catalogue préservés.

## 13 octobre 2026 — Fil de découverte autour de toute la stack

- Entrée « Explorer autour de ma stack » dans le hero, pour les outils utilisés ; activation du parcours stack existant, cartes visuelles, exploration et enregistrement dans les collections.
- Sources conservées dans l'historique pendant la visite : enregistrer une idée ne la supprime plus du fil ; filtres, recentrage et retour gardent le contexte. IDs/slugs résolus et dédoublonnés ; wishlist exclue des sources.
- Lien d'exploration d'un outil remonté sous la description de l'inspecteur, visible dès l'ouverture. Stack vide ou composée seulement d'idées à essayer : retour explicite à Ma Stack, aucun fil fictif.
- Validation de la livraison issue de main : 332 tests app, 132 Ma Stack, 29 SEO, types et build réussis ; 26 parcours FR/EN sur build production local réussis. Nouveaux parcours ajoutés à la CI. Fixtures de consentement alignées sur le format déjà publié ; position du bouton vérifiée après animation d’ouverture, sans scroll.
- Deux défauts reproduits avant correction (entrée absente, carte supprimée après ajout). Contre-revue favorable du changement ; livraison préparée sur une branche issue du main distant, sans lots catalogue R6 différés.

## 13 octobre 2026 — Parcours Ma Stack → Explorer → ajout → retour

- Absence d'accès Explorer depuis l'inspecteur reproduite en navigateur ; lien contextuel ajouté dans StackToolSheet, avec les styles existants et l'état de retour prévu par Explorer. Aucun nouveau composant ni CSS.
- Perte de focus après retour et fermeture reproduite FR/EN ; carte d'origine mémorisée, focus restauré après fermeture effective de la feuille. Accès fiche, site officiel et retrait conservés.
- Quatre parcours complets FR/EN à 390/1440 px : ajout, création de collection, retour au même inspecteur, fermeture/focus et rechargement. Avec les quinze parcours Ma Stack existants : **19/19 production locale en 30,5 s sur la branche de travail initiale**. 385 tests applicatifs, 144 Ma Stack, types et build final réussis. Contre-revue du lien sans défaut produit ; sondes corrigées pour conserver l'identité de la carte et contrôler collection/focus.
- Captures locales : `/private/tmp/stack-explorer-inspector-fr-390.png`, `/private/tmp/stack-explorer-inspector-en-1440.png`. [Protocole de cinq essais dans la roadmap existante](MA_STACK_ROADMAP.md#protocole-court-pour-cinq-essais-utilisateurs). Aucun essai utilisateur réel revendiqué, aucune certification de pertinence éditoriale des suggestions.
- Catalogue, tarifs source et fichiers publics inchangés ; R5/R6 éditoriaux restent différés. Correctif local pour revue, non poussé.

## 2026-10-13 — GA4 : endpoint régional débloqué dans la CSP

- Diagnostic en production après retour utilisateur : la balise consentie et page_view existaient, mais connect-src bloquait region1.google-analytics.com. Le correctif du 12 octobre est déployé READY et la CI est verte ; la recette simulée ne contrôlait pas cette frontière réseau réelle.
- Seule l’autorisation connect-src Google Analytics devient https://*.google-analytics.com. Test Chromium de la vraie CSP : échec régional avant correction, trois cas PASS après (region1/www autorisés, domaine imposteur bloqué).
- CSP candidate sur le site réel : zéro collecte avant accord, puis HTTP 204 pour les page_view des deux propriétés DL5MJKQ3JE et PQPPPH19MH. Le tag distant distribue aux deux flux ; l’écart de propriété ne suffit pas à expliquer l’absence de statistiques.
- Publication ciblée au correctif CSP, son test et sa documentation ; autres directives de sécurité et travaux locaux préservés.

## 2026-10-12 — GA4 : pages vues après consentement et choix modifiable

- Correction de la page d’arrivée perdue après acceptation tardive et des événements antérieurs à la configuration du tag sur connexion lente ; émission après chargement, page courante et déduplication des effets initiaux. Aucune action antérieure au consentement rejouée.
- Choix versionné/horodaté, expiration six mois, anciens choix sans date redemandés. Footer FR/EN « Préférences cookies », boutons équivalents, retrait avec suppression des cookies GA accessibles et rechargement, synchronisation multi-onglets et repli de session si stockage non inscriptible. Décision la plus récente prioritaire ; refus prioritaire à date égale.
- Politique de confidentialité corrigée : GA4 après accord, DataFast/Vercel indépendants déjà présents ; suppression de la promesse générale d’anonymisation. Aucun passage au Consent Mode avancé ni nouvelle mesure sans consentement.
- Session GA4 contrôlée : le site utilise G-DL5MJKQ3JE dans la propriété historique tooltrim.io, distincte de la nouvelle propriété ToolTrim / G-PQPPPH19MH. Sur le flux actif, suivi automatique de l’historique désactivé, sauvegardé après autorisation explicite et relu pour éviter les doubles pages vues.
- Recette : 291 tests app, types et build production complets PASS ; neuf parcours Chromium sur l’artefact production, services de mesure simulés. Relecture indépendante sans point bloquant. Détails et limites : `docs/ANALYTICS_CONSENT_2026-10-12.md`. Intégration isolée sur le main actuel : 332 tests app, types/build complets et neuf parcours Chromium PASS ; nouveau footer et dégagement de scroll préservés. Publication ciblée sur main autorisée. Catégories/catalogue et autres travaux préexistants préservés.

## 12 octobre 2026 — Explorer : passe design avant push

- Typographie du bloc Explorer alignée sur les tokens canoniques existants, sans échelle locale. Noms sur deux lignes, raisons lisibles et rythme de carte stable en grille ; colonne unique mobile compacte.
- Suppression du paragraphe explicatif, du surtitre de catégorie répété et de la mention de classement. Les raisons propres à chaque carte sont conservées, sans modification du catalogue ni des scores.
- Cibles de 44 px, focus opaques, ajout sans ombre ni déplacement au survol ; lien de fiche non comprimé sur tablette. Débordement d’objectif à 320 px reproduit FR/EN, corrigé par une largeur complète sous le retour et couvert par deux parcours.
- Ajout de carte visible en permanence après un blocage intermittent établi lors de la recette. Build, types, intégrité et diff PASS ; 10/10 parcours de production PASS en 20,3 s, ajout testé sans survol préalable.
- Rapport et captures : `docs/R5_DESIGN_REVIEW_2026-10-10.md`. Lot local non publié, R5 éditorial toujours ouvert.

## 9 octobre 2026 — R5 : contre-revue technique et éditoriale

- Contre-revues indépendantes du code et des promesses, échecs reproduits avant correction ; rapport `docs/R5_SECOND_PASS_2026-10-09.md`.
- Parent/enfant de suite prioritaire ; plugin distingué d’un rattachement ; bundles connus non assimilés aux apps. Neuf restrictions temporaires de promesse, sans mutation catalogue ; les comparaisons à vérifier ne sont plus promues par la diversification.
- Angle URL combiné à la catégorie sur les routes outils, affiché et effaçable ; reset complet conservant la destination. Objectifs et moteur hors pilote conservés.
- Type bundle aligné avec le catalogue existant ; commande d’intégrité et seuil éditorial explicite ajoutés. Jugements et ancienne preuve conservés.
- 325 tests applicatifs, 132 Ma Stack, 29 SEO, types app/Node/API et 8 recettes dev PASS. Build production et 8/8 recettes sur preview production PASS ; clôture documentaire le 10 octobre 2026, résultats consignés dans les preuves.
- Qualité ouverte : 126/198 crédibles top8, 42 places manquantes sur240 ; aucune réserve critique de promesse actuellement classée top4, identités API/app inconnues conservées. Non publié.

## 9 octobre 2026 — R5 : audit des relations Explorer

- Pilote reproductible de 30 sources, catalogue visible stable ; baseline et appréciations indépendantes conservées dans `docs/proofs/explorer-r5-2026-10-09/`.
- Activation bornée aux 30 routes sources auditées ; 1 210 sources hors pilote et multi-source identiques à la baseline. Objectifs et exploration de sélection conservent la politique antérieure.
- Garde-fous : hôte pour extensions, suite distincte, liens déclarés corroborés, comparaisons à vérifier et refus des tags trop génériques. Aucune modification des faits catalogue.
- Contrôle SEO : Discord et Microsoft Teams exigés autour de Slack ; trois autres destinations minimum ailleurs, autoliens exclus. Le premier build global a échoué, extension hors pilote retirée.
- Justifications d’usage visibles FR/EN sur le pilote ; libellés de fonctionnalités existants mutualisés, routes et collections conservées.
- Relecture indépendante et corrections testées avant/après. Recette Chromium FR/EN 390/1440 px, navigation, ajout/destination, persistance et SEO personnel.
- Contrôles techniques : 310 tests applicatifs, 117 Ma Stack, 25 SEO, types app/Node/API et build production complet PASS.
- Validation éditoriale non acquise : 127/198 crédibles dans le top 8 ; 42 slots manquants, cas partiels et API/app laissés ouverts. Rapport : `docs/R5_EXPLORER_AUDIT_2026-10-09.md`. Non publié.

## 9 octobre 2026 — R4 : coûts et recoupements Ma Stack

- Audit du calcul et des sources sur la version main `c42d137826`, dans un worktree isolé.
- FR/EN : estimation de coût, montant des recoupements à examiner et baisse estimée du budget ; aucun libellé de dépense dupliquée prouvée. Alignement hero/liste/inspecteur/comparatif/toast/footer.
- Explication du calcul et du fait que retirer un outil ne résilie pas son abonnement. Calculs et stockage inchangés.
- 99 tests Ma Stack, 23 contrats SEO, build production complet PASS, recette Chromium FR/EN 390/1440 px avec retrait/annulation/persistance, sans débordement ni erreur JS. Preuves : `docs/proofs/ma-stack-r4-2026-10-09/runtime.json`. Revue indépendante : deux surfaces inspecteur corrigées.
- Compréhension utilisateur à observer ; renouvellement Redis encore à faire ; paiement réel exclu par le propriétaire.

## 2026-10-10 : audit guides FR-only et traduction manquante

- Listing des guides français sans équivalent anglais : sur 11 candidats détectés par slug, 10 avaient déjà une traduction via `GUIDE_SLUG_ALTERNATES` (faux positifs). Un seul guide réellement sans traduction : `plateforme-ecommerce-solo-petite-equipe-produits-physiques`.
- Traduction publiée (`ecommerce-platform-solo-small-team-physical-products-2026` dans `posts-en.json`), paire ajoutée dans les 3 tables hreflang (`src/App.tsx`, `src/lib/seo.ts`, `vite.config.ts`), test `guideSlugMaps.spec.ts` au vert.
- Écart de prix repéré pendant la traduction : le catalogue donne Shopify Basic à 39 $/mois (facturation mensuelle), l'article FR affiche 27 €/mois (facturation annuelle, page Shopify localisée EU, vérifiée exacte). Les deux sont corrects mais sur des bases différentes. Prix USD annuels (29 $/79 $/299 $) recherchés et utilisés dans la version anglaise ; version française laissée en euros.
- `scripts/audit-guide-locale-parity.mjs` corrigé : il gardait sa propre mini-table de correspondance figée (une seule paire) au lieu de lire `GUIDE_SLUG_ALTERNATES`, et signalait donc à tort des guides déjà traduits comme « français seulement ». Lit maintenant la vraie table.
- `npm run build` validé : page EN prérendue, hreflang réciproque confirmé dans le HTML généré. 4 échecs de validation SEO préexistants et sans rapport (`explorer/around/cycles`, `gusto`, `red-giant-cosmo`, `stacks/ia-visuelle-tout-en-un`, « SSR root is unclosed ») signalés à part, pas corrigés ici.

## 2026-10-09 : navigation, revue design et corrections

- Revue design-superpowers (L2) de la barre latérale, du haut de page, de la barre du bas et du menu mobile, mesurée avec Playwright à 1440, 1024 et 390 px.
- Onglets du haut (Tous les outils, Gratuits, Payants) supprimés ; le filtre « Payant » du catalogue exclut désormais les outils avec plan gratuit (`isPaidOnly`, libellé « Payant uniquement »).
- Recherche : une seule porte visible (en haut) plus le raccourci, « Ctrl K » hors Mac ; dialogue de recherche et menu mobile au-dessus du bandeau cookies (z-index 1100).
- Barre repliée : page active distincte du survol. Menu mobile réduit aux sous-niveaux, préférences et « Soumettre ». « Ma stack » à contour partout.
- Haut de page aligné sur `--layout-content` / `--layout-gutter` ; libellés sous icône en 11 px ; icônes en 16/18/20 px via `size`.
- CSS `asv2-*` : 59 déclarations écrasées supprimées, 0 différence de style calculé sur 18 états.
- Recherche globale refaite (`SearchModal`) : guide avant la frappe (exemples, besoins, duels, stacks par objectif, stack de l'utilisateur), résultats groupés par type, champ en `combobox`. Duels et stacks partagés avec l'accueil (`src/data/homeComparisons.ts`, `src/data/goalStacks.ts`).
## 2026-10-09 — Métadonnées Creem réelles vérifiées sans paiement

- Session non payée autorisée avec deux métadonnées fictives ; lecture API 200, produit/mode/métadonnées conformes. Vérificateur serveur réel : rejet 400 de pending.
- Aucun paiement, email ou donnée client ; onglet fermé. Le retour après paiement terminé reste non exercé.
- Token maintenance privé préparé pour conservation par l'opérateur ; remplacement Vercel encore nécessaire, aucun changement distant ni déploiement.

## 2026-10-09 — Authentification API Creem vérifiée

- Clé locale fournie par le propriétaire : lecture d'un checkout fictif absent renvoie 404, contrôle avec clé invalide 401. Aucun secret affiché ni paiement/checkout créé.
- Recette de propagation des métadonnées en attente : création d'une session non payée refusée avant exécution par la revue automatique, autorisation explicite demandée.

## 2026-10-09 — Exploitation préparée et contrôle Creem borné

- Dossier privé de sauvegarde et snapshot initial du registre vide créés ; mode 700/600, ignorés par Git, aucune mutation production.
- Consignes manuelles de reprise, archivage, sauvegarde et incident préparées ; aucun cron ni copie cloud installés.
- Produit/encaissement/retour Creem reconfirmés sans modification. Accès API et métadonnées réelles encore non certifiés ; clé locale de lecture nécessaire.

## 2026-10-09 — Domaine et expéditeur Resend vérifiés

- Compte connecté : domaine tooltrim.com Verified, DKIM/SPF/MX d'envoi Verified, envoi activé. Clé récente avec Sending access, aucune extension des droits.
- Expéditeur interne contact@tooltrim.com confirmé par un email déjà Delivered. Aucun nouvel email ni modification de configuration.
- Preuve non sensible enregistrée ; nouveau handler non déployé et vérification réelle Creem/exploitation encore ouvertes.

## 2026-10-09 — Récupération Upstash et contrôle prestataires

- Export/restauration privés de reçus fictifs sur Upstash REST PASS : états, archives et réservation des checkouts préservés ; 16 appels, nettoyage complet, registre production inchangé.
- Clé Creem LIVE `checkouts:read` confirmée ; Resend nécessite la connexion au compte. La clé locale contrôlée est refusée, sans conclusion sur la clé Production.
- Compteur global Upstash relevé (302/500k, $0), sans extrapolation de capacité. Plan et procédure actualisés ; aucun déploiement.

## 2026-10-09 — Recette Upstash REST concurrente passée

- Jeton fourni directement par le propriétaire dans le fichier local privé, sans affichage ni ajout à Git.
- Recette distante PASS : 20 réservations simultanées, 20 prises de bail simultanées et transitions testées ; 68 requêtes REST.
- Nettoyage PASS, registre production vide et inchangé ; aucun email/paiement réel. Preuve dans `docs/proofs/submission-idempotency-2026-10-09/remote-rest-recipe.json`.
- Validation prestataires/exploitation encore ouverte ; aucun déploiement.

## 2026-10-09 — Recette Upstash isolée via CLI, REST concurrent restant

- Seconde base Free refusée par le fournisseur ; adaptation préactivation explicitement autorisée par le propriétaire. Aucun changement de facturation. Recette CLI sur données fictives PASS, nettoyage vérifié, registre client vide ; aucune opération email/paiement.
- 20 réservations distantes successives, conflits/baux/ambiguïté/suspension/archive/scan testés. Concurrence REST distante non revendiquée. Compteurs quota encore à zéro, capacité non calculée.
- Script de recette étendu, garde d’activation atomique et isolation testées : 178 API et script complet Redis local PASS. Transfert chiffré du token via sortie connecteur refusé automatiquement, non exécuté ; alternative CLI sans extraction.
- Fichier privé vide préparé pour permettre au propriétaire de renseigner le token hors chat ; recette REST et autres conditions de publication restent ouvertes. Aucun déploiement.

## 2026-10-09 — Clé Creem limitée configurée, produit conservé

- Après confirmation explicite : clé LIVE dédiée avec `checkouts:read` seulement, enregistrée Secret Production sous `CREEM_API_KEY`. Ni valeur imprimée ni ancienne clé Default modifiée.
- ID du produit existant identique au code ; retour `/submit?paid=1` inspecté et conservé, redirect applicatif préservant la query. Aucun checkout/produit ou déploiement modifié.
- Six variables serveur requises désormais présentes en Production ; recette distante, quota/sauvegarde/exploitation et propagation des métadonnées restent à vérifier. Configuration enregistrée sans prétendre à une activation complète.

## 2026-10-09 — Secret badge enregistré ; clé Creem manquante

- Création du secret de vérification badge autorisée et enregistrée Secret en Production, valeur non affichée. Le propriétaire confirme ne pas disposer encore de clé API Creem ; console ouverte pour connexion au compte du produit existant.
- Aucun produit/checkout, clé Creem ni déploiement modifié. Activation et recette restent ouvertes ; quatre nouvelles variables serveur enregistrées.

## 2026-10-09 — Variables Redis Production enregistrées

- Accès navigateur Vercel rétabli et autorisation explicite de transfert reçue. URL Redis, jeton REST lecture/écriture et secret maintenance indépendant enregistrés comme Secret en Production ; pas d’exposition des valeurs ni de connexion Preview à la base Production.
- Aucun redéploiement. Clé Creem serveur et secret badge encore manquants ; recette distante et exploitation manuelle/sauvegarde restent ouvertes. Secret maintenance irrévélable après sauvegarde : stockage opérateur/rotation à prévoir avant utilisation.

## 2026-10-09 — Base Upstash Free créée, raccordement en attente

- Après connexion du propriétaire : création de `tooltrim-submissions` dans Personal, Francfort, Free $0/mois, persistance et éviction désactivée vérifiées. Aucun moyen de paiement ajouté ; quota visible 500k commandes/mois, sans capacité applicative extrapolée.
- Aucun token révélé, payload de demande enregistré, email/paiement ou déploiement. Vercel toujours refusé 403 et console non connectée ; configuration et recette distante restent ouvertes. Preuve d’accès et procédure actualisées.

## 2026-10-09 — Activation soumissions : contrôle des accès

- Suite demandée ; projet Vercel retrouvé, métadonnées des variables refusées 403 pour le scope du propriétaire. Consoles Upstash/Vercel non connectées ; pas de CLI disponible en repli. Aucune valeur de secret affichée.
- Modèle serveur vide `.env.submissions.example`, checklist de mise en service et preuve d’accès ajoutés. Pas de modification applicative ; aucune recette distante, création de base, modification de variable ou publication. Activation en attente des accès du propriétaire.

## 2026-10-09 — Soumissions : reçus Redis et reprises email, local

- Plan Upstash autorisé exécuté dans un worktree isolé : réservation atomique du checkout, demande et jobs persistés avant email, baux et clés stables, maintenance authentifiée. Aucun Supabase pour cette fonctionnalité ; traitement manuel par email conservé.
- Brouillons gratuits/payants complets, contenu exact tenté sauvegardé, reprise d’une acceptation après réponse perdue sans dépendre de Creem/badge disponibles. Notifications intermédiaires non bloquantes et bornées ; pas de création via la recherche seule.
- Relecture indépendante et corrections vérifiées ; 175 API avec Redis réel, 287 app, 23 SEO, 14 Chromium, types/build/diff PASS. Sitemap et balises de six pages identiques. CI prépare désormais Redis, sans exécution GitHub revendiquée.
- Non publié/non activé. Compte Free/éviction/quota, configuration réelle et sauvegarde distante/rétention restent à vérifier. [Bilan et décisions](BILAN_SOUMISSIONS_2026-10-09.md), [procédure](SOUMISSIONS_UPSTASH.md). Travail principal catégories/catalogue/médias/Stack préservé.

## 2026-10-09 — Plan soumissions Upstash, traitement email conservé

- Après choix explicite d'Upstash gratuit et instruction « ensuite », préparation du plan détaillé en quatre tâches : réservation atomique, brouillon/acceptation, envoi/reprise, recette/configuration.
- Redis limité aux demandes/reçus ; aucun appel Supabase pour cette fonctionnalité, pas de back-office ni de polling ajouté. Rétention personnelle 90 jours proposée, preuve de consommation sans TTL ; erreurs ambiguës Resend après 24 heures traitées manuellement.
- Plan à relire et méthode native recommandée avant implémentation. Aucun code produit, création de service, secret lu ou déploiement dans cette étape documentaire. Diff sans erreur ; aucune nouvelle recette applicative revendiquée.

## 2026-10-09 — Badge gratuit imposé côté serveur ; suite sans Supabase

- `api/contact.ts` déduit l'obligation du badge de la soumission et du paiement strictement vérifié, au lieu du flag client `badgeReview`. URL, jeton et relecture du badge requis pour toute demande gratuite ; contacts généraux et demandes payantes vérifiées conservés.
- Sept tests négatifs reproduisent le bypass avant correction. Recette : 122 API, types, build production et cinq parcours Chromium simulés PASS ; suite app actuelle 284/54 incluant six tests hors périmètre. Relecture indépendante sans point restant.
- Contrainte explicite : cette fonctionnalité doit fonctionner sans Supabase. Contrat de consommation/déduplication révisé, proposition Redis gratuite hors Supabase, Upstash gratuit choisi pour préparation, traitement manuel par email conservé. Aucun nouveau compte, stockage, raccordement ou facturation activé.
- Local, non publié : configuration/retour Creem encore à attester ; anti-replay durable non implémenté. Catégories et travaux catalogue/médias/Stack préservés.

## 2026-10-09 — Creem : vérification serveur et conservation du brouillon, local

- Correctif autorisé, conservant produit/lien/embed Creem : métadonnées référence/URL, relecture serveur du checkout et contrôle indépendant avant emails payants. Flag `paid` seul refusé ; clé exclusivement serveur, erreurs prestataire récupérables.
- Brouillons persistés avant checkout, clés par référence pour plusieurs onglets, reçu de reprise conservé, suppression seulement après soumission acceptée. Reprise sans invitation à repayer ; anciens retours sans preuve orientés vers le reçu manuel.
- 113 API, 278 app (12 paiement), types et 23 SEO passent ; cinq scénarios Chromium simulés FR/EN sans erreur JS et sans paiement/email réel. Relecture indépendante et corrections de six points. Build/preuves dans CORRECTIF_CREEM_2026-10-09.md.
- Non publié : clé serveur, retour réel et propagation Creem à attester avant activation. Consommation atomique/doublons, remboursements et badge gratuit restent ouverts. Catégories/catalogue/médias locaux préservés.

## 2026-10-09 — R2 contre-audit backend, certification distante partielle

- Rapport local `CONTRE_AUDIT_BACKEND_2026-10-09.md` et preuves, sans modification applicative ni publication. Projet Supabase du JS public déclaré INACTIVE ; requête SELECT métadonnées expirée, source de trois Edge Functions indisponible. Advisors vide non assimilé à une certification.
- Quatre écarts reproduits avec Resend simulé : statut payé sans transaction attestée, badge évité par indicateur client, répétitions contact/progress sans déduplication des handlers. Aucun envoi réel.
- 16 tests maintenance passent sur deux handlers locaux ; déploiement non certifié. Configuration WAF Vercel inaccessible 403 ; pas de présomption de règle absente.
- Roadmap R2/R3 actualisée ; cible/protections manuelles à confirmer. Reprise de service et correctifs R2a–R2c non exécutés. Aucun secret lu, write DB ou appel de seed.

## 2026-10-09 — R0/R1 publiés et clôturés

- Contrats API `13b631bc1d` publiés via `bb4bc7f94b`, puis retrait du SDK de types `4601f877cf` : les deux CI complètes et statuts Vercel réussissent.
- R1 : 104 entrées lock retirées, aucun ajout ni modification des versions conservées ; audit complet 15 → 9 (élevées 11 → 5), omit-dev 7 inchangé. Contrat Node/Vercel compatible, JS des trois handlers identique.
- Installation propre, 82 API, 266 app, 23 SEO, 99 Ma Stack, types/design/build/budgets et 56 hydratations CI en 5,2 min ; 13 162 HTML/80 JS/sitemap identiques. Relecture indépendante sans défaut.
- GET/OPTIONS publics des trois API identiques avant/après ; Notion FR/EN, sitemap et JS public identiques au build validé. Aucun email ni write catalogue. Détails internes Vercel inaccessibles (403) ; statut lié au commit et recette publique contrôlés.
- Roadmaps/statut et preuves de clôture actualisés. Catégories/catalogue/médias locaux exclus et préservés ; R2–R11 restent proposés.

## 2026-10-09 — État des lieux consolidé et roadmap par lots

- Historique technique confronté aux rapports et aux preuves : 13 lots recensés, statuts publié/local/proposé séparés. Main distant 7ee809e146, applicatif 88d7f5d7a5 ; contrats API 13b631bc1d toujours locaux.
- Gains isolés de taille, réseau, fiabilité et dépendances séparés ; audit npm actualisé 15/7, zéro critique. Aucun gain de vitesse, conversion ou classement revendiqué. API saine non mesurée, DNS encore en échec dans cet environnement uniquement.
- Roadmap proposée R0–R11 avec critères de sortie, dépendances, valeur et efforts relatifs ; backlog séparé. Contradictions du cap Ma Stack/coûts et libellé Payé en double rendues explicites.
- Document ETAT_DES_LIEUX_ET_ROADMAP_2026-10-09.md, preuves JSON, points d’entrée ROADMAP/MA_STACK_ROADMAP actualisés ; historiques conservés. Travail documentaire local, aucune publication ni modification applicative.

## 2026-10-09 — Précondition API du lot SDK

- Contrôle strict de api/**/*.ts et fixtures Node, inclus dans typecheck global. 82 contrats de handlers et badge helper, intégrés à verify:preprod et Preprod CI ; tests hors api/ pour éviter leur déploiement comme endpoints.
- Resend/DNS/fetch simulés, vrai code de validation/HMAC conservé ; aucune livraison réelle. Ancien typecheck ignorant une erreur API prouvé, nouveau contrôle la détecte ; quatre mutations de comportement détectées, sources restaurées.
- 266 tests applicatifs, 23 contrats SEO, tests API/types et build/budgets PASS ; 80 JS et sitemap identiques, 13 156 HTML identiques et six dates de génération seules actualisées. Relecture indépendante sans point restant. Rapport CONTRATS_API_2026-10-09.md et roadmap actualisés. Lot local non publié ; SDK, handlers et lockfile inchangés, travaux catégories/catalogue préservés.

## 2026-10-09 — React Router 7 publié et vérifié

- Commits audit/migration publiés, applicatif `88d7f5d7a5`, parité main confirmée. Vercel réussi et CI 37895367300 entièrement verte : 56 hydratations sans flake en 5,4 min ; rapport jusqu’au 16 octobre.
- Deux JS publics, quatre HTML fiche/tarifs FR/EN et sitemap identiques au build validé. Douze anciennes URL PASS. Recette publique : 55 passages directs + un retry affecté par une collision locale de traces Playwright ; scénario rejoué 3/3 sans retry avec sortie isolée, aucune erreur d’hydratation détectée. Incident et exit code initial conservés dans les preuves.
- Rapport et roadmap actualisés ; logs détaillés Vercel inaccessibles (403), statut et artefact vérifiés indépendamment. Modifications catégories/catalogue hors périmètre toujours préservées.

## 2026-10-09 — React Router 7 validé localement

- Version exacte 7.18.4, React 18 et mode déclaratif conservés. Avis npm Router retirés : 15 entrées complètes, 7 omit-dev ; chaînes SDK/Tailwind encore ouvertes.
- StaticRouter importé depuis la racine, anciens flags de tests retirés, alias Vitest aligné. Adaptateurs Link/NavLink avec discover="none" et 57 changements d’import seulement : surcoût initial de 14,24 MiB supprimé, budgets inchangés.
- 266 tests applicatifs, types, 23 contrats SEO, 99 tests Ma Stack, 30 parcours navigation/stack, 56 hydratations en 5,0 min, 20 comparaisons de rendu et build PASS. 13 162 HTML identiques hors hash JS, sitemap et données identiques ; relecture indépendante sans blocage.
- Rapport MIGRATION_REACT_ROUTER_2026-10-09.md, preuves JSON et roadmap actualisés. Lot local non publié ; refonte des catégories préservée et exclue sauf import de lien, travaux catalogue non suivis exclus.

## 2026-10-08 — Contre-audit des dépendances restantes

- Audit npm actualisé sur `4f6c857ed5` : 17 entrées complètes (11 high/6 moderate), 9 omit-dev, aucune critique. Paquets et lockfile inchangés ; pas de migration déclarée validée.
- Avis d’injection SSR Router non applicable au mode déclaratif constaté ; avis navigation encore ouvert. Cible 7.18.4 compatible React 18/Node 20, recette splats/anciennes URL/SSR/hydratation préparée.
- Chaînes Tailwind et SDK séparées ; SDK latest conserve undici 5.28.4. Trois imports SDK de types seulement, mais handlers API absents des typechecks explicites : contrôle API préalable requis au futur lot SDK.
- Rapport DEPENDANCES_RESIDUELLES_2026-10-08.md, audits/métadonnées/hash conservés, roadmap actualisée. Audit documentaire local ; travaux de catégories et catalogue exclus.

## 2026-10-08 — Projection navigateur publiée et vérifiée

- Commit applicatif `81f44da6e0` publié avec les deux commits de mesures/design. Vercel réussi ; SHA-256 du module public identique au build validé, 1 239 résumés.
- CI entièrement verte : 251 tests applicatifs, 23 contrats SEO, 99 tests Ma Stack, types/design/build et 56/56 hydratations en 5,5 min. Run 37796349909 ; rapport archivé jusqu’au 15 octobre.
- Recette publique 56/56 en 5,7 min et 14 captures fonctionnelles mobile/desktop PASS ; sélection conservée, aucune erreur JavaScript. Gain CDN gzip au même protocole : 17 595 octets, 4,99 %. Limite DNS Supabase inchangée dans l’environnement de mesure.
- Rapport et roadmaps actualisés, preuves machine ajoutées. Publication documentaire uniquement ; catégories et exports locaux exclus.

## 2026-10-08 — Index navigateur filtré avant transport

- Règle commune de 113 exclusions ; plugin Vite limité au build navigateur retire les 109 lignes déjà invisibles. Source complète/SSR et filtre défensif du hook conservés ; tous les champs des 1 239 résumés sont identiques.
- Gain réel : 100 976 octets décodés et 16 858 octets gzip (4,93 %). 13 162 HTML identiques hors noms hachés JS, sitemap et sources inchangés.
- 251 tests applicatifs, 23 contrats SEO, 99 tests Ma Stack, types, gate design, build/budgets, 56 hydratations et 20 comparaisons FR/EN mobile/desktop PASS. Relecture indépendante sans blocage.
- Rapport PROJECTION_INDEX_NAVIGATEUR_2026-10-08.md et preuves JSON ; roadmaps actualisées. Correctif local, publication à réaliser ; catégories et travaux catalogue non suivis exclus.

## 2026-10-08 — Matrice des résumés et prototype de transport

- Inventaire indépendant cartes/recherche/listings et stack/relations, complété par pages piliers/stacks éditoriales : descriptions bilingues, prix, taxonomies, médias, relations et sentinelles ont des consommateurs ; aucun champ retiré.
- Prototype de données uniquement : 109 lignes déjà exclues par le hook retirées du transport candidat, 1 239 sorties du mapper réel identiques octet pour octet. Simulation au même format : −101 057 octets décodés, gzip −16 879 (4,93 %), Brotli q5 −12 354 (4,44 %). Aucun gain CDN ou interaction encore annoncé.
- Les listes hook/build contiennent les mêmes 113 exclusions, dont 109 présentes dans l'index actuel. Premier correctif cadré : projection navigateur dérivée, index source complet conservé pour les générateurs, filtre défensif du hook conservé.
- Rapport MATRICE_RESUMES_CATALOGUE_2026-10-08.md, sonde jetable et preuve JSON ; roadmaps actualisées. Le module candidat reste local et n'est consommé par aucun import ; aucune recette navigateur du correctif ni déploiement déclaré.

## 2026-10-08 — Chargement catalogue mesuré, prochain lot cadré

- 34 captures publiques Chromium : cinq parcours × desktop/mobile CPU ×4 × trois passages, plus quatre renavigations avec cache. Chronométrage monotone, une navigation document par parcours, sélections fictives conservées, aucune erreur pageerror.
- Index de 1 348 résumés : ~335 ko transférés / 1 520 530 octets décodés sur tous les parcours froids ; zéro transfert avec cache. Aucun chunk tools_v4 chargé ; inspecteur Figma : un shard ~58 ko.
- Appels Supabase en échec DNS dans l'environnement de mesure : performance API saine inconnue, limites documentées. Prochain lot : matrice des consommateurs, puis canary d'une projection minimale dérivée du catalogue commun, sans suppression de faits.
- Sonde reproductible scripts/measure-catalog-loading.mjs, résumé JSON, rapport CHARGEMENT_CATALOGUE_2026-10-08.md et roadmaps actualisées. Aucun changement applicatif ni de catalogue ; travaux locaux distincts exclus.
- Première CI du lot précédent confirmée : 56/56 en 5 min 28 s, rapport hydration-report archivé sept jours et Vercel terminé ; preuve Actions ajoutée aux roadmaps.

## 2026-10-08 — Recette d'hydratation automatisée en CI

- Preprod CI déclenché aussi sur main ; gates existants conservés, Chromium installé après build puis 56 scénarios sur HTML généré. Permissions contents:read.
- Rapport HTML/traces conservés sept jours ; plafond suite 10 minutes/job 30, un worker, cinq échecs maximum et flakes bloquants malgré les retries existants.
- reducedMotion placé dans contextOptions ; configurations Playwright ajoutées au typecheck node. Rapport et traces produits sur une vraie divergence volontaire d'une copie du HTML, ensuite restaurée.
- 56/56 scénarios locaux CI en 4,8 minutes, 249 tests applicatifs et types PASS ; première exécution Actions à contrôler après push. Documentation HYDRATATION_CI_2026-10-08.md et roadmaps mises à jour. Aucun changement applicatif.

## 2026-10-08 — Gate design rétabli sans hausse de baseline

- Huit couleurs et dix-huit rayons CSS de Ma Stack passent aux tokens à valeurs conservées ; deux styles statiques GuideCardEditorial déplacés dans les classes ec. Styles d'animation dynamiques conservés.
- Baseline et validateur inchangés : gate PASS à 137 couleurs CSS, 223 rayons et 125 styles inline. 249 tests applicatifs, 23 contrats SEO, types, build et 30 parcours navigateur PASS.
- Douze vues FR/EN mobile/desktop : styles calculés et géométrie identiques, dix PNG identiques et écarts de 11/34 pixels sur les deux autres. Texte/métadonnées/JSON-LD de 13 162 pages et sitemap conservés.
- Rapport GATE_DESIGN_2026-10-08.md ; roadmaps actualisées, catégories locales et exports exclus.

## 2026-10-08 — Roadmaps actualisées après la revue technique

- ROADMAP.md : suivi actif, lots déployés et preuves, poids actuel, priorités ordonnées et critères de sortie ; ancienne ligne de bundle monolithique corrigée.
- MA_STACK_ROADMAP.md : checkpoint de juillet identifié comme historique, état hydratation/persistance et couverture CI remis à jour ; prochains travaux reliés au suivi transversal.
- Suite proposée : dette du gate design, recette navigateur automatisée, cadrage du chargement catalogue ; dépendances résiduelles dans un lot séparé. Aucun changement applicatif.

## 2026-10-08 — Projection ciblée du bootstrap outil

- Sept champs historiques audités retirés uniquement de __SSR_TOOL__ ; copie de l'objet, sources catalogue et données utiles FR/EN intactes.
- Gain exact 5 861 952 octets (5,59 MiB) sur 9 904 documents. Artefact 824,9 MiB / HTML 713,2 MiB ; budgets abaissés de 5 MiB à 831/716 MiB, ancien HTML rejeté.
- 13 162 HTML identiques hors payload projeté, sitemap et sources inchangés ; 249 tests applicatifs, 23 contrats SEO, types, build et 56 parcours FR/EN avec onglets secondaires PASS. Relecture indépendante sans anomalie.
- Rapport PROJECTION_BOOTSTRAP_2026-10-08.md ; catégories locales et exports non suivis exclus.

## 2026-10-08 — Hydratation avec Ma Stack enregistrée

- useSyncExternalStore remplace les initialiseurs synchrones de localStorage : snapshot serveur stable au premier rendu, puis restauration des choix locaux sans modification de format.
- Régressions rouge/vert, 249 tests applicatifs, 99 Ma Stack, 22 contrats SEO, TypeScript et build PASS ; 56 parcours FR/EN sur HTML généré, avec choix sauvegardés, navigation et rechargement.
- Serveur QA : fallback des routes SPA ; tests Ma Stack alignés sur le libellé actuel et le rafraîchissement effectif du catalogue. HTML équivalent sur quatre pages hors hash du bundle, sitemap identique ; budgets inchangés.
- Rapport CORRECTIF_HYDRATATION_STACK_2026-10-08.md. Catégories locales et données non suivies exclues.

## 2026-10-08 — Correction de la parité d'hydratation EN

- Publication `244d7a9d52` vérifiée : quatre HTML publics identiques à l'artefact, robots/sitemap 200, 28 parcours FR/EN en production PASS après attente d'un effet de montage neutre avant les clics. Cas distinct repéré avec outil déjà épinglé dans localStorage : initialisation synchrone de useStackPins différente du SSR ; priorité suivante, non corrigée dans ce lot.
- Bootstrap des fiches EN : conservation des champs FR qui pilotent affichage, statut gratuit/payant et score historique ; projection FR inchangée. Notion EN ne perd plus son sous-titre à l'hydratation.
- Régression rouge avant correction, puis 28 parcours Chromium sur HTML prérendu réel PASS ; navigation React vers un autre onglet sans rechargement du document. Configuration Playwright et serveur locaux dédiés, commande `npm run test:e2e:hydration` après build.
- Parité déterministe de 56 routes FR/EN PASS ; contenu et SEO équivalents sur quatre pages de référence. 248 tests applicatifs, 22 contrats SEO/compactage, TypeScript et build PASS.
- Artefact 830,4 MiB / HTML 718,8 MiB : 9,8 MiB nécessaires rétablis, budgets inchangés PASS ; compactage toujours 24,62 MiB. Rapport CORRECTIF_HYDRATATION_EN_2026-10-08.md. Aucun retrait des champs historiques candidats, aucun changement du catalogue ou des styles.

## 2026-10-08 — Recette de publication du compactage et audit d'hydratation

- Intégration de 25 commits main de Ma stack avant publication ; 248 tests applicatifs, 98 tests Ma stack, 22 fixtures SEO/compactage, TypeScript et build PASS. Régression multi-onglets alignée sur les libellés d'abonnement introduits par main ; assertions de synchronisation conservées, 15/15 parcours sur HTML prérendu réel PASS.
- Complément de recette : Vite preview ne servait pas le HTML spécifique sur certaines URL propres. Le serveur de vérification temporaire sert les fichiers réellement générés ; documentation corrigée pour ne pas assimiler la recette SPA à une preuve d'hydratation SSR sans erreur.
- Audit du bootstrap : 76,62 MiB au total, dont 67,82 MiB pour les outils ; sept champs historiques candidats, gain marginal 5,59 MiB, aucune lecture sur 42 routes FR/EN. Aucune suppression appliquée.
- Défaut préexistant reproduit en production avant publication : hydratation Notion EN #418/#422 ; restauration des champs FR du bootstrap EN rétablit exactement le rendu serveur. Priorité à cette parité avant toute réduction des champs localisés. Audit détaillé dans AUDIT_HYDRATATION_2026-10-08.md.
- Gate design toujours en échec sur la dette introduite par main (+8 couleurs CSS, +18 rayons, +2 styles inline) ; fichiers analysés identiques à main, aucune nouvelle dette du compactage et aucune hausse de baseline.

## 2026-10-08 — Compactage HTML avec équivalence SEO et hydratation

- Nouvelle étape du build : retrait de neuf commentaires documentaires connus du head, compactage du JSON-LD à valeurs identiques, retrait des espaces entre enfants directs du head. Corps HTML, scripts/styles, commentaires de vérification et marqueurs React conservés.
- Contrôle d'équivalence de l'arbre HTML avant chaque écriture : 13 162 documents PASS. Les 13 137 URL du sitemap et tous les fichiers hors HTML sont identiques au build précédent.
- Gain mesuré : 24,62 MiB ; artefact 845,2 → 820,6 MiB, HTML 733,6 → 709,0 MiB. Budgets total/HTML abaissés de 24 MiB ; ancien artefact rejeté, nouveau accepté.
- Parse5 7.3.0 déjà présent devient une dépendance directe du build. Six tests de compactage ajoutés au contrat SEO CI ; test rouge avant implémentation, vert après.
- Recette : 243 tests applicatifs, 22 fixtures SEO/compactage, TypeScript, build et audit Explorer PASS ; 15/15 régressions Chromium, quatre pages sans JavaScript puis sans erreur d'hydratation. Relecture indépendante sans anomalie. Rapport COMPACTAGE_HTML_2026-10-08.md ; refonte catégories et données régénérées exclues, aucun push ni déploiement de ce lot.

## 2026-10-08 — Correctifs ciblés des dépendances

- Audit omit-dev : 25 → 9 entrées ; audit complet : 53 → 17, trois entrées critiques → zéro. Restes et portée documentés dans DEPENDANCES_SECURITE_2026-10-08.md.
- DOMPurify, React Router 6, Vite 6/plugins, PostCSS et dépendances indirectes corrigés ; Vitest 4.1.11 et SDK Vercel 5.10.2. React 18 et Tailwind 3 conservés.
- tsx et parseur de routage explicités ; trois overrides de même branche pour dépendances verrouillées. Types Node explicites sans retirer les contrôles stricts.
- Installation npm ci, 243 tests, typecheck app/node, 16 contrats SEO, 93 tests Ma stack, build isolé et 15 scénarios Chromium PASS ; 6/6 régressions avec démarrage automatique de Vite 6. Refonte catégories et données régénérées exclues.

## 2026-10-08 — Correction du routage de publication

- Premier déploiement rejeté par Vercel : groupe capturant imbriqué dans la règle de cache immutable. Le lookahead utilise désormais une alternative sans groupe capturant interne.
- Régression permanente : toutes les sources headers/redirects/rewrites sont compilées par path-to-regexp, fourni par @vercel/node ; les tests de cache utilisent ce même parseur au lieu de RegExp seul. Test rouge avant correction, vert après.

## 2026-10-08 — Publication des corrections de revue technique

- Intégration des trois commits main distants (cartes Ma stack, indicateur neutre et guide e-commerce) avant publication des deux commits d'audit.
- Styles distants : couleur de repli et quatre rayons de cartes extraits en tokens nommés à valeurs identiques ; baseline de dette inchangée.
- Recette sur la version fusionnée : tests applicatifs, TypeScript app/node, contrats SEO, gate design, build production et régressions navigateur vérifiés avant push.
- Refonte locale CategoriesIndexPage et fichiers non suivis exclus de la publication.

## 2026-10-07 — Points 2 et 3 de la revue technique Superpowers

- CI réalignée sur les suites conservées ; typecheck explicite application/configuration Vite, diagnostics corrigés sans retirer les options strictes.
- SSR obligatoire : renderers requis, exceptions bloquantes, contrôle du root et d'un H1 sur le sitemap et les autres HTML indexables. Mentions légales, conditions et Ma stack prérendues ; titres markdown secondaires et guide facturation corrigés.
- Navigation depuis SSR : exemptions limitées à la fiche courante, hôtes avec fallback visible ; stacks absentes/erreurs terminent le chargement. Shards stacks revalidés comme les outils.
- Recherche guides : clés stables langue/slug et navigation cohérente avec les résultats Orama ; catalogue guides disponible après une fiche SSR.
- Alternatives distinguées des extensions ; plans/décisions synchronisés entre onglets et données persistées invalides filtrées individuellement.
- Baseline design recalée sur la dette existante, sans modification CSS ; fixture négative confirmant le rejet de nouvelle dette. Port Playwright 8080 explicite et serveur réutilisé désactivé.
- Validation du périmètre isolé : 242 tests applicatifs, 16 contrats SEO, 93 tests Ma stack, typecheck app/node et build PASS ; 15/15 régressions Chromium sur le build production local et 6/6 avec démarrage automatique de Vite. Détails et limites dans CORRECTIONS_TECHNIQUES_2026-10-07.md. Point 1 laissé au traitement manuel annoncé ; refonte CategoriesIndexPage et fichiers catalogue non suivis préservés. Aucun push ni déploiement.

## 2026-10-07 — Revue technique Superpowers et corrections locales

- Audit architecture, sécurité/backend, livraison/SEO/recherche et dépendances : rapport REVUE_TECHNIQUE_2026-10-07.md, preuves sous output/tooltrim-technical-review-2026-10-07.
- Comparatifs : prix natifs et périodes exactes, essai/devis/inconnu séparés de gratuit, descriptions et sections ChatGPT/Claude alignées sur le guide web existant.
- Ma stack : budgets inconnus/partiels explicites, devise des économies persistée, anciennes décisions conservées sans montant deviné ; aucune économie de remplacement avec prix inconnu.
- useToolPair : restauration SSR et garde d’identité lors de navigation, réponse tardive ignorée.
- Deux fonctions de maintenance Supabase : POST et clé serveur requis avant accès privilégié. Correction locale, déploiement non réalisé.
- Validation : 218/218 tests unitaires, 9/9 régressions Chrome FR/EN, build production isolé PASS ; 2 478 fiches HTML avec un H1 et aucun root vide. TypeScript explicite : 38 diagnostics préexistants identiques ; lint ciblé zéro erreur/cinq warnings existants. Risques paiement, CI/SEO, données et dépendances conservés dans le rapport.
- Travaux préexistants CategoriesIndexPage et catalogue non suivis préservés ; aucune publication ni mutation DB.

## 2026-10-08 : Ma stack, feuille outil plus légère, « Modifier ce que je paie » en formulaire

- La feuille : plus d'air, filets fins, l'icône avec un halo à sa couleur, le coût en chiffre vedette (« Me coûte ») avec sa source en légende ; focus sur la feuille à l'ouverture ; au-dessus de la barre mobile.
- « Modifier ce que je paie » devient un formulaire : brouillon, aperçu « Nouveau coût », Annuler / Enregistrer ; fermer abandonne. Plans en liste façon réglages, places, montant réel avec sa devise (€, $, £) et sa période. L'interrupteur « Je paie » reste instantané.
- Mouvement sans saut, mesuré image par image : blocs qui s'ouvrent en hauteur (`Collapse`), chiffres qui changent en fondu (`ValueChange`), sélecteurs à pastille glissante (`Segmented`, aussi dans le budget), compteur de places qui défile, « non » secoué au minimum, coche qui se dessine, interrupteur qui s'étire, boutons qui s'enfoncent.

## 2026-10-08 : Ma stack, un coût juste

- Feuille outil : « Ajuster mon coût ». Plan du catalogue (montant natif), nombre de places pour un plan par utilisateur, ou montant réellement payé (mensuel ou annuel, devise affichée). Le choix prime sur l'offre d'entrée et nourrit total, anneau, payé en double ; « Revenir à l'offre d'entrée » annule. Montant saisi affiché exact.
- Note du budget : nombre de coûts ajustés, et invitation à saisir les prix non relevés.
- `monthlyFromChoice` testé (mensuel, annuel, places, plan forfaitaire, devise non gérée). Événements stack_cost_plan, stack_cost_custom, stack_cost_reset.
- Liste prioritaire de recherche de prix : 257 outils des Stacks sans prix vérifié (`research/batches/prix-ma-stack-prioritaires-2026-10-08.txt`).

## 2026-10-07 — Mesurer sa visibilité dans les réponses IA

- Nouveau guide FR/EN : méthode par panel de prompts, protocole répétable, distinction entre mentions, citations, impressions et conversions, avec limites explicites des scores GEO.
- Actualité vérifiée auprès de Google : rapports Search Console AI Search annoncés mondialement au 31 août 2026 ; rappel qu’aucun fichier spécial ni balisage dédié n’est nécessaire pour les fonctionnalités génératives Google.
- Liens internes vers GeoRankers et le guide sur la tarification IA ; média produit officiel GeoRankers, capacités attribuées à l’éditeur, sans promesse de visibilité ou résultat commercial.
- Sources officielles intégrées à l’article. Validation FR/EN, liens internes, SEO, prérendu et budgets PASS ; inclus dans la publication main du 7 octobre 2026.

## 2026-10-07 : Ma stack, de « Comparer » à la décision

- Chaque recoupement a « Décider » : menu ancré (garder l'un, l'autre quitte la stack ; garder les deux), sans décalage de mise en page. Cartes à structure fixe (outils, raison, pied avec le payé en double et les actions).
- Comparatifs : bandeau « Ma stack » après le verdict quand un outil est dans la stack (garder l'un, remplacer, garder), avec l'effet sur le budget ; rendu après montage, HTML prérendu inchangé.
- Suivi : décisions mémorisées (`useStackDecisions`), annulables ; « Déjà ≈ X €/mois en moins » ; paires gardées exclues du payé en double et des étiquettes, « Revoir » pour les rouvrir.
- Mesure des CTA et décisions (8 événements GA4, sans donnée personnelle, soumis au consentement).

## 2026-10-07 : Ma stack, ce que je paie et ce que je paie en double

- Fil conducteur de la page : combien je paie, et combien je paie en double. Ordre suivant la visite : hero, recoupements, budget, mes outils.
- Hero des pages Stack (pastille, titre, nuage de logos, coût le plus lourd au centre) avec trois chiffres : outils, coût mensuel, payé en double. Micro-barres façon Temps d'écran (outils et coût par domaine, part du coût en double), pastille au survol, pictos Iconoir.
- Budget (décisions du 7 oct.) : total converti en devise d'affichage au taux daté et affiché comme converti, exception limitée à Ma stack ; freemium à 0 sauf « Je paie ». Anneau par domaine ou par outil, zoom local par domaine, par outil d'office si un seul domaine est payant.
- Question freemium posée une fois : bandeau après le hero (« Aucun » ou « Indiquer lesquels »), fenêtre à interrupteurs, mémorisée par outil, rouverte depuis la note du budget.
- Recoupements chiffrés : quand les deux outils d'une paire sont payants, le moins cher est « payé en double » ; paires triées par ce montant, total sans double compte. Calcul partagé entre hero et section.
- Outil ouvert dans une feuille (droite sur ordinateur, bas sur mobile) : coût et interrupteur freemium sur place, usages, recoupements, fiche complète, retrait annulable.
- Mes outils : « Ajouter » et « Modifier » discrets ; mode Modifier façon écran d'accueil iOS (cartes qui frétillent, badge moins, Annuler). Sur mobile, liste compacte (page 25 % plus courte).
- Retirés : vue Cartes / Par usage, télescope, bandeau de bulles, widget freemium permanent, bouton d'ajout du hero. Composants inutilisés listés dans TODO.
- Tests : 191 vitest PASS ; E2E Ma stack 14/15 (l'échec restant attend un prix Supabase sur la carte, qui lit désormais les prix attestés ; noté dans TODO).

## 2026-10-07 — GeoRankers : contextualiser les référencements

- Ajout à la fiche FR/EN des annuaires cités sur la page officielle Recognition : Startup Fame, Dang AI, Fazier, Tool Pilot, Findly.tools, LaunchNest, Tools Cafe, Lifto, Launchstag et Product Hunt.
- Mention explicite que la liste est publiée par GeoRankers et ne vaut ni récompense ni évaluation indépendante du produit.
- Source consignée dans `research/georankers-2026-09-28.md`. Build de production et prérendu PASS ; inclus dans la publication main du 7 octobre 2026.

## 2026-10-07 — Seam UI : actualiser le positionnement et les preuves

- Fiche FR/EN actualisée depuis le site officiel : 15 modèles d'image et 16 modèles vidéo annoncés, lots jusqu'à dix images en parallèle, recettes, projets, versions et rôles d'équipe.
- Détail des connexions directes et de l'agrégateur Kie.ai, avec clés et facturation des modèles séparées de la licence à vie. Prix Indie 99 USD, Business 199 USD, Scale 249 USD recontrôlés ; essai de sept jours sans carte.
- Ajout de l'estimation éditeur (600 images/mois, 13 h contre 3 h) avec ses hypothèses et exclusions. Elle est explicitement signalée comme simulation commerciale, non mesurée indépendamment par ToolTrim.
- Scores inchangés ; leurs preuves FR/EN ont été actualisées. Aucun lien affilié fourni, lien et média officiel existants conservés.
- Sources : `research/seamui-2026-10-07.md`. Build de production, prérendu FR/EN, SEO et budgets PASS ; inclus dans la publication main du 7 octobre 2026.

## 2026-10-07 — My Best Resume : clarifier l'analyse et les options payantes

- Mise à jour FR/EN : analyse fondée sur le CV ou les informations fournis par la personne, points forts et manques, adaptation d'un brouillon à un poste cible.
- Distinction explicite entre le rapport des points forts gratuit et la génération/export du CV complet payants ; retrait de la formulation qui assimilait à tort ce rapport à un contrôle ATS.
- Précision : informations professionnelles non vérifiées indépendamment, aucun score ATS universel ni garantie d'embauche.
- Tarif officiel conservé : premier CV complet à 1,99 USD en achat unique, options complémentaires et abonnement facultatif distincts.
- Build de production, SEO et budgets PASS ; inclus dans la publication main du 7 octobre 2026.

## 2026-10-05 — Mon Stack V2 : territoires d’usage et Focus contextuel

- Audit des composants et des métadonnées réellement disponibles consigné dans `docs/MON_STACK_V2.md` ; conservation de CartPage, StackToolInspector, routes, ajout, hook et stockage V1.
- Map : territoires et sous-territoires déterministes issus des clusters spécifiques et besoins fonctionnels. La catégorie reste un repli neutre ; chaque outil conserve une seule position. Composition ouverte, frontières fines, logo/nom sans tarif ; lecture verticale mobile.
- Stack : inventaire catalogue conservé, rythme plus dense et prix courts fiables (Gratuit, Freemium, montant natif ou Sur devis). Essais, consommation, zéro, approximation et formats ambigus masqués ; les offres publiques ne deviennent pas Sur devis parce qu’un plan Entreprise existe.
- Focus : position sémantique, usages libellés FR/EN, voisins présents avec relation explicite ou territoire partagé ; au plus trois plans, sans répétition du prix brut, avec unités/conditions natives conservées. Tags inconnus et longues descriptions retirés.
- Query de sélection sans remise à zéro du scroll ; fermeture avec restauration instantanée de la position et du focus, indépendante du scroll fluide global. Aucune nouvelle dépendance ou écriture Supabase.
- Validation finale détaillée dans MON_STACK_V2.md. Les sélections personnelles de l’origine 127.0.0.1 restent intactes ; les essais d’ajout sont sur localhost, dans un stockage distinct.

## 2026-10-05 — Mon Stack V1 : voir, comprendre, explorer

- Audit préalable et écarts documentés dans `docs/MON_STACK_V1.md`. Conservation des routes personnelles, du hook partagé et du stockage v3/backup/migrations. Les anciennes sélections et affectations restent stockées.
- Fiches/cartes : ajout immédiat en un clic, sans formulaire ; l’état « Dans mon stack » ouvre le contexte dans la page existante.
- `CartPage` : regroupement par catégorie principale, Stack/Map (mode local mémorisé), recherche intégrée sans suggestions, inspection sous le territoire sélectionné, retrait et annulation ciblée. Suppression des branches de dashboard/objectifs manuels/wishlist ; aucun coût global, score ou compte dans cette vue.
- `StackToolInspector` : usages catalogue, tarifs natifs/plans connus, alternatives déjà présentes, accès à la fiche complète. Aucune recommandation externe ni diagnostic de doublon.
- Tarifs anglais ajoutés à l’index léger et lectures catalogue actualisées ; aucune conversion monétaire. Prix absents/ambigus masqués.
- Stockage inaccessible : repli mémoire protégé, y compris thème/devise/navigation/consentement et initialisation du client Supabase. Aucune écriture serveur pour la sélection personnelle.
- Validation : build production complet et budgets PASS ; 63 tests ciblés PASS ; 15 parcours Chromium PASS (FR/EN, 390/820/1440 px, stack de 60 références à 320 px, clavier, ajout fiche/recherche, retrait/undo, refresh/réouverture, Map, alternatives, ID invalide, stockage corrompu/backup/bloqué, actualisation tarifaire).
- Captures inspectées : Map desktop/tablette/mobile et contexte intégré. Correction de la classe dynamique Map éliminée par Tailwind, puis assertion du nombre réel de colonnes.
- Limites : vérificateur TypeScript strict et cliquet design-tokens restent en échec hors périmètre ; aucune erreur stricte dans les fichiers modifiés. Comparaison CSS avec HEAD : mêmes nombres de couleurs hex et rayons littéraux. Dark mode détaillé différé dans ROADMAP.

## 2026-10-02 : Fiche outil, rythme éditorial

- Titres de section harmonisés « Sujet. Question en gris » (« Avantages et limites. », « Quand ça a du sens. Garder X, ou le challenger ? »), 38 px au plus, toujours sous le nom de l'outil ; 108 px entre chapitres sur ordinateur, mobile inchangé.
- « Ajouter à ma stack » : le signet se coche avec un petit rebond (rien en mouvement réduit).
- Build PASS : CSS 35,1 Mio sur 36, HTML 733,4 Mio sur 745.

## 2026-10-02 : Fiche outil, fraîcheur

- Apparitions douces au défilement (sections, jauge de note qui se remplit), posées seulement après le montage : le HTML servi reste visible, rien en mouvement réduit.
- Couleur d'accent tirée du logo de chaque outil (`npm run gen:tool-accents`, 946 outils sur 1 348 ; logos noirs ou gris neutres) sur le cadre du logo, les onglets actifs, les intitulés et le plan de référence.
- Piège évité : une classe d'accent présente sur une partie des fiches doublait les variantes de CSS critique (15 059 fichiers, CSS 41 Mio, budgets dépassés). L'accent passe par une variable avec repli, sans classe. Build PASS : 14 894 fichiers, CSS 35,0 Mio sur 36, HTML 733,0 Mio sur 745.

## 2026-10-02 : Fiche outil, refonte UX

- Le contenu sert à choisir avant l'achat, la colonne de droite à explorer. Ordre : médias, À propos, avantages et inconvénients, quand ça a du sens, tarifs, alternatives, notre avis, pour aller plus loin, FAQ, guides.
- En-tête à deux actions (« Visiter le site », « Ajouter à ma stack »). Il ne se replie plus au défilement (saut de page, blanc avant les onglets) : une navigation locale calée sur apple.com glisse depuis le haut quand ses boutons sortent de l'écran (verre dépoli, filet, logo et nom cliquables, page courante en bleu, un seul bouton). Barre d'action mobile en lecture à la place des onglets du bas.
- Colonne de droite dès 1 024 px : carte de notation, « Explorer les outils liés », trois outils d'autres domaines souvent utilisés avec celui-ci (`npm run gen:tool-explore`, src/data/toolExplore chargé à la demande), partage et signalement en pied.
- Tarifs en colonnes réglées sur la largeur réelle (requêtes de conteneur, colonnes de 220 px minimum, lignes équilibrées, défilement en mobile), repère « Prix retenu par ToolTrim », un seul lien officiel et la date de vérification en pied.
- Séparateurs inutiles retirés. Build production PASS ; HTML à 739,3 Mio pour un plafond de 745.

## 2026-10-01 — Validation Bing Webmaster Tools

- Ajout de la balise `msvalidate.01` dans le document HTML racine afin que la page d’accueil soit vérifiable par Bing.

## 2026-10-02 — Correction des visuels Product Hunt

- Remplacement du logo Clearbit devenu inaccessible par le favicon de marque officiel Product Hunt, stocké localement.
- Suppression de la capture erronée de vérification anti-bot et remplacement par l’image de marque officielle publiée dans les métadonnées Product Hunt.

## 2026-10-02 — Nouvelle fiche Nick Launches

- Ajout de la fiche FR/EN Nick Launches comme plateforme de lancement et annuaire de produits indépendants, avec référencement gratuit assorti d’un badge.
- Le lien officiel `nicklaunches.com` est explicitement autorisé en do-follow. Aucun lien affilié n’est déclaré et aucun logo n’est intégré, conformément aux informations fournies.
- Positionnement, limites et verdict restent centrés sur la découverte : aucune promesse de trafic ou de conversion n’est ajoutée.
- Relation d’alternative rendue bidirectionnelle : Nick Launches apparaît aussi sur la fiche Product Hunt en FR/EN.
- Plafond CSS de l’artefact ajusté de 34 à 34,1 Mio pour 34,021 Mio mesurés après génération des deux routes localisées ; les autres budgets restent inchangés.

## 2026-09-30 — Nouvelle fiche Viso AI

- Ajoute une fiche FR/EN qui distingue Viso Now de Viso Suite, les usages annoncés, les limites de crédits et les publics adaptés.
- Reprend les tarifs officiels en USD sans conversion en euros, ajoute les visuels officiels (logo, OG et galerie) et complète le système de notation avec des éléments sourcés.
- La FAQ tarifaire reprend les offres natives lorsqu'aucun prix EUR comparable n'est établi, au lieu de présenter la fiche comme gratuite à 0 €.
- Le lien officiel `viso.ai` est explicitement autorisé en do-follow. Aucune affiliation n'est déclarée.
- Sources produit et prix vérifiées le 30 septembre 2026.

## 2026-09-27 : Domain Rating de la page de soumission

- DR porté de 36 à 40 dans le composant commun FR/EN, selon la valeur communiquée par l'utilisateur. Date et mise en page conservées.
- Affichage navigateur et HTML généré FR/EN vérifiés ; build production PASS. Non publié.

## 2026-09-27 : publication PDF Agile, FlexClip, Piktochart et Pixlr

- Contrôles FR/EN, médias, sorties affiliées et routes de recherche vérifiés. Compilation et audit SEO réussis ; dernier audit de budget relancé après ajustement total à 852 MiB pour 850,2 MiB mesurés.
- Changements préexistants stacks-catalog-index, tool_guides_index et llms-full exclus du lot.

## 2026-09-27 : création Pixlr

- Nouvelle fiche FR/EN sur main, prix mensuels EUR observés, crédits IA et limites précisés.
- Lien affilié vérifié, logo et trois images officielles. Note documentaire, aucun test pratique ou gain horaire inventé. Guide de rédaction appliqué.
- Sources : research/pixlr-2026-09-27.md. Non publié.

## 2026-09-27 : création Piktochart

- Fiche FR/EN, tarification native par membre, différences d'export Free/Pro/Business et note documentaire.
- Lien affilié Awin sur les sorties éditeur ; logo, trois images officielles et vidéo Pikto AI. Guide de rédaction appliqué, sans gain de temps inventé.
- Sources : research/piktochart-2026-09-27.md. Non publié.
- Vérifications FR/EN, cinq liens affiliés, images, lecture vidéo et recherche vers fiche réussies. Build compilé et audit SEO réussi ; budgets fichiers/HTML ajustés à 13 275/752 MiB pour 13 251/750,5 MiB mesurés. Plafond global inchangé.

## 2026-09-27 : actualisation FlexClip

- FR/EN, lien affilié sur les sorties éditeur, montants annuels natifs USD sans conversion implicite, quotas IA/stock clarifiés.
- Logo, trois images et vidéo de présentation officiels. Note documentaire justifiée, aucune estimation de gain horaire.
- Sources et limites dans research/flexclip-2026-09-27.md. Non publié.
- Contrôles navigateur : FR/EN, cinq sorties affiliées, troisième image et lecture vidéo (readyState 4) vérifiés. Compilation validée.

## 2026-09-27 : création PDF Agile

- Fiche FR/EN, lien affilié sur toutes les sorties éditeur, licence à vie 119 USD en paiement unique sans mensualisation ; autres offres et limites explicites.
- Logo et trois visuels officiels, notation documentaire et guide rédaction appliqué. Sources dans research/pdf-agile-2026-09-27.md.
- Contrôles : FR/EN, prix à vie sans mensualisation, cinq liens affiliés et recherche vers fiche vérifiés. Build production et budgets PASS. Non publié.

## 2026-09-27 : publication du lot affilié

- B12, BetterDay AI, EngageBay, eSign, FaceReady et actualisation Maniana ; sorties éditeur affiliées dans le modèle commun.
- Budget de fichiers ajusté à 13 250 pour la croissance mesurée (13 217 fichiers, cinq nouvelles fiches). Plafonds en octets inchangés. Sélecteur commun des vidéos préservé après ajout des styles média.
- Validation finale : build production, audit SEO et budgets PASS. Trois fichiers de travail préexistants non inclus dans le commit.

## 2026-09-27 : actualisation Maniana

- Nouveau lien affilié fourni, fiche FR/EN et quotas corrigés : Manianaer ne rend pas messages et crédits illimités. Conversion implicite EUR et gain de temps non mesuré retirés.
- Logo, OG, deux images et vidéo officiels ; guide rédaction appliqué pour distinguer promesses et capacités non testées. Sources dans research/maniana-2026-09-27.md.
- Validation : FR/EN, six sorties affiliées, recherche vers fiche, images chargées et vidéo de 46,7 secondes prête à lire. Compilation réussie ; budget global de fichiers toujours dépassé. Non publié.

## 2026-09-27 : sorties affiliées des fiches

- Modèle commun : le lien « Site officiel » utilise désormais le même lien affilié que le CTA. Les liens des forfaits utilisent l’affiliation avec un libellé qui ne promet plus une page tarifaire précise.
- Source tarifaire conservée dans les données ; mention de vérification non cliquable quand une affiliation existe. Les outils sans affiliation gardent leurs liens officiels.
- Rendu contrôlé sur FaceReady EN (quatre sorties affiliées) et BetterDay AI FR (dix sorties affiliées), attribut sponsored préservé.
- Compilation et audit SEO réussis ; contrôle final bloqué par le budget global de fichiers (13 211 pour une limite de 13 200). Non publié.

## 2026-09-27 : création de FaceReady

- Fiche FR/EN, lien affilié Awin fourni, prix mensuel et annuel USD, essai de 7 jours avec filigrane sans carte, compatibilité et confidentialité précisées.
- Logo, OG, interface et illustration officiels ; vidéo de démonstration éditeur intégrée sans recadrage. CSP vidéo limitée au domaine média officiel.
- Guide rédaction appliqué : pas de performance mesurée ou d’absence totale de données revendiquée, notation documentaire et sources dans research/faceready-2026-09-27.md.
- Rendu FR/EN, recherche vers fiche et vidéo officielle prête à lire (27,8 secondes) vérifiés. Valeurs annuelles alignées sur le schéma tarifaire après le build ; budget global à traiter avant publication.

## 2026-09-27 : création d’eSign

- Fiche FR/EN pour l’application iPhone/iPad d’Evgenii Aleksanov, App Store 6755193759, lien Awin fourni vérifié. Abonnement mensuel US et options semaine/année sans conversion trompeuse.
- Icône officielle et trois captures App Store. Guide rédaction appliqué : publicité des exports gratuits, collecte analytics distincte des documents locaux et absence de certification établie précisées.
- Recherche documentée dans research/esign-2026-09-27.md ; index et protection des revues locales actualisés.
- Validation : build production et budgets PASS, rendu FR/EN et lien affilié sponsored contrôlés ; galerie officielle non recadrée et accès depuis la liste complète des résultats de recherche vérifiés. Non publié.

## 2026-09-27 : création d’EngageBay

- Fiche FR/EN All-in-One, lien affilié Awin vérifié et URL officielle sans identifiant de clic. Tarifs annuels USD par utilisateur et quotas explicites, ambiguïté Basic mensuel écartée.
- Logo officiel, OG et deux visuels éditeur. Note documentaire sur cinq axes, export CSV sourcé et limites de portabilité précisées avec le guide rédaction.
- Sources : research/engagebay-2026-09-27.md. Index et protection des revues locales actualisés.
- Validation : build production et budgets PASS, rendu FR/EN, prix annuels et lien Awin sponsored contrôlés ; recherche puis clic sur EngageBay aboutissent à la bonne fiche. Non publié.

## 2026-09-27 : création de BetterDay AI

- Fiche FR/EN, lien Awin vérifié, huit forfaits mensuels en USD, notation documentaire et distinction des éditions. Enterprise annoncé à venir, non présenté comme actif.
- Logo, OG et vidéo officielle intégrés. Support vidéo natif ajouté à la galerie et au bloc tutoriels ; autorisation média limitée au domaine éditeur dans la CSP.
- Guide rédaction appliqué pour séparer les fonctions documentées des promesses de résultat. Sources dans research/betterday-ai-2026-09-27.md. Protection revue locale et index régénéré.
- Validation : build production et budgets PASS, rendu FR/EN, recherche vers fiche et vidéo native (82,7 secondes, prête à lire, sans erreur) vérifiés en local. Non publié.

## 2026-09-27 : création de B12

- Fiche FR/EN avec lien Awin fourni, tarifs mensuels USD vérifiés dans la page officielle rendue, note documentaire et limites de sortie explicites.
- Logo, OG et deux exemples officiels en galerie. Guide rédaction appliqué pour distinguer les promesses éditeur des éléments vérifiés ; sources et conflit tarifaire documentés dans research/b12-2026-09-27.md.
- Ajout à la protection des revues locales et régénération de l’index de recherche.
- Validation : build production et budgets PASS ; rendu FR/EN, devise USD, CTA sponsored, galerie et clic recherche vers B12 vérifiés en navigateur local. Non publié à ce stade.

## 2026-09-27 — Analytics DataFast

- Ajout du script cookieless DataFast dans le document HTML racine afin de couvrir toutes les routes Vite, avec l’identifiant et le domaine fournis.
- Autorisation de `https://datafa.st` dans les directives CSP `script-src` et `connect-src` pour permettre le chargement du script et l’envoi des mesures en production.

## 2026-09-27 : présentation Tapstitch adaptée à la vente de vêtements

- Sur cette fiche uniquement, remplace le score SaaS de la sidebar et le détail des cinq axes par un parcours de choix du vêtement, design et échantillon. CTA affilié « Créer mon premier produit » en FR/EN ; coûts et absence de commande test explicites. Autres logiciels inchangés.
- Guide content-writer appliqué au brief validé, sans nouvelle promesse produit ni mesure de conversion. dependency_status: approved-fallback ; narrative_canon_id, narrative_canon_version, claims_projection_offset : inconnus.
- Recherche : lien public Tapstitch correct et navigation clavier confirmée ; parcours local Gamma > recherche globale > Tapstitch testé avec succès. Serveur 4193 relancé, auparavant inaccessible. Retour à l’accueil signalé non reproduit, contexte demandé au propriétaire.

## 2026-09-27 : lot affiliation, 17 fiches FR/EN validées

- Révision de LearnWorlds, Lusha, Murf, Prezi, Reclaim, Reply.io, SaneBox, Seamless.AI, SocialBee, SurveyMonkey, ThorData, Tidio, Trainual et Unbounce. Création de RGE Studio (Beefree), Shade et Tapstitch. Liens partenaires exacts conservés, balisage sponsored maintenu.
- Contenu et limites réécrits à partir des sources officielles, tarifs en devises natives, engagements annuels explicités, montants non publics non affichés comme gratuits. Notes documentaires sur cinq axes avec preuves, sans revendication de test terrain ni gains horaires inventés. Guide rédaction appliqué avec fallback éditorial documenté dans research.
- 78 médias officiels locaux : 17 logos, 17 OG et 44 images de galerie. Manifest des URL sources et empreintes originales ; aucune capture fabriquée. Vidéo SurveyMonkey existante conservée.
- Index régénéré (1182 outils), protection des révisions locales contre les anciennes données distantes. Taxonomie des trois créations renseignée ; alias Reclaim existant conservé.
- Validation : build production PASS, vérificateur des 17 fiches et 34 pages générées PASS, rendu FR/EN et navigation des galeries contrôlés. 16 redirections partenaires HTTP réussies ; Reply.io confirmé dans le navigateur après un 403 automatisé. Pas de validation mobile revendiquée.
- Budget fichiers porté de 13000 à 13200 pour les 30 nouvelles routes et 78 médias, sans relever les budgets de poids. Fichiers générés préexistants hors périmètre préservés.

## 2026-09-26 : reprise de la file affiliation

- État Git vérifié : dernier commit publié 11af3ba4 (Leadpages). Les révisions demandées ensuite ne sont pas présentes dans ce checkout.
- Liens fournis remplacés pour Reply.io, SurveyMonkey, Tidio et Trainual ; URL officielle de Reply.io séparée de son lien partenaire. Index régénéré, sans changement de prix, note ou date de vérification.
- Révisions complètes encore à faire : LearnWorlds, Lusha, Murf, Prezi, Reclaim, Reply.io, SaneBox, Seamless.AI, SocialBee, SurveyMonkey, ThorData, Tidio, Trainual, Unbounce. Beefree, Shade et Tapstitch non trouvés dans le catalogue. Reclaim existe sous deux slugs, à réconcilier avant modification structurelle.
- Contrôles : comparaison ciblée des quatre liens dans le catalogue et l’index, diff sans erreur. Ce lot ne constitue ni une revue factuelle des produits ni une vérification de redirection ou de déploiement. Limite globale de build connue inchangée.

## 2026-09-26 : KrispCall, révision affiliée FR/EN

- Remplace Essential/Standard par Starter/Advance/Max, selon https://krispcall.com/pricing/ : 15/40/60 USD par utilisateur/mois mensuels, 12/32/48 en annuel. Taxes non établies, aucune conversion EUR. Quotas et routes éligibles explicités ; numéro inclus limité US/CA/UK. Enterprise sur devis. Alternatives corrigées vers les slugs existants.
- Retire faux essai gratuit et appels illimités généralisés. Source remboursement : https://krispcall.com/legal/refund-policy/ ; source restrictions Max : https://krispcall.com/legal/fair-usage-policy/ (Power Dialer et automatisations exclus des communications incluses). Les sources tarifaires et contractuelles divergent sur certains détails ; aucune promesse de remboursement inconditionnel ni de coût tout compris. Note documentaire 3,4/5, réversibilité prudente faute de confirmation des exports complets et du portage sortant. Suppression des gains horaires non mesurés.
- Lien exact https://try.krispcall.com/t1akmbaetinc vérifié dans le navigateur : redirection officielle avec paramètres partenaire. CTA vers les offres, sans promesse de gratuité.
- Médias officiels inspectés : favicon-krispcall.png (wp-content/uploads/2025/01), KrispCall-Open-Graph-Banner.png (2025/06) ; trois WebP du CDN krispcall-website.sgp1.cdn.digitaloceanspaces.com : 20260428_123538/Unified-Callbox-img.webp, Power-Dialer-img.webp et 20260421_130615/Call-Summary.webp. Source https://krispcall.com/ ; aucune capture fabriquée.
- Guide rédaction appliqué en fallback aux conventions projet : narrative_canon_id, narrative_canon_version et claims_projection_offset inconnus, dependency_status approved-fallback. Révision pour obsolescence constatée, pas pour baisse SEO mesurée. Plafond global de build préexistant non modifié.

## 2026-09-26 : Ignition, révision affiliée FR/EN

- Révision du contenu, verdict et SEO ; anciens tarifs convertis EUR, gains horaires et fausses alternatives gratuites retirés. Périmètre recentré sur propositions, signatures, facturation et paiements, sans promesse de comptabilité complète ni paie. Note documentaire 3,6/5, sans test terrain.
- Tarifs US observés sur https://www.ignitionapp.com/pricing dans le navigateur, bascules mensuel/annuel : 49/149/279/499 USD mensuels ; équivalents annuels 39/99/229/399. Hors taxes, clients actifs et utilisateurs précisés. Solo exige moins de 150 000 USD de CA, connexion Xero/QuickBooks et paiements activés. FAQ essai : 14 jours, sans carte, collecte US jusqu’à 10 000 USD sans frais puis suspension avant passage payant. Frais récurrents variables : https://support.ignitionapp.com/en/articles/9489207-how-payment-fees-are-calculated.
- Lien exact fourni testé dans le navigateur : redirection referral-gift avec identifiant partenaire. Aucune remise chiffrée promise car titre et contenu de cette page divergent. Site officiel séparé du lien affilié.
- Sources produit : https://www.ignitionapp.com/product/online-proposal-management ; https://support.ignitionapp.com/en/articles/6446488-proposals-3-services-and-billing-5-mins ; exports : https://support.ignitionapp.com/en/articles/5440306-how-to-export-a-report-for-your-proposals et /600809-import-and-edit-your-clients-in-bulk.
- Médias éditeur : logo-dark.svg sous cache.ignitionapp.com/assets/2049dccb1a8081df41f8f4e3a61550f0/img/ignition/ ; OG cache.ignitionapp.com/misc/2411-GLOBAL-WEBSITE-MetaImage-1200x628.png. Trois SVG officiels sous ignition-www.imgix.net/features/ : Feature-Proposals-Subfeature-Options-735x652-v2.svg, Feature-Proposals-Subfeature-BrandedProposals-735x652-v2.svg et Feature-Proposals-Subfeature-PaymentCollection-735x652-v1-2.svg. Aucune capture fabriquée.
- Guide rédaction : dépendances canon/claims absentes (approved-fallback, identifiants et offset inconnus) ; faits tirés des sources officielles et structure existante conservée. Limite de build globale préexistante de 13 000 fichiers à surveiller séparément.

## 2026-09-26 : GetResponse, révision affiliée FR/EN

- Lien affilié fourni conservé et vérifié ; CTA gratuit. Contenu et verdict réécrits, anciennes promesses de délivrabilité et gains horaires non sourcés retirées. Note documentaire 3,6/5 sur cinq axes, sans test terrain.
- Tarifs USD hors taxes : Starter 19, Marketer 59, Creator 69 par mois pour 1 000 abonnés ; annuel distingué. Sources : https://www.getresponse.com/pricing ; https://www.getresponse.com/help/can-i-try-getresponse-before-i-buy.html ; https://www.getresponse.com/help/how-many-messages-can-i-send-using-my-free-account.html ; https://www.getresponse.com/help/how-to-export-your-data-from-getresponse.html. Gratuit 500 contacts / 2 500 messages, distinct de l’essai premium 14 jours sans carte.
- Logo officiel global/favicons/apple-touch-icon-180x180.png ; OG us-wn-g.gr-cdn.com/_next/static/media/share.5be0c165.jpg. Trois illustrations éditeur, sans capture maison : même CDN img@2x.f0a8231f.webp, et us-ws-g.gr-cdn.com/images/pages/features/marketing-automation/hero.png et img-01@2x.webp. Les chiffres promotionnels visibles dans ces illustrations ne sont pas des résultats ToolTrim.

## 2026-09-26 : Gamma, révision affiliée FR/EN

- Tarifs EUR natifs relevés dans le navigateur sur https://gamma.app/fr/pricing, bascule mensuel/annuel : 10/24/86 EUR mensuels, 96/216/928 EUR annuels. Taxes non déduites. Crédits gratuits non renouvelables ; quotas payants explicités. Retire promesses de vitesse, conversion EUR et Ultra sur devis.
- Note documentaire 3,8/5. Sources complémentaires : help.gamma.app/en/articles/7834324-how-do-credits-work-in-gamma et /8022861-what-s-the-easiest-way-to-export-my-gamma. Lien affilié confirmé dans le navigateur malgré 403 en téléchargement direct.
- Médias officiels : static.gamma.app/favicons/favicon_dark.svg et /images/gamma-banner-8d71c455.png ; illustrations sous gamma.app/_next/static/immutable/media/ : presentations.0honzbuj5lg-l.png, documents.0f9m0el5ax6av.png, websites.3sqowogmkl63m.png. Import via ressources navigateur, aucune capture maison.

## 2026-09-26 : Dext, révision affiliée FR/EN

- Lien partenaire vérifié HTTP 200 vers Dext France. Contenu international avec repère tarifaire explicitement France, offre gratuite distinguée et configurateur à confirmer. Pas de tarif global inventé, ni d’engagement annuel assimilé à un paiement anticipé.
- Note documentaire 3,6/5. Sources : https://dext.com/fr/tarifs/entreprise-tpe-pme ; https://dext.com/fr/offres/logiciel-comptabilite-entreprise ; https://dext.com/fr/cabinet/tarifs/expertise-comptable .
- Logo favicon officiel, OG /og-logo.png, trois illustrations produit assets.dext.com (espace 1b6ae8870b9341c0bb10634cd51cea2b, IDs 502ee385b48743f7893a959dac6c3a16, 971a42ce6e4d43268bce1f12f18e1c81, a933cfe022754707ac0410e6fa2818f5). Aucune capture maison.

## 2026-09-26 : Descript, révision affiliée FR/EN

- Corrige contenu générique et traductions, prix USD mensuels/annuels, crédits Free non renouvelables et exports Creator. Retire conversion EUR et gain horaire non sourcé. Note documentaire 3,8/5.
- Lien partenaire validé HTTP 200 ; CTA gratuit. Logo officiel static-cdn.descript.com/web/icons/apple-touch-icon.png ; OG Sanity 126b70d12a747eb60c81bad5b72942f7d75041dd ; galerie Sanity d57caa94647cd700ce209af3b619b56241a5c722, 911bc2e36110a7bed71b97cc97a899a44f403e45, e0c6d91d959c7169651f6f44cba048f910e11ac9, provenant de la page officielle. Aucune capture maison.
- Sources : https://www.descript.com/ ; https://www.descript.com/pricing ; https://help.descript.com/export-and-share/timeline-exports .
- Révision guidée par content-writer ; registres narrative/claims absents, conventions projet et sources publiques utilisés. Trafic : inconnu, aucun gain SEO revendiqué. narrative_canon_id/version et claims_projection_offset : unknown ; dependency_status: approved-fallback (révision locale demandée, non publiée).

## 2026-09-26 : ClickUp, révision affiliée FR/EN

- Actualise contenu, gratuit à 60 Mo, tarifs USD annuels/mensuels et coûts par membre. Distingue offres IA. Retire conversion EUR et gains horaires non démontrés.
- Lien partenaire vérifié HTTP 200 ; CTA gratuit ; note v2 documentaire 3,6/5 avec preuves, limites des exports comprises.
- Logo `/favicons/apple-touch-icon.png`, OG `/assets/brand/clickup-meta.png` issus de clickup.com. Galerie officielle de https://clickup.com/teams/project-management : `hero_projects__latest_.png`, `Docs_530x365_Bordered__IT-PMO.png`, `Gantt_view_530x365_Bordered.png` sous images.ctfassets.net/w8fc6tgspyjz. Aucune capture réalisée.
- Sources : https://clickup.com/pricing ; https://help.clickup.com/hc/en-us/articles/33463620625559-Workspace-storage-limits ; https://help.clickup.com/hc/en-us/articles/30782347809815-Import-and-export-feature-availability-and-limits .

## 2026-09-26 : CallRail, révision affiliée FR/EN

- Actualise les offres Lead Tracking/Conversion, quotas, frais additionnels et disponibilité géographique. Retire le faux prix EUR et les gains non sourcés. Note v2 documentaire : 3,6/5.
- Lien partenaire vérifié : redirection HTTP 200 vers la tarification officielle. CTA d’essai 14 jours.
- Trois visuels produit officiels (dashboard, transcription, intelligence) et favicon local. Sources médias : CDN Builder de la page https://www.callrail.com/call-tracking et https://www.callrail.com/premium-conversation-intelligence ; IDs `22518bdde77940a8bd9b97bea91df343`, `4f3c91d992574164a91841577f0b2e81`, `b14bf5ea063f44b989f087c54a61a72a` sous l’espace `18cf0bc1157f43cbaa8aed1276d9b9ad`. Dashboard également utilisé pour l’OG.
- Sources : https://www.callrail.com/pricing ; https://support.callrail.com/hc/en-us/articles/5711458151053-Exporting-account-level-data ; https://www.callrail.com/call-tracking/call-recording .

## 2026-09-26 : Buddy Punch, révision affiliée FR/EN

- Corrige contenu, SEO, alternatives et notation v2 documentaire (3,8/5). Retire le gain horaire non prouvé et les garanties de conformité.
- Vérifie le lien affilié fourni (redirection HTTP 200). Distingue prix mensuels/annuels et les 19 USD de base. Cartes tarifaires : un utilisateur avec base incluse, sans conversion EUR.
- Sources : https://buddypunch.com/pricing/ ; https://buddypunch.com/time-clock-software/features/reports/ ; https://buddypunch.com/scheduling/ .
- Ajoute logo et trois visuels officiels : `/wp-content/uploads/2024/10/cropped-512x5122-1-180x180.png`, `/2026/02/real-time-visibility.jpg.webp`, `/2025/05/Time-card-reports.png`, `/2026/03/Drag-and-drop-1024x697.jpg` sur le domaine éditeur (trois derniers sous `/wp-content/uploads`). Le visuel GPS sert aussi d’OG. Aucune capture ToolTrim.

## 2026-09-26 : Brevo, fiche affiliée FR/EN

- Revoit contenu, SEO, usages et limites ; corrige la promesse erronée de facturation sans limite de contacts.
- Tarifs EUR officiels : Starter dès 7 €/mois, Standard dès 17 €, Pro dès 499 €. Distingue quotas, options et crédits SMS. Aucune conversion monétaire.
- Conserve le lien partenaire fourni et ajoute le CTA gratuit FR/EN. Note documentaire v2 : 3,6/5, avec preuves par axe.
- Logo officiel `https://corp-backend.brevo.com/wp-content/uploads/2025/07/Brevo_logo.svg` ; quatre visuels officiels sous `https://corp-backend.brevo.com/wp-content/uploads/2025/12/` : `hero-image.webp` (également OG JPEG), `Email-marketing.webp`, `MULTICHANNEL-MARKETING-AUTOMATION.webp`, `All-in-one.webp`. Aucune capture ToolTrim.
- Sources : https://help.brevo.com/hc/fr/articles/208589409 ; https://help.brevo.com/hc/en-us/articles/5310065850642 ; https://www.brevo.com/ .

## 2026-09-26 : Fiche AdCreative.ai et lien partenaire

- Révise la fiche canonique `adcreative-ai` en FR/EN : usages, limites du scoring, alternatives et SEO. L’alias `adcreative` conserve sa redirection existante.
- Installe le lien partenaire fourni sur le CTA d’essai de 7 jours et corrige le domaine officiel.
- Tarifs officiels relevés : Starter 39 USD/mois en mensuel ; équivalent annuel affiché 20 USD/mois. Aucune conversion EUR inventée. Retire l’estimation horaire non étayée.
- Ajoute le logo officiel, l’image Open Graph et deux illustrations produit issues du CDN de l’éditeur, sans capture réalisée par ToolTrim.
- Corrige l’affichage de la devise native dans la fiche, la FAQ et les données structurées lorsque le prix EUR normalisé est absent.
- Le prérendu distingue un essai d’un forfait gratuit permanent. Les montants annuels des abonnements sont ramenés à leur équivalent mensuel pour les comparaisons, sans convertir les licences à vie.
- Sources : https://www.adcreative.ai/ ; https://www.adcreative.ai/ad-creatives ; https://www.adcreative.ai/creative-scoring. Images : `6798994af847e3d5f12f2e3f_Home.png`, `66aa467aba9463ef88f4949d_256.png`, `66f43875d8de96142e8e7d82_f1-s1.avif`, `66f4395692316a89f9adba71_Group%2033970.avif` sous `https://cdn.prod.website-files.com/661ce890f68a1d352ebbed35/`.

## 2026-09-26 : Retrait de la mention d’affiliation sous le CTA des fiches

- Retire la ligne de divulgation d’affiliation sous le bouton principal des fiches outil, dont Kit et ActiveCampaign.
- Conserve les URLs affiliées et leurs attributs de lien, ainsi que les champs de transparence des données pour les autres emplacements.

## 2026-09-26 : Fiches affiliées et comparaison ActiveCampaign / Klaviyo

- Report ciblé des révisions FR/EN Turbotic, Kit et ActiveCampaign sur le main distant actuel : contenu, tarifs documentés, SEO et liens partenaires.
- Ajout du comparatif ActiveCampaign / Klaviyo en FR/EN, avec sources officielles, limites des offres et accès affilié ActiveCampaign clairement indiqué. Klaviyo conserve son lien officiel direct.
- Conservation du gabarit actuel des comparatifs ; les affirmations obsolètes du document fournisseur ne sont pas reprises comme preuves.
- Navigation client : les trois fiches utilisent temporairement leur révision JSON, comme le build, en attendant réinjection de ces données dans la base. Les champs CTA, transparence et tarifs anglais traversent le mapper client.
- Validation : compilation, contrôle des données et des liens, rendu des pages concernées avant publication.

## 2026-09-26 : CTA du comparatif ActiveCampaign / Klaviyo

- Renforce visuellement le bouton d’essai ActiveCampaign avec un fond sombre et une zone cliquable plus grande.
- Retire les phrases sous les deux CTA pour alléger le bloc, en français et en anglais.

## 2026-09-26 : Médias officiels des fiches Kit, ActiveCampaign et Turbotic

- Remplace les logos génériques par les favicons officiels locaux des trois éditeurs.
- Kit : retire la capture Cloudflare de la galerie et des aperçus sociaux ; ajoute l’Open Graph de Kit et une capture officielle de l’interface Visual Automations.
- ActiveCampaign : ajoute son visuel Open Graph et deux captures de son centre d’aide sur l’éditeur d’automatisations et les déclencheurs.
- Turbotic : remplace l’image cassée `logo.png` par un visuel officiel de la page Automation AI, au format social 1200 × 630.
- Le prérendu choisit désormais les visuels officiels locaux vérifiés avant les captures locales pour les métadonnées Open Graph et Twitter ; les liens d’images tiers arbitraires restent exclus.
- Sources : `kit.com/brand`, centre d’aide Kit, centre d’aide ActiveCampaign et `turbotic.com/automation-ai`.

## 2026-09-25 : SEO des fiches outil, titres et descriptions unifiés

- `src/lib/toolSeo.ts` sert désormais le prérendu et ToolDetailPage : le titre et la description ne changent plus à l'hydratation (les deux gabarits avaient divergé). Surcharges `tool.seo.*` conservées.
- Pages prix : le titre répond à la requête (« NordPass pricing 2026: from €1.99/mo », « Is Dependabot free? », « licence à vie »). Une offre gratuite ou un prix mensuel prime sur la mention d'une licence (Motion Bro, Capture One).
- Descriptions coupées à une fin de proposition, sans « plan plan » ni arrondi trompeur sous 10. H1 des sous-pages explicite (« NordPass pricing », « MongoDB Atlas : prix »).
- Constats non traités : 814 outils sans alternatives renseignées (pages alternatives vides ou hors sujet), pages prix minces, 689 `seo.metaDescription` non utilisées.

## 2026-09-25 : Pages catégorie alignées sur /tools et crawl complet

- Pages catégorie : pilules vers les catégories sœurs du même besoin, 3 outils les plus recherchés en tête (emplacement sponsorisable), panneau Filtres (tri, prix, usages), mêmes cartes que /tools. Retrait de « Also worth a look » et du classement par maturité de fiche.
- SEO : index de A à Z de tous les outils de la catégorie dans le HTML servi (Content Creation passe de 27 à 174 liens vers des fiches), noindex et retrait du sitemap des catégories de moins de 10 outils, titre identique entre prérendu et client (`categorySeo.ts`).
- Filtres partagés entre /tools et les catégories (`catalogFilters.ts`), modules catalogue groupés dans un chunk `catalog-shared`, budget de fichiers porté à 12 900.
- Couvertures : 57 outils dont la capture est inutilisable (vérification Cloudflare, domaine parqué, page vide) passent sur la tuile logo partout.

## 2026-09-25 : Catalogue /tools, filtres par besoin et barres de filtres

- /tools : une une éditoriale prête pour le sponsoring (`catalogPlacements.ts`, étiquette « Sponsorisé » obligatoire), étagères par catégorie classées sur la demande Search Console (`tool_demand.json`), accroches de 2 ou 3 mots (`toolTaglines.ts`, 92 outils).
- Filtre principal par besoin (`catalogNeeds.ts`, 37 catégories rangées en 10 besoins), panneau Filtres avec tri, prix et usages. « Plan gratuit » exclut désormais les prix non publics. En-tête de résultats contextuel avec filtres actifs retirables ; un besoin seul affiche ses 3 outils les plus recherchés, dont un emplacement `need:<id>` sponsorisable.
- Barres de filtres de /tools, des pages catégorie, de /stacks et de /comparatifs : une seule ligne à toutes les largeurs, tri déplacé dans le panneau, fond vitré fiable après redimensionnement, position sous le header sur mobile, voile de la feuille mobile réparé.
- Mobile : résultats en lignes façon App Store, étagères en carrousel avec aperçu de la colonne suivante, signet « Ma stack » sur chaque ligne. Tuile grise pendant le chargement des logos (tout le site).
- Données : 7 outils recatégorisés (Wix, Squarespace, Freshservice, Zendesk, HoneyBook, Instantly, Gusto) et 5 fiches réparées après un décalage CSV (URL officielles vérifiées, descriptions complétées). Liste de réinjection dans `SUPABASE_REPRISE.md`.

## 2026-09-25 — Nouvelle fiche ConvoScore

- Ajoute une fiche bilingue sur le widget conversationnel, l'extraction structurée des demandes et le scoring de priorité.
- Distingue les règles de scoring consultables des limites du traitement IA, sans reprendre de promesse de conversion non démontrée.
- Documente les plans Free, Starter, Growth et Enterprise, la conversion indicative USD/EUR et les limites d'intégration.
- Intègre trois médias officiels, les conditions de traitement et d'export des données, une notation sourcée et un lien officiel en `nofollow`.

## 2026-09-25 — Nouvelle fiche Novadesko

- Ajoute une fiche bilingue centrée sur la facturation Peppol, la liaison bancaire, le suivi TVA et la collaboration avec le comptable pour les entreprises belges.
- Documente un tarif à partir de 19 € HT/mois, modulable selon les fonctions activées, ainsi qu'un essai de 14 jours sans carte bancaire.
- Intègre trois médias officiels, une notation ToolTrim sourcée et des réserves sur le tarif final et la portabilité après résiliation.
- Maintient le site officiel et la page tarifaire en `nofollow`, avec un test de non-régression dédié.

## 2026-09-24 — Correction factuelle de la fiche Happia

- Corrige l'essai Pro de 14 jours : aucune carte bancaire au démarrage.
- Documente l'export libre-service et la récupération des données pendant 30 jours après résiliation.
- Retire la fausse configuration de 11 sources : l'audit collecte automatiquement les signaux publics ; OAuth uniquement pour la publication Pro/Premium.
- Élargit la cible aux TPE et PME avec ou sans point de vente.
- Supprime l'estimation non sourcée de 2 h gagnées par mois et réévalue les cinq axes ToolTrim à partir des fonctions désormais documentées.
- Retient 88 critères, valeur affichée sur la page tarifs officielle au 24 septembre 2026, plutôt que les 94 indiqués dans le message du fondateur mais non confirmés publiquement.

## 2026-09-23 — Comparatifs : face-à-face par usage et navigation

- La comparaison passe avant les cartes de présentation : besoin commun, deux colonnes nommées, conseil visible sous chaque paire.
- Retrait des filtres de critères et des conseils repliés ; contenus spécifiques conservés.
- Sommaire sticky sur toutes les largeurs, suivi de la section active sur le scroll interne AppShell et le document mobile.
- Exclusion des sections comparatives de la règle globale de marge d’ancre, qui écrasait leur décalage mobile et masquait les titres.
- Vérification navigateur FR ChatGPT/Claude et EN Hive/Asana, cinq destinations et mobile 390 px.

# ToolTrim — AI Changelog

## 2026-09-23 — Comparatifs : ton direct

- Titres FR/EN explicites : différences, tarifs, limites, changement d’outil. Retrait des slogans et des paragraphes de transition redondants.
- Accroche et recommandation ChatGPT/Claude raccourcies à la source ; protocole d’essai et alternatives plus concis. Les critères, risques, réserves et conditions tarifaires restent disponibles.

## 2026-09-22 — Comparatifs : système visuel réutilisable

- Cartes d’ouverture avec médias du catalogue et navigation de galerie, formats identiques, gestion des erreurs et illustration de repli. Aucun asset créé par duel ; inventaire local documenté.
- Filtrage des critères avec pictos Iconoir et retour au tableau complet. Repère de section active, navigation sticky sur ordinateur, schéma de décision et pictos de sections.
- Transitions courtes avec respect de prefers-reduced-motion ; contenu éditorial restauré conservé.

## 2026-09-22 — Index comparatifs : angles éditoriaux

- Les 75 comparatifs disposent d’un résumé spécifique en français et en anglais. Les deux champs sont requis ; les cartes ne concatènent plus les descriptions des outils.
- Suppression du nettoyage de préfixes qui tronquait notamment Anthropic. Les résumés ne sont plus coupés après trois lignes.
- Vérification du rendu et de la navigation de l’index, ainsi que de la couverture bilingue.

## 2026-09-22 — Restauration éditoriale des comparatifs

- Le template réutilise les accroches, recommandations, critères, limites, points de bascule, profils et risques des contenus comparatifs existants, au lieu des substitutions génériques. Les tarifs sourcés restent séparés.
- La date de revue éditoriale est distincte de celle des prix. Compléments de traduction ChatGPT/Claude et traduction des recommandations élément par élément avant concaténation.
- Correction locale du détail des comparatifs ; l’index et la nouvelle direction visuelle restent hors de ce changement.

## 2026-09-22 — Comparatifs : lecture et aide à la décision

- Nouveau template partagé : deux choix en ouverture, tableau par usage, budget, changement d’outil et protocole d’essai. Typographie plus hiérarchisée, surfaces sobres et détails dépliables.
- ChatGPT / Claude dispose de contenus FR/EN dédiés et de tarifs sourcés au 20 septembre, avec sélection solo/équipe et distinction mensuel/annuel. Les autres comparatifs conservent leurs données éditoriales et utilisent les plans du catalogue.
- Vérification visuelle desktop/mobile FR/EN, interactions des tarifs, conseils, FAQ et sources. Correction du conseil déplié sur toute la largeur mobile. Travail local, non déployé.

## 2026-09-09 — Nettoyage prudent des médias dupliqués

- Suppression de neuf fichiers image strictement identiques à une copie conservée et sans aucune référence dans le code ou les données actuelles.
- Conservation des doublons visuels encore rattachés à des fiches distinctes : chaque outil garde ainsi son média indépendant et peut être mis à jour sans effet de bord sur une autre fiche.
- Aucun chemin utilisé par les Guides, les fiches outils, Alternatives ou Explorer n’est modifié.

## 2026-09-09 — Allègement des index et du chargement initial

- L’index Stacks ne stocke plus un texte de recherche redondant pour chaque fiche : il est reconstruit une fois côté catalogue, tout en conservant les termes des outils secondaires.
- L’index Outils omet désormais les valeurs par défaut répétées ; le mapper client restaure le même contrat de données et les fichiers `llms` conservent leur contenu.
- Les templates Fiche outil, Guide et Comparatif restent synchrones pour le pré-rendu SSR mais deviennent des chunks dédiés dans le navigateur, au lieu de gonfler l’entrée commune.
- Les utilitaires Tailwind et styles dédiés aux anciennes routes Selector/Diagnostic, désormais redirigées vers Ma Stack, ne sont plus émis dans le CSS public.
- Le build complet, les contrôles SEO et une vérification mobile des quatre familles de pages passent sans page blanche ni débordement horizontal.

## 2026-09-09 — Garde-fous SEO des surfaces programmatiques

- Les variantes à paramètres des catalogues Outils, Stacks, Comparatifs et Explorer reçoivent désormais `noindex, follow` tout en conservant leur canonical propre ; la recherche interne est toujours non indexable.
- Ajout d'un validateur exhaustif du sitemap généré : URL HTTPS non-WWW sans paramètres, fichier HTML présent, self-canonical, absence de noindex et cibles hreflang réciproques.
- Ajout d'un audit des pages `/explorer/around` qui contrôle titres uniques, canonical, H1, volume HTML pré-rendu et chemins crawlables vers les outils associés.
- Ajout d'une sonde de production couvrant la normalisation HTTP/WWW, les anciennes routes Article, les anciens slugs outils et les suffixes localisés.
- L'audit des 2 142 pages Explorer a révélé deux identités produit dupliquées : `motion-app` est consolidé vers `motion`, et `anchor-spotify` vers `spotify-for-podcasters`, avec redirections permanentes et retrait des surfaces de découverte.
- Après hydratation, React devient l'unique propriétaire des canonical et hreflang : les copies statiques restent disponibles avant JavaScript puis sont retirées du DOM, ce qui élimine les balises dupliquées.

## 2026-09-09 — Slugs canoniques des stacks

- Les huit références de stacks à l'ancien slug `convertkit` utilisent désormais la fiche canonique `kit`.
- Les références conditionnelles `docsend` et `visible`, absentes du catalogue, ont été retirées de la stack consultant fundraising au lieu de générer des destinations sans fiche.
- Un test de non-régression interdit ces trois slugs orphelins dans les surfaces de découverte générées.

## 2026-09-09 — Hygiène de l’artefact de production

- Exclusion du contexte de build Vercel des recherches, documents, tests et rapports qui ne participent pas à l’application.
- Suppression de cinq anciens PNG de hero remplacés par les variantes WebP et d’une copie binaire inutilisée de la police Uncut Sans.
- Ajout d’un audit automatique après chaque build : nombre de fichiers, poids total, poids HTML/JavaScript et doublons exacts.
- Ajout de budgets bloquants pour empêcher une nouvelle croissance silencieuse de l’artefact, sans modifier les routes ni le pré-rendu existants.
- Suppression de l’alias JavaScript figé datant de mai 2026 ; les déploiements Vercel immuables et les assets hashés restent la source de cache.
- Le build SSR intermédiaire ne recopie plus `public/` : les médias sont émis une seule fois par le build client dans `dist/`.
- Retrait de Selector et Results du graphe JavaScript public ; toutes les routes `/selector/*` convergent côté client vers Ma Stack comme elles le faisaient déjà au niveau Vercel.
- Les anciennes sous-pages outils `/faq`, déjà absentes du sitemap et canoniques vers la fiche, redirigent désormais définitivement vers celle-ci et ne sont plus générées dans `dist`.
- Le CSS critique n’est plus recopié dans chaque document HTML : les variantes identiques deviennent des assets hashés mutualisés, chargés avant le rendu et réutilisables par le cache navigateur/CDN.
- Le fallback client des fiches ne télécharge plus le catalogue éditorial complet : 29 fragments alphabétiques sont émis au build, une navigation n’en charge qu’un, et les guides persona utilisent désormais l’index léger déjà partagé.
- La page Catégories ne charge plus les 2,2 Mio de définitions détaillées des stacks pour cinq cartes : le budget et l’économie proviennent maintenant de l’index compact partagé avec le catalogue Stacks.
- Les fiches stack hydratent désormais leur donnée SSR injectée et ne chargent plus les 212 définitions détaillées côté navigateur ; une navigation interne utilise seulement l’un des 15 fragments alphabétiques, avec l’index compact pour les suggestions.

## 2026-09-08 — Remise à plat technique des Guides

- Index Guides alimenté directement par le snapshot JSON local, sans Supabase ni état de chargement réseau.
- Couvertures des articles sans miniature restaurées depuis l'image éditoriale de leur outil principal ; fallback logo limité aux sources locales.
- Recherche mobile remplacée par un champ natif pleine largeur ; filtres et tri restent dans le flux normal, sans sticky JavaScript.
- Page article réduite à un document statique pré-rendu : suppression du scroll-spy, de la progression de lecture et des rerenders React pendant le scroll.
- Renderer Markdown extrait dans un module pur et identique côté build/client ; suppression du retraitement DOMPurify à l'hydratation.
- Suppression des scans automatiques du catalogue outils et des blocs secondaires injectés après hydratation.

## 2026-09-08 — Guides mobile-first

- Barre de filtres sticky positionnée sous le header mobile au lieu de le recouvrir.
- Ajout d'une recherche locale de guides, utilisable dans la barre de commandes et dimensionnée pour 320–390 px.
- Sommaire mobile replié par défaut afin que le contenu de l'article commence immédiatement après le hero.
- Conservation du chargement local-first des listes et articles lorsque Supabase est indisponible.

## 2026-09-08 — Maillage éditorial canonique

- Remplacement des liens internes ToolTrim encore écrits en `/article/...` par leurs pages `/guide/...` canoniques et réellement présentes dans le sitemap.
- Localisation des destinations anglaises lorsque leur équivalent EN existe ; conservation de la page FR canonique pour les guides volontairement francophones.
- Conversion en texte simple des références Airtable vs Notion et Calendly vs Cal.com, aucune page canonique correspondante n’étant publiée.
- Ajout d’un test de non-régression couvrant les bundles éditoriaux source et public.
- Validation du prerender : zéro lien ToolTrim `/article/...` dans le HTML généré.
- Hydratation des articles stabilisée en conservant les attributs de liens externes et en différant les blocs secondaires alimentés côté client.
- Les pages Guides utilisent désormais exclusivement le catalogue éditorial local au runtime et ne déclenchent plus de requêtes Supabase bloquantes.
- Les logos des outils mentionnés ne testent plus de CDN externes depuis un article : asset local ou initiale de secours uniquement.

## 2026-09-08 — Navigation et chargement mobile

- Navigation basse ramenée à une seule rangée compacte ; accès Ma stack conservé dans le header mobile.
- Recherche mobile corrigée : déclencheur circulaire, placeholder adapté et actions Effacer/Fermer toujours accessibles.
- Les fiches ouvertes par navigation client affichent le catalogue local sans attendre le rafraîchissement Supabase.

## 2026-09-07 · Ajout de la fiche CommuteBar

- CommuteBar rejoint le catalogue avec ses fonctions macOS, son prix à vie, quatre médias produit officiels et sa notation ToolTrim sur cinq axes.
- Le lien principal vers `commute.bar` est dofollow via une exception strictement limitée à ce domaine.

## 2026-09-07 · Ajout de la fiche AutoPhotos.ai

- AutoPhotos.ai rejoint le catalogue avec un contenu complet en français et en anglais, centré sur la retouche photo produit et la création vidéo pour l'e-commerce.
- Les packs à l'unité, les trois abonnements et leurs volumes de crédits ont été vérifiés depuis les endpoints tarifaires publics du site officiel.
- Les intégrations Shopify, WooCommerce et BaseLinker sont confirmées. Shoper n'est pas présenté comme disponible.
- Aucun média produit réutilisable n'étant publié, une seule capture de la page officielle est utilisée conformément au protocole média.
- Le lien principal vers `autophotos.ai` est dofollow via une exception éditoriale limitée à ce domaine.
- La notation ToolTrim v2 s'appuie sur cinq axes documentés et aboutit à 3,8/5, avec une réserve explicite sur l'absence de tests indépendants de la qualité des résultats.

## 2026-09-02 · Correction note Albato et bug prix "$0" sur 31 fiches

- `ia_use_case` était vide pour Albato malgré son copilote et ses agents IA ; le champ est renseigné (`["agents"]`), ce qui fait passer la note ToolTrim calculée de 3.8 ("Correct") à 4.0 ("Très bon").
- Bug corrigé dans `extractEditorialNativePrice` (`src/lib/nativePricing.ts`) : le prix affiché prenait le premier montant trouvé dans le texte `pricing.paid`, souvent "0 $" du plan gratuit listé en premier, plutôt que le vrai prix payant. Concernait 31 fiches (Albato, ChatGPT, Cursor, GitHub Copilot, Gemini, Attio...).
- La carte de prix payant d'Albato affiche désormais "à partir de" car son champ `paid` regroupe plusieurs paliers tarifaires (Pro/Teams) sous un seul prix (`pricing_v5.usage_sensitive`).

## 2026-09-02 · Ajout de la fiche Loyzia

- Loyzia rejoint le catalogue comme solution française de fidélité Wallet, CRM et collecte d'avis Google pour les commerces de proximité.
- Les plans Starter, Pro et Business, l'essai de 14 jours et les principales limites sont vérifiés depuis le site officiel.
- Le seul visuel produit officiel réutilisable est intégré sans fabriquer de capture supplémentaire.
- Le lien principal vers `loyzia.com` est dofollow via une exception éditoriale strictement limitée à ce domaine.

## 2026-09-02 · FranklyMail et Albato

- FranklyMail rejoint le catalogue avec son plan à 9 $ par an, ses limites, son unique média produit officiel et un lien éditorial dofollow explicitement limité à ce domaine.
- Albato est repositionné sur l'automatisation directe, avec le plan Free, la nouvelle tarification séparant plan et transactions, quatre médias officiels et les alternatives Zapier, Make et n8n.
- Le CTA Albato utilise le lien affilié `https://albato.com/automate?fpr=michael-c8d497`, automatiquement marqué comme sponsorisé.

## 2026-09-02 · Revue complète de la fiche Linear

- Les anciens tarifs Standard à 8 $ et Business à 14 $ sont remplacés par Basic à 10 $ et Business à 16 $ par utilisateur et par mois avec facturation annuelle.
- Le contenu FR/EN intègre Linear Agent, Coding Sessions, Loops et le coût additionnel possible des crédits IA.
- Le favicon utilisé comme média est remplacé par quatre visuels produit officiels couvrant planification, développement et IA.
- Le verdict précise le seuil d'adoption pour une équipe produit et ingénierie face à un simple gestionnaire de tâches.

## 2026-09-02 · Revue complète de la fiche Rubberhose 3

- L'ancienne appellation RubberHose 2 est remplacée par la marque active Rubberhose 3.
- Le prix de 65 $ en achat unique, les conditions de licence et les fonctions sont vérifiés auprès de Battle Axe.
- L'ancien visuel de secours est remplacé par quatre médias officiels montrant le produit et ses usages.
- Le contenu FR/EN précise le choix entre Rubberhose et Duik selon la profondeur de rig attendue.

## 2026-09-02 · Revue complète de la fiche Todoist

- Le contenu FR/EN distingue désormais la gestion de tâches rapide d'un outil complet de gestion de projet.
- Les tarifs Beginner, Pro et Business sont datés et sourcés depuis la page officielle, avec une séparation claire entre usage individuel et facturation par siège.
- La galerie passe d'un seul visuel à quatre médias officiels issus de Todoist.
- Validation : JSON, registre catalogue, build production et rendu local FR/EN.

## 2026-08-31 · Revue de 25 fiches design et IA

- Deux groupes complémentaires couvrent 9 outils design et 16 outils IA, dont FigJam, Fusion 360, Pacdora, Claude, ChatGPT, Adobe Podcast AI et GitHub Copilot.
- Les preuves média comprennent 7 galeries de quatre médias, 1 de trois médias, 3 de deux médias et 14 fiches avec un seul média lorsque les sources officielles bloquent la collecte.
- Manifest AI reste une marque active, mais son positionnement catalogue obsolète a été remplacé par son activité actuelle d'extraction de documents logistiques ; une seule capture officielle a été réalisée faute de média réutilisable.
- L'application d'un lot ignore désormais les fiches déjà publiées afin d'éviter de les invalider lors d'une repasse voisine.
- Validation : registre complet PASS, 25 fiches publiées, build production PASS et seize routes FR/EN contrôlées sans image cassée.

## 2026-08-31 · Revue de 24 fiches IA

- Le lot `review-ai-general-critical-002` couvre 24 fiches de génération d'images, vidéo, audio, code, prise de notes et observabilité IA ; Meshy a été revalidé sans perdre son lien affilié.
- Les preuves média comprennent 8 galeries de quatre médias, 1 de trois médias, 4 de deux médias et 11 fiches avec un seul média lorsque le site officiel bloque la collecte.
- Un générateur réutilisable transforme désormais une sélection éditoriale auditable en preuves média, déduplique les variantes responsives et distingue médias officiels et captures de secours.
- Validation : registre complet PASS, 24 fiches publiées, Meshy republié, build production PASS et quatorze routes FR/EN contrôlées sans image cassée.

## 2026-08-31 · Revue complète de la fiche Meshy

- Le lien principal utilise désormais l'attribution `https://www.meshy.ai?via=tooltrim` tout en conservant le domaine officiel comme URL canonique.
- Les tarifs et conditions du plan gratuit ont été remis à jour depuis la page officielle Meshy.
- La galerie présente quatre images produit officielles couvrant la génération, l'interface Image to 3D et la préparation à l'impression 3D.
- Validation : registre complet PASS, build production PASS et rendus FR/EN contrôlés sans image cassée, avec lien affilié actif.

## 2026-08-31 · Revue média de 25 fiches design et 3D

- Le lot `review-design-tools-critical-003` couvre 25 fiches de design, prototypage, animation, architecture, rendu et extensions créatives.
- Les preuves média comprennent 13 galeries de quatre médias, 5 de trois médias, 1 de deux médias et 6 fiches avec un média lorsque les sources officielles ne permettent pas d'en retenir davantage.
- Les sources tarifaires de Specify et Twinmotion ont été actualisées depuis leurs pages officielles ; Magic Bullet pointe désormais vers la page Red Giant active de Maxon.
- Validation : registre complet PASS, 25 preuves média valides, 25 fiches publiées, build production PASS et douze routes FR/EN contrôlées sans image cassée.

## 2026-08-31 · Revue média de 25 fiches design

- Le lot `review-design-tools-critical-002` couvre 25 fiches Adobe, After Effects, Autodesk, Figma, photo et rendu 3D.
- Les fiches utilisent de une à quatre images issues des pages officielles ; une seule capture existante est conservée lorsque le site bloque la collecte des médias.
- Le collecteur réutilisable `collect-review-media-candidates.mjs` filtre les logos, portraits, images décoratives, doublons et formats trop petits avant la sélection éditoriale.
- L’application d’un lot ne vide plus une galerie existante lorsque la preuve média ne contient qu’une image de remplacement.
- Validation : registre complet PASS, 25 preuves média valides, 25 fiches publiées, build production PASS et dix routes FR/EN contrôlées sans image cassée.

## 2026-08-25 · Collections obligatoires à l’ajout

- Chaque ajout depuis Ma Stack ou Explorer ouvre désormais le choix de collection avant toute écriture dans la stack.
- Le bouton de confirmation reste désactivé tant qu’aucune collection n’est sélectionnée ; une suggestion peut être présélectionnée, mais l’internaute garde le choix.
- L’ancien écran secondaire « Organiser mes outils » et l’état « À organiser » sont retirés : les actions renommer, déplacer et supprimer vivent directement dans le menu de chaque collection personnelle.
- Un accès global « Organiser » est conservé à droite de la barre des collections ; il ouvre un panneau compact pour créer, réordonner, renommer ou supprimer les collections sans réintroduire l’ancien écran.
- Le panneau « Organiser » n’affiche plus que les collections réellement utilisées et se limite au tri, au renommage et à la suppression, sans taxonomie vide ni création décontextualisée.
- La modale adopte des marges éditoriales plus généreuses ; l’édition apparaît au survol ou au focus sur chaque collection active, y compris les collections ToolTrim, dont le nouveau nom est désormais persistant.
- Le menu contextuel « … » des onglets est supprimé : l’accès « Organiser » devient l’unique endroit où modifier une collection.
- Depuis la vue globale, « Explorer les outils » ouvre désormais le catalogue au lieu d’imbriquer une seconde page d’ajout dans Ma Stack ; le sélecteur interne reste réservé aux collections dont la destination est explicite.
- Explorer devient un flux de découverte visuel inspiré des boards : Ma Stack peut servir de source, les cartes utilisent leurs médias dans une grille masonry, et le recentrage sur un outil reste dans le même parcours.
- Le vocabulaire est unifié autour des collections et le compteur de Ma Stack ne change qu’après confirmation explicite.
- Validation : TypeScript PASS, 55 tests Ma Stack PASS, build production PASS et parcours Ma Stack / Explorer vérifiés dans le navigateur local.

## 2026-08-25 · Ajout à Ma Stack et collection Mes envies

- L’ajout d’un outil ouvre désormais une popin de classement inspirée des collections : statut `Je l’utilise` ou `Ça me tente`, sélection de plusieurs tableaux, suggestion contextuelle et création d’un tableau personnel sans quitter le parcours.
- Un outil déjà enregistré ouvre la même popin pour modifier son statut ou ses tableaux ; le retrait devient une action explicite et ne se déclenche plus au premier clic.
- L’état local passe en version 3 et migre les anciennes sélections vers `Dans ma stack` sans perte d’ordre ni d’affectation.
- Ma Stack adopte une navigation horizontale de bibliothèque : `Tous les outils`, chaque tableau actif, puis `Mes envies` après une séparation discrète.
- La wishlist devient `Mes envies` dans toute l’interface. Son vocabulaire valorise l’inspiration et retire l’idée d’une tâche à accomplir plus tard.
- Les onglets filtrent désormais directement une grille de cartes outils ; les cartes-tableaux quittent la vue principale et restent accessibles dans un panneau secondaire `Gérer mes tableaux` fermé par défaut.
- Le haut de page adopte une structure de profil anticipant la future création de compte : avatar neutre, identité `Ma stack`, profil déduit et métriques, sans inventer de données personnelles.
- L’onglet actif reçoit un traitement de surface et de contraste persistant ; `Mes envies` utilise désormais un cœur plutôt qu’un marque-page.
- L’architecture de compte retient Supabase Auth, avec une approche local-first puis synchronisation volontaire, Google et email au premier niveau et LinkedIn OIDC comme option professionnelle.
- Validation : build production PASS, 55 tests Ma Stack PASS, navigation Tous les outils → tableaux → Mes envies et états vides vérifiés dans le navigateur local.

## 2026-08-25 · Harmonisation typographique des fiches outils

- Le fil d’Ariane des fiches outils adopte Inter Variable pour mieux appartenir à l’interface produit, sans modifier le traitement éditorial des autres familles de pages.
- Le nom de l’outil passe en graisse 400, les introductions en 400 et les titres de section en 500 afin de restaurer une hiérarchie plus calme et cohérente sur toute la fiche.
- Les libellés de fonctionnalités passent à 14 px, la ponctuation du résumé avantages/inconvénients est simplifiée et le footer exprime désormais la promesse produit : choisir les bons outils sans abonnements inutiles.
- Les catégories de la colonne d’information ouvrent désormais leur page catalogue et le logo officiel Rive remplace l’initiale de secours, y compris lorsque la carte utilise un résumé catalogue incomplet.
- La description courte du hero adopte un interlettrage légèrement resserré pour mieux s’accorder au titre dans les états développé et sticky.
- Le shell des fiches harmonise à 10 px les rayons de la barre latérale, de la topbar et de la surface d’identité du hero.
- Les usages concrets adoptent une graisse 500 et les paragraphes d’analyse retrouvent la couleur principale afin de maintenir une hiérarchie éditoriale lisible.
- La grande surface de travail du shell passe elle aussi à un rayon de 10 px, désormais cohérent avec la sidebar, la topbar et le hero.
- Toutes les surfaces rectangulaires d’une fiche outil utilisent désormais un rayon de 10 px ; seules les actions en pilule, icônes circulaires et marques conservent leur géométrie propre.
- Le verdict associe désormais la note à un indicateur directionnel haut, neutre ou bas, placé au centre vertical avant le score pour accélérer sa lecture sans créer un nouveau CTA.

## 2026-08-24 · Hiérarchie des actions sur les fiches outils

- « Ajouter à ma stack » reste le seul CTA principal plein dans le contenu de la fiche.
- « Visiter le site » devient une action externe secondaire, claire et bordée, dont le texte et l’icône utilisent l’accent ToolTrim pour rester repérables sans concurrencer le CTA principal.
- L’accès global « Ma stack » conserve son rôle de navigation dans la topbar avec un traitement utilitaire discret sur les fiches outils.
- Le verdict ToolTrim est désormais présenté comme une information statique : le lien, la flèche directionnelle et les états de survol ont été retirés.
- La compaction du hero se déclenche dès qu’il atteint sa position sticky, et non après le passage de toute sa hauteur développée, ce qui synchronise la transition avec le contenu quelle que soit la longueur de la fiche.
- Le hero abandonne la composition publicitaire en deux colonnes : l’identité éditoriale passe en premier avec le logo associé au nom, tandis que l’image OG devient un support visuel pleine largeur placé sous les informations et disparaît dans l’état sticky compact.
- Le support visuel devient un viewer média unique pouvant combiner image OG, captures supplémentaires et vidéos officielles ; les miniatures permettent de changer de média sans allonger le hero et le lecteur vidéo n’est chargé qu’après une action explicite.
- Deel sert de premier cas complet avec son image OG et une démo de plateforme issue de sa chaîne YouTube officielle, vérifiée via oEmbed.
- Le hero ne répète plus la formule SEO « Avis, prix et alternatives » ni le prix : ces informations restent dans leurs sections dédiées, tandis que l’ouverture se concentre sur le nom, la catégorie et la promesse de l’outil.
- La galerie du hero adopte une grille de deux médias côte à côte inspirée de la référence ; au-delà de deux éléments, le slider avance par paire, tandis que le mobile conserve une carte principale et un aperçu horizontal de la suivante.

## 2026-08-18 · Pilote d’extension du catalogue canonique

- Trois nouvelles identités explicites ont été préparées : Audionotes, Jenni AI et VisualCV ; les index locaux et le manifeste passent de 1 126 à 1 129 outils.
- Les sources tarifaires officielles ont été collectées avec des adaptateurs dédiés et un éditorial complet FR/EN sans montants dans la prose canonique.
- Audionotes et Jenni passent les gates éditoriaux et tarifaires ainsi que le dry-run transactionnel avec rollback stable.
- VisualCV reste bloqué : son prix présenté par mois est facturé trimestriellement, engagement que le contrat canonique actuel ne représente pas sans ambiguïté.
- Les trois identités publiques et leur présence dans le manifeste matérialisé ont été créées dans Supabase.
- Après autorisation explicite, Audionotes et Jenni ont été publiés en canonical avec leurs contenus FR/EN et leurs observations tarifaires approuvées ; VisualCV reste volontairement en fallback legacy.
- Le contrôle global reflète désormais l’architecture hybride réelle : parité entre identités et manifeste, deux localisations pour chaque outil projeté, aucune fiche canonical absente de la projection et suivi explicite des fallbacks legacy.

---

## 2026-08-18 · Recherche globale, couvertures et seuils de lisibilité

- Les articles utilisent leur image de couverture avec un pictogramme de repli lorsqu'aucun visuel n'est disponible.
- Les métadonnées passent à un corps minimal de 13 px et les libellés de navigation à 15 px.
- Les titres gagnent un niveau de corps sans alourdir la composition.
- Les gris secondaires utilisent une opacité renforcée du texte principal afin de préserver le contraste dans les deux thèmes.

---

## 2026-08-18 · Fil d’Ariane JSON-LD dédupliqué

- Les fiches outils, comparatifs et guides ne publient plus un second `BreadcrumbList` depuis leur composant visuel.
- Le schéma canonique généré par chaque page reste la seule source structurée.
- Le libellé anglais de catégorie retombe désormais sur le libellé principal lorsqu’il est absent.
- La correction vise l’erreur Google Search Console sur `itemListElement.name` observée pour Red Giant.

---

## 2026-08-18 — Footer recentré sur la décision

- Le footer se termine désormais par deux suites logiques du parcours : composer sa sélection d’outils ou explorer le catalogue.
- La promesse évite la contradiction entre choix et découverte, et formule directement la réduction des abonnements inutiles.
- Les liens sont regroupés par intention — décider, explorer, comprendre ToolTrim — plutôt que par taxonomie interne.
- Le traitement visuel abandonne le grand panneau sombre et le wordmark décoratif au profit d’une surface claire, d’une marque compacte et d’une grille de liens plus fine inspirée des proportions du footer OpenAI.
- La date de mise à jour générée automatiquement a été retirée afin de ne pas simuler une fraîcheur éditoriale.
- Les actions produit restent visibles sans dominer la navigation de fin de page.

---

## 2026-08-17 — Grille Explorer réalignée

- La fiche source et les six premières recommandations forment désormais un bloc à deux colonnes dont les bords supérieur et inférieur sont strictement alignés.
- Les recommandations suivantes repartent sur une grille pleine largeur, sans effet de masonry ni remontée indépendante des colonnes.
- Les variantes tablette et mobile conservent une lecture régulière en trois, deux puis une colonne.
- Validation : build production PASS et contrôle navigateur sur l’exploration autour de Figma Tokens.

---

## 2026-08-17 — Story scénographie Atelier Hors-Champ

- Nouvelle Story fictive consacrée à une agence de scénographie, depuis la maquette et les essais lumière jusqu’au montage et à l’ouverture de l’exposition.
- Le récit distingue les outils du jugement métier : la stack accompagne les changements d’échelle sans remplacer les arbitrages spatiaux, matériels ou humains.
- Direction photographique originale en quatre images : documentaire de chantier cinématographique, cadrages obliques, flash latéral, bois brut, textile indigo et lumière tungstène — sans portrait corporate ni écran décoratif.
- Sources éditoriales synchronisées dans `src/data` et `public/data`, avec métadonnées SEO et déclaration fictive explicite.

---

## 2026-08-17 — Visuel ChatGPT ressourcé

- La couverture ChatGPT utilise désormais une capture publique et actuelle de la page produit officielle française.
- La capture exclut toute session et donnée personnelle, tout en conservant le format historique 1200 × 630 utilisé par les cartes et les métadonnées sociales.
- Source : https://chatgpt.com/fr-FR/overview/ (consultée le 17 août 2026).

---

## 2026-07-31 — Performance mobile de l’accueil

- Le fond du hero est désormais servi en WebP responsive : 51 Ko sur mobile et 193 Ko sur grand écran, contre 1,3 Mo pour la PNG d’origine.
- L’image LCP possède des dimensions intrinsèques et une priorité de téléchargement élevée ; le navigateur sélectionne la variante adaptée au viewport.
- La section « Outils en vedette » réserve sa géométrie pendant le chargement Supabase afin que l’apparition des recommandations ne décale plus tout le catalogue.
- Le skeleton reprend la grille responsive et les proportions finales des cartes, sans animation ni contenu annoncé aux technologies d’assistance.
- Les couvertures et logos visibles sur l’accueil sont maintenant servis localement en WebP dimensionnés, ce qui supprime les téléchargements d’images OG tierces sur cette route.
- L’accueil utilise un index éditorial de 12 guides par langue au lieu de charger les catalogues d’articles complets ; le générateur est intégré au build de production.
- Le prérendu des trois routes d’accueil annonce l’image LCP dans le document initial avec un preload responsive, avant l’exécution de React.
- Validation : build production et prérendu PASS, rendu Chrome contrôlé à 390 × 844 et 1440 × 1000, variante WebP correcte, aucune erreur d’overlay et CLS local mesuré à 0,00026.

---

## 2026-07-28 — Typographie des catalogues et des fiches harmonisée

- Les index Outils, Stacks et Comparatifs utilisent désormais le même token de titre de page, la même famille Inter Tight et les mêmes paramètres de graisse, d’interlettrage et de hauteur de ligne.
- La navigation, les commandes de filtre, la recherche et le tri partagent une échelle UI unique afin d’éviter les écarts subtils entre les trois routes.
- Les cartes conservent leur densité propre, mais leurs rôles sont normalisés : titre décisionnel, libellé, métadonnée, résumé et CTA suivent chacun un token commun du design system.
- Les styles calculés ont été contrôlés côte à côte dans le navigateur : H1 56/500, navigation 15/500–620, métadonnées 14/400, labels 11/700 et titres décisionnels fluides 25–32/600 sur desktop.
- Les fiches Outil, Stack et Comparatif reprennent cette même hiérarchie : H1 56/500, chapô 19/400 et titres de section 31/620 sur le viewport de contrôle.
- Les anciennes variantes de détail qui mélangeaient Inter Tight et Uncut Sans, un H1 Outil à 820 et des sections Stack à 51 px sont neutralisées par une couche canonique commune.
- Contrôle navigateur effectué sur Notion, Stack dev freelance et ChatGPT vs Claude, puis build production et prérendu validés.

## 2026-07-28 — Respiration supérieure des heroes catalogue

- Les pages catalogue gagnent une marge haute plus éditoriale avant leur titre, alignée sur le rythme de la référence.
- La distance entre le titre et la navigation reste compacte afin de ne pas recréer un hero surdimensionné.
- Les valeurs tablette et mobile sont ajustées séparément pour conserver une entrée de page équilibrée.

## 2026-07-28 — Chargement progressif des comparatifs

- L’index Comparatifs monte désormais 12 cartes au premier affichage au lieu de toute la collection.
- Un bouton charge les résultats suivants par lots de 12 et indique combien de comparatifs restent à découvrir.
- Une recherche, un changement de catégorie ou de tri réinitialise automatiquement la liste à son format court.

## 2026-07-28 — Actions des catalogues harmonisées

- Les commandes Filtrer, Rechercher et Trier utilisent désormais le même format circulaire 40 × 40 px, des icônes de 18 px et un espacement constant de 4 px.
- Les états de survol et de focus sont partagés sur Outils, Catégories, Stacks, Comparatifs et Guides.
- La recherche fermée ne peut plus se compresser sous la commande de tri : le groupe reste aligné et sans chevauchement, quelle que soit la longueur de la navigation thématique.

---

## 2026-07-28 — Mode recherche stable dans les catalogues

- Sur Outils, Catégories, Stacks, Comparatifs et Guides, l’ouverture de la recherche remplace désormais la navigation thématique au lieu de la compresser.
- Les commandes Filtrer et Trier conservent leur position pendant la saisie, sans libellé tronqué ni débordement horizontal.
- Une croix reste toujours disponible pour quitter le mode recherche ; la touche Échap ferme également le champ et réinitialise la requête.

---

## 2026-07-28 — En-têtes et filtres des catalogues simplifiés

- Les index Outils, Catégories, Stacks, Comparatifs et Guides partagent désormais une même architecture d’en-tête : titre court, espace éditorial maîtrisé, navigation thématique et commandes sur une seule ligne.
- Les filtres secondaires des catalogues sont regroupés derrière une action `Filtrer`, tandis que recherche, compteur et tri conservent une place stable et prévisible.
- Les thèmes des Guides ont été intégrés à la ligne de commandes afin de supprimer la double barre.
- Les suggestions populaires ont été retirées de l’en-tête Comparatifs et remplacées par un tri explicite `Sélection / A → Z`.
- La recherche globale du shell s’efface sur les catalogues : il ne reste qu’une recherche contextuelle, au même niveau que les filtres et le tri.
- Le sticky reste pleine largeur, léger et contrasté, sans coque supplémentaire ni double barre.
- Les breadcrumbs ont été retirés du HTML de ces cinq index et les anciens `padding-top` des conteneurs neutralisés : le titre, la barre et la première rangée suivent désormais un rythme vertical unique, sans espace fantôme.
- L’écart titre–commandes a été resserré et la barre Stacks ne repasse plus sur deux lignes aux grands écrans ; compteur, tri et accès Ma stack restent lisibles pendant le scroll.
- Les séparateurs et compteurs de volume ont été retirés des barres de catalogue. Filtre, recherche et tri sont désormais des commandes iconiques alignées à droite, avec leurs libellés conservés pour l’accessibilité.

---

## 2026-07-28 — Identité visuelle des collections de stacks

- Les collections de la page d’accueil utilisent neuf palettes de dégradés granuleux inspirées des références fournies, sans dépendre d’images bitmap figées.
- Chaque stack possède un pictogramme géométrique, un verbe d’usage et son intitulé directement intégrés au visuel.
- Les libellés restent du vrai contenu HTML, localisé et accessible ; les formes restent vectorielles et nettes à toutes les résolutions.
- Les trois univers éditoriaux reprennent le système complet : dégradé granuleux, pictogramme métier, forme géométrique et nom de l’univers directement dans le visuel.
- Le visuel d’univers ne privilégie plus artificiellement le premier outil : il ouvre la catégorie, et les trois premiers outils retrouvent tous le même traitement dans la liste.
- La section Nouveautés abandonne ses éléments flottants au profit d’une seule surface éditoriale dense, structurée par des séparateurs internes discrets et adaptée de quatre à une colonne.

---

## 2026-07-28 — Allègement prioritaire du catalogue Stacks

- `/stacks` ne charge plus le catalogue riche `stacks.ts` : un index dédié conserve uniquement les 212 stacks, leurs facettes pré-calculées et les 395 outils nécessaires aux aperçus des cartes.
- La recherche plein texte est préparée au build et les calculs de disponibilité des facettes sont différés jusqu’à l’ouverture du panneau de filtres.
- La requête Supabase `tools` de `useToolSummaries()` est supprimée du chargement de cette page.
- Le générateur de l’index catalogue est exécuté automatiquement avant chaque build production pour éviter toute dérive avec les fiches détail.
- Poids dédié au catalogue de la route : environ 164 Ko gzip auparavant contre 107 Ko gzip après découpage, soit une réduction d’environ 35 %. Le bundle riche de 141 Ko gzip est désormais téléchargé uniquement à l’ouverture d’une fiche Stack.
- Validation : TypeScript, build/prérendu de 424 pages stack, inventaire réseau de la liste et d’une fiche détail, recherche, filtres, 12 cartes progressives et rendu mobile 390 × 844 sans débordement.

---

## 2026-07-28 — Tutoriels officiels sur les fiches outils prioritaires

- Notion, Figma, Canva, Loom et Linear affichent une vidéo officielle vérifiée sur leur vue d’ensemble FR/EN.
- Le lecteur YouTube en mode confidentialité renforcée n’est créé qu’après un clic explicite ; la page charge d’abord une vignette légère et accessible.
- Les métadonnées éditoriales (titre localisé, auteur, durée, dates et source) vivent dans un registre partagé, sans modifier les 1 126 fiches du catalogue.
- Les pages concernées publient un balisage `VideoObject` issu de la même source que le contenu visible.
- Validation : TypeScript, build production et prérendu, puis rendu navigateur desktop 1280 × 900 et mobile 390 × 844 sans débordement horizontal.

---

## 2026-07-28 — Guide « Visualiser sa stack SaaS »

- Le brouillon initial est remanié dans le ton éditorial ToolTrim : angle direct, promesse resserrée, distinction entre inventaire financier et compréhension d’un workflow.
- La promesse de « Board façon Pinterest », absente du produit actuel, est remplacée par une présentation fidèle de Ma stack et d’Explorer.
- Trois photographies éditoriales locales donnent du rythme à l’article : surcharge numérique, cartographie du workflow et décision de simplification.
- Le CTA final ouvre `/fr/ma-stack` et invite à commencer par les outils réellement utilisés cette semaine.
- Le guide est ajouté aux sources française embarquée et publique, avec métadonnées SEO et date de publication.

---

## 2026-07-27 — Réparation et refonte de l’index Guides

- `GuidesPage` ne réutilise plus les cards `sk-*` de Stacks, dont la nouvelle structure créait de grandes zones vides sur `/fr/guides`.
- Le premier article reçoit une ouverture éditoriale large ; les suivants utilisent une grille `gi-card` dédiée, responsive de trois à une colonne.
- Les cards de grille adoptent la logique ouverte ToolTrim : visuel autonome arrondi, aucun cadre autour du texte, 36 px entre colonnes et 64 px entre rangées ; la grille reste limitée à trois colonnes sur desktop.
- Les visuels reprennent l’image OG d’un outil cité avec fallback logo, sans dépendre d’un champ image article absent du modèle courant.
- Les thèmes deviennent des tags de filtrage visibles, une recherche plein texte est ajoutée et le compteur reflète les résultats.
- La section « Par thème », dont les liens ne filtraient rien, est supprimée.
- Validation : TypeScript, build production, recherche et rendu navigateur desktop/mobile.

---

## 2026-07-27 — Cards Stacks enrichies par les visuels OG

- Les résultats de `/fr/stacks` passent d’une grille de petites cards textuelles à une liste de cards larges, plus éditoriales et plus faciles à parcourir.
- Chaque card se limite à l’identité de la stack, son budget, son nombre d’outils et l’action d’ouverture ; le verdict, le niveau et les blocs de contexte sont réservés à la fiche détail.
- Une galerie de quatre outils exploite en priorité leurs images OG, avec le fallback logo partagé du catalogue et un aperçu des outils restants.
- Les rôles couverts ferment la card sous forme de tags compacts, à la manière des compétences de la référence visuelle.
- Un nuage de navigation propose six besoins généralistes sous le titre. Un clic remplace ce premier niveau par six spécialités contextualisées ; un bouton Retour restaure les besoins.
- Les deux niveaux restent synchronisés avec les facettes Objectif et Spécialité ainsi qu’avec l’URL, et défilent horizontalement sur mobile.
- Une séparation et le titre « Explorer les stacks » distinguent clairement la navigation éditoriale des filtres structurés.
- Le responsive conserve deux visuels utiles sur mobile sans débordement horizontal.
- Validation : build production, rendu desktop et viewport mobile 390 × 844.

---

## 2026-07-27 — Barre sticky canonique des catalogues

- Les catalogues Outils, Stacks, Guides, Catégories et Comparatifs partagent désormais le même hook de détection, la même hauteur de 68 px et le même traitement glass au scroll.
- La page Stacks adopte aussi la composition interne canonique : groupe de filtres, recherche compacte avec effacement, compteur de résultats et tri dans une seule barre.
- Le compteur et le tri spécifiques auparavant répétés sous le sticky Stacks sont supprimés.
- Vérification navigateur comparative Outils / Stacks : padding, espacements, hauteur des contrôles, position sticky, fond translucide et flou sont identiques.
- Le calque glass dépasse de 8 px au-dessus de la barre afin de masquer le fin gutter du workspace et empêcher le contenu défilant d’apparaître dans la jointure.
- Au scroll, la recherche globale disparaît mais l’accès Ma stack reste visible dans la barre unique ; le contenu du sticky lui réserve sa place sans chevauchement.
- Le passage à l’état sticky reçoit une micro-animation de 180 ms sur le glass, les contrôles et l’action Ma stack, neutralisée avec `prefers-reduced-motion`.
- Les washes colorés pleine largeur sont retirés de tous les catalogues : les pages reviennent sur un fond neutre commun et leur accent n’apparaît plus que dans le petit repère du fil d’Ariane.

---

## 2026-07-22 — Ouverture éditoriale du catalogue outils

- La sélection recommandée est ramenée de huit à trois outils afin de jouer un rôle éditorial clair plutôt que de dupliquer une rangée du catalogue.
- Le haut de page présente trois recommandations homogènes et amples, sans hiérarchie de taille arbitraire entre les outils.
- Un titre de section compact, son sous-titre rapproché et une action discrète laissent les visuels porter la présence éditoriale.
- Le catalogue complet retrouve sa propre entrée, son nombre de résultats et une séparation visuelle plus respirante.
- Sur tablette, les trois recommandations conservent le même ratio ; sur mobile, elles deviennent un rail horizontal homogène avec scroll snap.
- La hiérarchie typographique devient une règle globale : les H2 de section utilisent désormais une échelle compacte de 25 à 32 px, distincte des H1 et héros éditoriaux.
- L'accueil actif applique ce système à tous ses rails avec un sous-titre rapproché et des actions secondaires alignées à droite.
- Les composants partagés des fiches outil, comparatifs, guides, pages institutionnelles, catégories et FAQ sont raccordés aux mêmes tokens.
- Les actions secondaires des en-têtes de section partagent désormais `.tt-section-action` sur l'accueil, le catalogue et les sections éditoriales : même graisse, même flèche Lucide et même mouvement au survol.
- Les carrousels éditoriaux de l'accueil et le rail d'alternatives utilisent désormais les mêmes contrôles de 36px et la même pagination accessible ; les rails paginés de l'accueil acceptent aussi le balayage horizontal tactile.
- Les surfaces publiques sont ramenées à trois niveaux : média sans coque (18px), card informative bordée (12px) et panneau neutre sans double séparation (24px). Les ombres et translations des cards de stacks sont supprimées.

---

## 2026-07-22 — Socle d’accessibilité des parcours de découverte

- Audit Axe automatisé sur Catalogue, Recherche, Explorer et Ma Stack, sans violation critique ou sérieuse sur les quatre routes.
- Correction des filtres de recherche : abandon de la sémantique d’onglets incomplète au profit d’un groupe de filtres avec état `aria-pressed` explicite.
- Renforcement des contrastes des filtres, compteurs de résultats et métadonnées de la barre Ma Stack afin de respecter le seuil WCAG AA.
- Respect de `prefers-reduced-motion` sur les cards média et compactes : transitions neutralisées et zoom de miniature supprimé.
- Couverture Playwright des états de filtre, de la navigation clavier du menu contextuel, de la restitution du focus après Échap et de la réduction des animations.
- Nouvelle commande `npm run test:e2e:a11y` pour rejouer les garde-fous d’accessibilité.
- Cycle clavier complet des overlays : focus initial, confinement dans Recherche, Explorer et filtres Ma Stack, fermeture avec Échap puis retour au déclencheur.
- Recherche globale reliée explicitement à sa liste de résultats via `aria-controls` / `aria-activedescendant`, avec annonce vocale du nombre de résultats.
- Popovers de filtres nommés, focusés à l’ouverture et refermés sans perte de position clavier ; déclencheur Ma Stack synchronisé avec son état ouvert/fermé.
- Audit Axe étendu aux états ouverts des overlays, et pas seulement aux pages au repos.

---

## 2026-07-22 — Lancement des chantiers images, navigation et cohérence éditoriale

- Baseline versionnée des 17 références d’images locales déjà cassées et nouvelle commande `validate:card-images` qui bloque uniquement les régressions supplémentaires.
- Projection `getToolPresentation()` partagée par les cards média, décisionnelles et compactes pour normaliser nom, description localisée, prix mensuel, libellé de plan et remplaçabilité sans réécrire les données pendant la migration base de données.
- Audit éditorial non destructif du catalogue léger : slugs, catégories, descriptions FR/EN, prix et contradictions de remplacement, avec rapport JSON optionnel.
- Correction du choix du conteneur de scroll mobile : `#main-content` n’est retenu que lorsqu’il est réellement scrollable, sinon le document porte la mémorisation et la restauration.
- Couverture E2E de la continuité de navigation : nouvelle fiche en haut, retour catalogue restauré, rechargement profond réinitialisé et comportement mobile verrouillé.

---

## 2026-07-22 — Passe responsive globale catalogue, recherche, Explorer et Ma stack

- Recherche restructurée avec des classes `sp-*` dédiées : largeur intrinsèque des catégories corrigée à 320 px, onglets confinés à un rail horizontal et cibles tactiles portées à 40–44 px.
- Styles utilitaires dispersés de `SearchPage` remplacés par une architecture CSS responsive alignée sur les tokens du design system.
- Nouvelle couverture Playwright à 320, 768 et 1280 px sur `/tools`, `/search`, `/explorer` et `/ma-stack`, avec détection des débordements de page et contrôle de la largeur réelle des résultats.

---

## 2026-07-22 — Allègement du système de cards catalogue

- Suppression de la coque bordée autour des cards média du catalogue : la miniature, la typographie et l'espacement portent désormais la hiérarchie.
- Conservation des coques uniquement pour les variantes fonctionnelles et décisionnelles.
- Regroupement des actions « Explorer » et « Ajouter à la stack » dans un menu contextuel unique afin de réduire la concurrence visuelle.
- Miniatures autonomes avec rayon harmonisé et mouvement de survol discret.
- Réduction des piles de logos à 36px maximum, sans ombre ni animation décorative.
- Documentation des trois niveaux de profondeur de cards dans le design system.
- Renforcement du lien miniature-identité : espace interne resserré, titre plus distinctif et métadonnées ramenées à une échelle secondaire.
- Séparation des lignes de la grille portée à 44px pour éviter qu'un titre soit visuellement rattaché à la miniature suivante.
- Raffinement de la ligne d'identité sur le modèle des galeries éditoriales : logo 30px, titre 16px, catégorie et description 12px, menu compact 30px.
- Recomposition finale d'après Contra Projects : la zone sous l'image devient une légende unique (logo rond 24px, nom 15px, catégorie inline, menu 28px) et la description est retirée de la card média.
- Suppression du badge « ToolTrim Pick » des miniatures, dont le signal éditorial n'était pas explicite pour l'utilisateur.
- Allègement des prix en micro-label clair, harmonisation des miniatures par une bordure interne discrète et un zoom de survol contenu.
- Toute la légende produit est désormais cliquable ; le menu contextuel se ferme au clic extérieur, après une action et avec Échap.
- Mise en place d'une politique de miniatures `curated / og / fallback`, avec normalisation locale des captures ToolTrim et rejet runtime des images inférieures à 320×160.
- Ajout de `npm run audit:card-images` pour contrôler les fichiers locaux, les URLs, les réponses HTTP, les types MIME et les dimensions sans modifier les données.
- Navigation unifiée sur toute la surface des cards média, sans liens imbriqués, avec menu contextuel indépendant et focus clavier visible.
- Ajout d'un état de chargement stable pour les miniatures, d'un squelette respectant `prefers-reduced-motion` et de cibles tactiles de 44 px pour les actions.
- Exposition de `data-image-state` (`loading`, `ready`, `fallback`) pour les tests et diagnostics visuels.
- Consolidation des cards outils autour de trois usages explicites : média (`ToolCardEditorial`), décision (`variant="decision"`) et compacte (`ToolCardCompact`).
- Migration des résultats de recherche vers la card compacte partagée, avec cible principale complète et action Explorer indépendante.
- Suppression des anciens composants `ToolCard` et `ToolRowEditorial`, devenus orphelins après la migration du catalogue et des catégories.
- Ajout d'une suite Playwright dédiée aux cards média, compactes et décisionnelles, avec références visuelles desktop/mobile et contrats clavier/tactile.
- Nettoyage des coques CSS historiques `tc-card` et du bloc `tcr-*` ; les primitives d’image et de grille restent partagées sous `tc-*`.
- Les routes catalogue `/tools`, catégories, guides et articles consomment désormais `useToolSummaries()` au lieu de déclencher le chargement de `tools_v4.json`.
- Le texte de recherche du catalogue est calculé depuis l’index léger (identité, descriptions et signaux de classement), sans champs éditoriaux de fiche complète.
- Les quatre signaux nécessaires aux filtres de catégorie sont intégrés au résumé (`relevantFor`, alternatives, substituabilité), ce qui retire aussi `tools_v4.json` des fiches catégorie.

---

## 2026-07-16 — Brief d’industrialisation des fiches outils

- Ajout d’un brief Claude Code canonique pour auditer, rechercher, sourcer et enrichir les fiches outils par lots.
- Séparation explicite entre dossiers de recherche traçables et données éditoriales publiées dans le catalogue.
- Formalisation de la hiérarchie des sources, du traitement des conflits, du pricing et des règles anti-hallucination.
- Cartographie des champs ToolTrim vers leur emplacement dans la fiche afin de limiter répétitions et mauvais usages.
- Ajout de garde-fous pour Supabase, les champs de prescription et l’automatisation du scraping.
- Définition d’un lot pilote, de contrôles qualité, d’un format de compte rendu et d’un prompt maître prêt à exécuter.
- Ajout d’une architecture de migration vers Supabase comme source éditoriale unique, tout en conservant un snapshot de build indispensable au prerender SEO.
- Documentation des tables de recherche, claims, révisions, vues publiées, phases de suppression des JSON et gates anti-régression.

---

## 2026-07-16 — Stabilisation du scroll entre catalogue et fiches

- Le reset de scroll lors d’une navigation est exécuté avant le premier affichage de la nouvelle route.
- Le vrai conteneur de scroll est recalculé lors de chaque restauration pour couvrir AppShell, mobile et routes legacy.
- Le document et le rail interne sont remis à zéro lors d’une navigation classique.
- Désactivation de l’ancrage automatique sur le contenu principal afin qu’une fiche chargée progressivement ne maintienne pas le footer dans le viewport.

---

## 2026-07-16 — Lancement de la roadmap Ma stack + Explorer

- La roadmap Ma stack existante a été réorientée pour intégrer le pivot vers l’exploration contextuelle télescopique.
- Le chantier est organisé en six étapes : checkpoint, qualité des relations, micro-interactions, contenu catalogue, validation utilisateur et performance/préproduction.
- Les invariants produit, critères de sortie et limites du MVP sont désormais explicites dans `docs/MA_STACK_ROADMAP.md`.
- La roadmap générale référence maintenant les deux documents actifs : diagnostic et Ma stack + Explorer.
- Le checkpoint technique passe sur TypeScript, design tokens, build, 54 tests Ma stack et 10 parcours E2E.
- La CI exécute désormais `npm run test:ma-stack`. Le seul test global restant en échec est le scénario diagnostic GO14 `marc-under-instrumented` (74 pour un seuil de 80), conservé comme dette dédiée sans abaissement artificiel du seuil.

---

## 2026-05-23 — Sprint 77 : Palette chromatique Awwwards — tout = var(--color-text)

### Objectif
Appliquer le vrai système de couleur de la référence Awwwards (`awwwards.com/jobs/senior-developer-cape-town.html`) : **une seule couleur pour tout** — texte ET bordures. Inspecté en live via computed styles JS (`rgb(34,34,34)` pour tout sur fond `#F8F8F8`). La hiérarchie se crée uniquement par la taille (`10px` label → `20px` décision) et le poids (`500` → `300`), pas par la couleur.

### Changements CSS (`src/index.css`)

#### Bordures : `var(--color-border)` / `var(--color-border-soft)` → `var(--color-text)` sur tous les éléments `cp-crit-table-*`
- `.cp-criterion-table` border : `1px solid var(--color-border, #DADAD4)` → `1px solid var(--color-text)`
- `.cp-crit-table-head` border-bottom : `1.5px solid var(--color-border)` → `1px solid var(--color-text)`
- `.cp-crit-table-th:first-child` border-right : `var(--color-border)` → `var(--color-text)`
- `.cp-crit-table-block` border-bottom : `var(--color-border-soft)` → `var(--color-text)`
- `.cp-crit-table-label-row` border-bottom : `var(--color-border-soft)` → `var(--color-text)`
- `.cp-crit-table-tool:first-child` border-right : `var(--color-border-soft)` → `var(--color-text)`
- Mobile : `.cp-crit-table-tool:first-child` border-bottom : `var(--color-border-soft)` → `var(--color-text)`

#### Couleur des labels TH : `var(--color-muted)` → `var(--color-text)`
- `.cp-crit-table-th` color : `var(--color-muted, #6F6F68)` → `var(--color-text)`
- `.cp-crit-table-label` color : `var(--color-muted, #6F6F68)` → `var(--color-text)`

#### Typographie TH : ajustée pour correspondre aux mesures Awwwards exactes
- `.cp-crit-table-th` padding : `14px 20px` → `16px` (uniforme, comme Awwwards)
- `.cp-crit-table-th` font-weight : `700` → `500`
- `.cp-crit-table-th` letter-spacing : `0.08em` → `0.05em`
- `.cp-crit-table-label` font-weight : `700` → `500`
- `.cp-crit-table-label` letter-spacing : `0.08em` → `0.05em`
- `.cp-crit-table-label-row` padding : `18px 20px 14px` → `20px 16px 16px`

#### Typographie décision + outil : taille grande + poids léger (style TD Awwwards)
- `.cp-crit-table-decision` font-size : `clamp(14px, 1.3vw, 16px)` → `clamp(16px, 1.5vw, 20px)`
- `.cp-crit-table-decision` font-weight : `600` → `300`
- `.cp-crit-table-decision` line-height : `1.35` → `1.3`
- `.cp-crit-table-tool` padding : `14px 20px` → `20px 16px`
- `.cp-crit-table-tool-text` color : `var(--color-muted)` → `var(--color-text)`
- `.cp-crit-table-tool-text` font-weight : `(non défini)` → `300`
- `.cp-crit-table-tool--winner` : suppression du `color` (identique) — différenciation uniquement par `font-weight: 500`
- Mobile : `.cp-crit-table-decision` font-size : `14px` → `16px`, padding uniforme `16px`

### Résultat visuel
- **Dark (section 02)** : bordures `#DEDED6` sur fond `#111111` — grille claire éditoriale
- **Light (section 03)** : bordures `#222222` sur fond `#F1F1EC` — identique à la référence Awwwards
- Système monochrome : zéro couleur secondaire dans les tableaux, tout repose sur contraste taille/poids

---

## 2026-05-23 — Sprint 76 : Layout pleine largeur + harmonisation dark/light

### Objectif
Supprimer le layout 2 colonnes (`cp-section-grid` heading gauche / tableau droite) sur les sections 02 et 03. Titre en pleine largeur, tableau en pleine largeur en dessous. Harmoniser toutes les couleurs hardcodées des composants de comparaison via les variables CSS `var(--color-*)`.

### Changements layout (`src/pages/ComparePage.tsx`)
- **Section 02** : suppression de `cp-section-grid` + `cp-section-heading` → structure plate avec `cp-matrix-header` (counter → eyebrow → title → intro) puis `cp-criterion-table` en pleine largeur
- **Section 03** : idem, avec `cp-matrix-header` incluant aussi `cp-matrix-intro` + `cp-cost-reco` avant le tableau

### Harmonisation CSS (`src/index.css`)
- **`.cp-eyebrow`** : `color: #6F6F68` → `var(--color-muted, #6F6F68)`, `margin-bottom: 28px → 16px`
- **`.cp-title`** : `color: #222222` → `var(--color-text, #222222)`, `max-width: 620px → none`, `font-size` max étendu à 44px
- **`.cp-matrix-intro`** : `color: #9A9A92` → `var(--color-muted, #6F6F68)`
- **`.cp-matrix-header`** : `margin-bottom: 32px → 40px`
- **`.cp-section-counter`** : `color: #E4E4DF` → `var(--color-border, #DADAD4)` — fantôme architectural subtil dans les deux modes
- **`.cp-section--tipping .cp-section-counter`** : `rgba(255,255,255,0.1)` → `rgba(255,255,255,0.08)` — encore plus discret
- **`.cp-cost-reco`** : `border-top: #CECECA` → `var(--color-border-soft)`, texte `#3A3A38` → `var(--color-text)`

### Résultat
- Sections 02 et 03 : titre pleine largeur → table pleine largeur, rythme vertical clair
- Mode sombre : tous les textes lisibles via variables CSS
- Mode clair (section 03) : variables light-mode scoped (Sprint 75) + harmonisation confirmée

---

## 2026-05-23 — Sprint 75 : cp-criterion-table — pattern Awwwards (container bordé + grid)

### Objectif
Remplacer `cp-editorial-rows` (liste ouverte sans bordure) par `cp-criterion-table` : un composant grille bordée arrondie identique au pattern Awwwards jobs/profil (WORKS|SOTM|SOTD|HM, DATE|CATEGORIES|COUNTRY|TYPE). Analyse directe de `awwwards.com/RezoZero` et du détail d'offre emploi avant toute implémentation.

### Pattern de référence extrait (Awwwards)
- Container : `border: 1px solid`, `border-radius: 12px`, `overflow: hidden`
- Header row : labels uppercase 11px, `border-bottom: 1.5px`, vertical divider `border-right: 1px`
- Data rows : label kicker (10px uppercase) + décision (16px 600) sur pleine largeur, séparée par `border-bottom: 1px soft`
- Cells outils : 2 colonnes 1fr/1fr, `border-right: 1px soft` sur première, padding 14px 20px
- Gagnant : `font-weight: 500` + `color-text` vs `color-muted` seul — zéro badge

### Nouveaux composants CSS (`src/index.css`)
- **`.cp-criterion-table`** : container bordé arrondi 12px, `overflow: hidden`
- **`.cp-crit-table-head`** : grid 1fr/1fr, `border-bottom: 1.5px`
- **`.cp-crit-table-th`** : flex logo+nom, uppercase 11px, `border-right` sur premier
- **`.cp-crit-table-block`** : bloc par critère, `border-bottom: 1px soft`
- **`.cp-crit-table-label-row`** : padding 18px 20px, `border-bottom: 1px soft`
- **`.cp-crit-table-label`** : kicker 10px uppercase +0.08em muted
- **`.cp-crit-table-decision`** : `clamp(14px, 1.3vw, 16px)` 600, `color-text` — hero de la ligne
- **`.cp-crit-table-tools`** : grid 1fr/1fr, vertical divider sur première cellule
- **`.cp-crit-table-tool-text`** : 13px muted par défaut, `font-weight: 500` + `color-text` si winner
- **`.cp-section--cost`** : ajout variables CSS light-mode scopées (`--color-text: #222222` etc.) pour corriger les couleurs sur le fond `#F1F1EC` dans un contexte dark global

### Changements TSX (`src/pages/ComparePage.tsx`)
- Sections 02 et 03 : `cp-editorial-rows` → `cp-criterion-table` avec `cp-crit-table-*`
- Logos outils réduits à 16px dans le header (était 20px)
- Structure : header outils → N blocs (label-row + tools-row)

---

## 2026-05-23 — Sprint 74 : cp-editorial-rows — remplacement cp-matrix sections 02 et 03

### Objectif
Remplacer la grille `cp-matrix` à 4 colonnes (critère | toolA badge | toolB badge | décision) par un format éditorial sans cellules, verdict en tête de ligne. Inspiré d'une analyse approfondie de sites Awwwards (The Pudding, Pitch, Stripe, Are.na) : pas de tableaux, pas de cases — hiérarchie par typographie et règles horizontales seules.

### Principe de conception
- **Verdict-first** : la décision (texte le plus grand, le plus visible) précède les données des outils
- **Pas de cellules, pas de bordures de case** : règles horizontales `border-bottom` uniquement
- **Critère comme ancre micro-label** : uppercase, muted, 11px — posture de kicker
- **Distinction gagnant par couleur texte uniquement** : `var(--color-text)` vs `var(--color-muted)` — pas de badges, pas d'icônes

### Nouveaux composants CSS (`src/index.css`)
- **`.cp-editorial-rows`** : conteneur, `width: 100%`
- **`.cp-editorial-colheads`** : 2 colonnes 1fr/1fr, séparées par `border-bottom: 1.5px`
- **`.cp-editorial-colhead`** : flex avec logo outil (20px) + nom, 13px 600
- **`.cp-editorial-row`** : `padding: 28px 0 24px`, séparé par `border-bottom: 1px soft`
- **`.cp-editorial-row-label`** : kicker 11px uppercase +0.08em, couleur muted
- **`.cp-editorial-row-decision`** : `clamp(16px, 1.5vw, 19px)` 600 -0.025em, max-width 68ch — texte hero de la ligne
- **`.cp-editorial-row-tools`** : grille 2 colonnes 1fr/1fr, gap 32px
- **`.cp-editorial-tool-label`** : micro-label outil 10px uppercase, muted
- **`.cp-editorial-tool-text`** : 13px muted par défaut
- **`.cp-editorial-tool--winner`** : override `color-text` sur label et texte
- Toutes les couleurs via variables CSS (`var(--color-text)`, `var(--color-muted)`, `var(--color-border)`, `var(--color-border-soft)`) — compatible thème sombre

### Changements TSX (`src/pages/ComparePage.tsx`)
- **Section 02** (Critères décisifs) : `cp-matrix` 4 colonnes → `cp-editorial-rows` avec `decisiveCriteria.slice(0, 6)`, `getCriterionLevels()` pour déterminer le gagnant
- **Section 03** (Coût réel) : `cp-matrix` coûts → `cp-editorial-rows` avec `costReality`, pas de distinction gagnant (neutre)
- Les deux sections conservent les entêtes colonnes avec logos outils (`<ToolLogo size={20} />`)

---

## 2026-05-23 — Sprint 73 : Compteurs architecturaux + section sombre tipping point

### Objectif
Différenciation architecturale des sections 02–05 par grands numéros de section, et inversion tonale de la section 05 (Tipping Point) pour signal de rupture.

### Nouveaux composants CSS (`src/index.css`)
- **`.cp-section-counter`** : compteur architectural `clamp(72px, 7vw, 96px)`, Uncut Sans 700, `letter-spacing: -0.07em`, couleur `var(--color-border, #DADAD4)` (muted structurel, pas décoratif)
- **`.cp-section--tipping`** : modificateur dark `background: #111111`, texte `#DEDED6`, muted `#8A8A82`, border `#2E2E2E` — variables CSS locales scoped à la section
- **`tt-button-light`** : variante bouton pour contexte sombre — border + texte `#DEDED6`, hover fond `#DEDED6` texte `#111111`

### Changements TSX (`src/pages/ComparePage.tsx`)
- Sections 02–05 : ajout `<span className="cp-section-counter">02</span>` etc. avant l'eyebrow label dans la colonne gauche
- Section 05 (`cp-section--tipping`) : classe sombre appliquée, bouton CTA switché vers `tt-button-light`
- Verdict bump : `cp-section-heading` augmenté pour section 02 (hiérarchie décisive)

---

## 2026-05-22 — Sprint 72 : Refonte tronçon 02–04 ComparePage

### Objectif
Différenciation visuelle des trois sections identiques (02 Critères / 03 Coût réel / 04 Ce qui change vraiment). Supprimer l'effet "trois tables identiques" signalé dans l'audit /impeccable critique.

### Corrections CSS (`src/index.css`)
- **`.cp-section-heading .cp-eyebrow`** : override `margin-bottom: 12px` (réduit dans contexte grille éditoriale)
- **`.cp-section--cost`** : fond `#F1F1EC` (surface-soft) pour isoler visuellement la section Coût réel
- **`.cp-cost-reco`** : nouveau composant — recommandation intégrée dans la colonne gauche (verdict avant matrice), séparée par `border-top: 1px solid #CECECA`
- **`.cp-verdict-list` / `.cp-verdict-item`** : nouvelle structure 2 colonnes (critère+outils gauche, verdict droite) pour section 04 — remplace `cp-table` 4 colonnes
- Classes associées : `cp-verdict-item-num`, `cp-verdict-item-criterion`, `cp-verdict-item-tools`, `cp-verdict-item-tool`, `cp-verdict-item-tool-name`, `cp-verdict-item-tool-value`, `cp-verdict-item-tool-note`, `cp-verdict-item-tool--win`, `cp-verdict-item-right`, `cp-verdict-item-verdict`
- Responsive 900px : `cp-verdict-item` passe en 1 colonne, verdict sous les outils avec `border-top`

### Corrections TSX (`src/pages/ComparePage.tsx`)
- **Section 02** : `cp-matrix-header` → `cp-section-grid` avec `cp-section-heading` gauche + `cp-matrix` droite (layout éditorial 2 colonnes)
- **Section 03** : fond `cp-section--cost` + `cp-section-grid` avec recommandation intégrée dans colonne gauche (`cp-cost-reco`) — verdict exposé avant la matrice, `cp-cost-callout` supprimé
- **Section 04** : `cp-table` 4 colonnes → `cp-verdict-list` (liste numérotée, verdict en colonne droite comme hero de chaque ligne)

### Résultat
- Section 02 : grille éditoriale, contexte ancré à gauche, matrice à droite
- Section 03 : surface distincte (`#F1F1EC`), recommandation exposée avant les données
- Section 04 : format liste décisionnelle, numérotée, verdict mis en valeur

---

## 2026-05-22 — Sprint 71 : Comparatif — audit hiérarchie et fluidité

### Objectif
Corrections issues de l'audit /comparatif/* : espacement, hiérarchie typographique, logo symétrie, badges, CTA trop intrusif, ordre hero.

### Corrections
- **`src/index.css`** — `--tt-size-section-h` max réduit de 76px → 56px (clamp 40–56px)
- **`src/index.css`** — `--tt-size-cta-h` max réduit de 56px → 36px (clamp 22–36px) : CTA Diagnostic moins agressif
- **`src/index.css`** — `.cp-hero-title` margin-bottom 20px → 28px (respiration H1/H2)
- **`src/index.css`** — `.cp-hero-duel-logo` : ajout `width: 48px; height: 48px` pour symétrie des logos dans les cartes héro
- **`src/index.css`** — `.cp-section-grid` gap 80px → 60px
- **`src/index.css`** — `.cp-matrix-badge--sufficient` : fond `#F3F3EE` (badge visible sans couleur agressive)
- **`src/index.css`** — `.cp-cta-band .cp-container` : suppression du box blanc/bordé → border-top éditorial seul
- **`src/pages/ComparePage.tsx`** — Hero : contrat ToolTrim déplacé AVANT les cartes duel (verdict avant tools)
- **`src/pages/ComparePage.tsx`** — Label tipping point : "Passe à l'autre si" → "Bascule si"

---

## 2026-05-22 — Context impeccable : PRODUCT.md + DESIGN.md

### Objectif
Installer le contexte de design ToolTrim pour le skill `/impeccable`.

### Fichiers créés
- **`PRODUCT.md`** — register `brand`, utilisateurs, personnalité, anti-références, 5 principes
- **`DESIGN.md`** — système visuel complet : North Star "Le Conseiller Silencieux", palette achromatique, règles nommées
- **`.impeccable/design.json`** — sidecar avec 5 composants HTML/CSS, tonal ramps, narrative

---

## 2026-05-21 — Sprint 77 : Comparatif — comportement post-vigilance + polish CTA band

### Objectif
Affiner le hover des cartes erreurs, le padding mobile, et nettoyer le CTA band final (inline styles → classes).

### Corrections

**`src/index.css`**
- Ajout `transition` + `.cp-pitfall-card:hover` : `border-color #B8B8B2`, `background #FDFDFB` — signal discret sans scale ni ombre.
- Ajout `@media (max-width: 480px)` : padding carte `22px 20px 24px`.
- `.cp-cta-band .cp-container` : padding top/bottom 36px (vs 28px).
- Ajout `.cp-cta-band-desc` : classe CSS pour la description (remplace inline style `fontSize: 17, color: #6F6F68`).
- Ajout responsive ≤640px : padding conteneur 28px 20px, bouton pleine largeur.

**`src/pages/ComparePage.tsx`**
- CTA band : remplacement du `<Link>` avec inline styles + `onMouseEnter/Leave` par `className="tt-button-primary"`.
- CTA band : remplacement du `<p style={...}>` par `<p className="cp-cta-band-desc">`.
- Suppression des 2 handlers `onMouseEnter` / `onMouseLeave` — le hover est désormais en CSS pur.

**`docs/DESIGN_SYSTEM.md`**
- Section `cp-pitfall-*` mise à jour avec règles hover + mobile Sprint 77.
- Section `cp-cta-band` documentée : `.cp-cta-band-desc`, `tt-button-primary`, règle "un seul CTA final".

---

## 2026-05-21 — Sprint 76 : Comparatif — section erreurs fréquentes en bloc anti-pattern

### Objectif
Transformer `#vigilance` en grille de 3 cartes avec sémantique Erreur → Conséquence → Correction ToolTrim.

### Corrections

**`src/pages/ComparePage.tsx`**
- Suppression du layout `cp-section-grid` pour la section vigilance.
- Header migré vers `cp-matrix-header` + `cp-matrix-intro` éditoriale fixe.
- `cp-watchout-list / cp-watchout-row` remplacés par `cp-pitfall-grid` (3 cartes `repeat(3, 1fr)`).
- Structure de chaque carte : `cp-pitfall-index` (numéro) + `cp-pitfall-title` (h3) + `cp-pitfall-consequence` + `cp-pitfall-fix` (encadré correction).
- Slice limité à 3 items (vs 5 avant).
- Pas de CTA ajouté ici — `cp-cta-band` existant en bas de page suffit.

**`src/index.css`**
- Suppression `.cp-watchout-list`, `.cp-watchout-row`, `.cp-watchout-row span/p`, `.cp-watchout-row--rich`, `.cp-watchout-title`, `.cp-watchout-copy`, `.cp-watchout-reco`.
- Ajout `.cp-pitfall-grid` : `repeat(3, 1fr)` → `1fr` sur ≤768px.
- Ajout `.cp-pitfall-card` : `border-top: 3px solid #C8600A` (accent orange sobre), fond blanc, border radius 8px.
- Ajout `.cp-pitfall-index` : `#C8600A`, `font-size: 11px`, lettrée.
- Ajout `.cp-pitfall-title` : 700, 16px, couleur #222222.
- Ajout `.cp-pitfall-consequence` : 14px, couleur `#555554` (contraste amélioré vs #6F6F68).
- Ajout `.cp-pitfall-fix` : bg `#FDF5EE`, border `#EDD9C8`, `tt-fact-label` + `<p>` couleur `#3A2010`.

**`docs/DESIGN_SYSTEM.md`**
- Section `cp-pitfall-*` documentée (remplace `cp-watchout-*`).
- Règles éditoriales : 3 erreurs max, structure Erreur → Conséquence → Correction, pas de CTA en double.

---

## 2026-05-21 — Sprint 75 : Comparatif — section seuil de bascule en section signature

### Objectif
Transformer `#seuil` en section pleine largeur avec carte directionnelle (PAR DÉFAUT → PASSE À L'AUTRE SI), 3 règles numérotées et CTA sélecteur.

### Corrections

**`src/pages/ComparePage.tsx`**
- Suppression du layout `cp-section-grid` pour la section seuil.
- Header migré vers `cp-matrix-header` + `cp-matrix-intro` éditoriale fixe.
- `cp-tipping-panel` (2 cols) remplacé par `cp-tipping-card` (grille `1fr 48px 1fr`) avec SVG flèche centrale.
  - Gauche : `cp-tipping-card-state` — label `tt-fact-label` "Par défaut" + `cp-tipping-card-text`.
  - Centre : `cp-tipping-card-arrow` — SVG `→` rotatif sur mobile.
  - Droite : `cp-tipping-card-state--switch` — bg `#F8F8F4`, bordure gauche.
- `cp-tipping-signals` (liste à tirets) remplacé par `cp-tipping-rules` : `<ol>` max 3 items, chaque item `cp-tipping-rule-num` + `<p>`.
- `cp-tipping-cta` ajouté avec `tt-button-primary` → `/selector?from={slugPair}`.

**`src/index.css`**
- Suppression `.cp-tipping-panel span` (règle micro-label partagée — dernière occurrence, retirée Sprint 75).
- Suppression `.cp-tipping-panel`, `.cp-tipping-panel div`, `.cp-tipping-panel p`, `.cp-tipping-panel div + div`.
- Suppression `.cp-tipping-signals`, `.cp-tipping-signals li`, `.cp-tipping-signals li::before`.
- Ajout `.cp-tipping-card`, `.cp-tipping-card-state`, `.cp-tipping-card-state--switch`, `.cp-tipping-card-arrow`, `.cp-tipping-card-text`.
- Ajout `.cp-tipping-rules`, `.cp-tipping-rules-heading`, `.cp-tipping-rules-list`, `.cp-tipping-rule`, `.cp-tipping-rule-num`.
- Ajout `.cp-tipping-cta` + responsive ≤640px.
- Mobile ≤768px : carte stacked, flèche pivotée 90°.

**`docs/DESIGN_SYSTEM.md`**
- Section `cp-tipping-*` mise à jour avec Sprint 75 (structure carte + règles + CTA).

---

## 2026-05-21 — Sprint 74 : Comparatif — section coût en matrice financière

### Objectif
Transformer la section `#cout` en matrice lisible, sans redondance, avec callout de recommandation.

### Corrections

**`src/pages/ComparePage.tsx`**
- Suppression du layout `cp-section-grid` pour la section coût.
- Remplacement de `cp-cost-grid / cp-cost-row` par `cp-matrix` (réutilise les classes Sprint 73).
- En-têtes avec `<ToolLogo size={28} />` + nom outil — plus de `<span>toolName</span>` par ligne.
- Colonne "Lecture ToolTrim" (label renommé depuis "Recommandation") avec `data-label` pour mobile.
- `cp-cost-note` remplacé par `cp-cost-callout` (encadré `#EDEDE8`, `tt-fact-label` + `tt-body-large`).
- `pricingFraming` utilisé comme intro `cp-matrix-intro` au lieu d'être perdu dans `cp-section-body`.

**`src/index.css`**
- Suppression `cp-cost-grid`, `cp-cost-row`, `cp-cost-label`, `cp-cost-row p`, `cp-cost-reco`, `cp-cost-note`.
- Mise à jour règle partagée `span` : retrait de `.cp-cost-row span` et `.cp-cost-note span` (ne reste que `.cp-tipping-panel span`).
- Ajout `.cp-cost-callout` (fond `#EDEDE8`, border `#DADAD4`, radius 8px, padding 28px 32px).

**`docs/DESIGN_SYSTEM.md`**
- Remplacement `### Coût réel (cp-cost-*)` par documentation complète Sprint 74.

### Règles confirmées
- Zéro prix inventé. Données `costReality` uniquement depuis les données vérifiées.
- Colonne "Lecture ToolTrim" renommée "Lecture" (différenciation de "Décision" dans les critères).
- `cp-matrix` et ses classes réutilisés pour la cohérence visuelle entre les sections.
- Mobile : même comportement cards que la matrice critères (via classes partagées).

---

## 2026-05-21 — Sprint 73 : Comparatif — section critères en matrice de décision

### Objectif
Transformer la section `#criteres` de chaque page comparatif en vraie matrice 4 colonnes, lisible et sans redondance.

### Corrections

**`src/pages/ComparePage.tsx`**
- Section `#criteres` : suppression du layout `cp-section-grid` (titre gauche / contenu droite).
- Remplacement de `cp-score-list / cp-score-row / cp-score-tool / cp-score-level` par une matrice `cp-matrix`.
- En-têtes de colonnes avec `<ToolLogo size={28} />` + nom outil — plus de répétition dans chaque ligne.
- Cellules outil : badge `cp-matrix-badge--{level}` + texte — suppression du nom outil dans la cellule.
- Cellules décision : `data-label` pour labels mobiles via `::before { content: attr(data-label) }`.
- Intro section ajoutée : "Pas les features les plus visibles…"

**`src/index.css`**
- Suppression complète `cp-score-list`, `cp-score-row`, `cp-score-title`, `cp-score-decision`, `cp-score-tools`, `cp-score-tool`, `cp-score-tool--winner`, `cp-score-tool-head`, `cp-score-level`, `cp-score-level--advantage/sufficient/context`.
- Règle partagée `span` conservée uniquement pour `cp-cost-row`, `cp-tipping-panel`, `cp-cost-note`.
- Ajout bloc `cp-matrix-*` (180 lignes CSS) : header, matrice 4 col, badges, mobile cards.
- Badges : "Avantage" fond `#222222` blanc ; "Suffisant" outline gris ; "Dépend" transparent.
- Mobile ≤900px : `cp-matrix-thead` masqué, chaque `cp-matrix-row` → card autonome.
- Mobile `::before` injecte le nom outil / "Décision ToolTrim" via `content: attr(data-label)`.

**`docs/DESIGN_SYSTEM.md`**
- Ajout `### Critères décisionnels — Matrice de décision (Sprint 73)`.
- Tableau badges, structure colonnes, règles logos et données.

### Règles confirmées
- Noms outils dans les en-têtes, pas dans chaque cellule.
- Décision = conséquence pratique d'usage, pas doublon du badge.
- Badges non colorés agressivement (pas de vert saturé).
- ToolLogo uniquement dans les headers — jamais répété par ligne.
- Mobile : zéro scroll horizontal, chaque critère = card autonome.

---

## 2026-05-21 — Sprint 72 : Comparatif — hero logos + VS badge + verdict scannabilité + boutons globaux

### Objectif
Rendre les pages `/comparatif/*` plus scannables, plus décisionnelles et visuellement plus riches sans sortir de la sobriété ToolTrim.

### Corrections

**`src/pages/ComparePage.tsx`**
- Hero : ajout `<ToolLogo size={48} />` dans chaque carte duel (`.cp-hero-duel-head`).
- Hero : badge VS encapsulé dans `<span>` stylisé (cercle 28px, fond `#EDEDEA`, texte `#6F6F68`).
- Hero : bloc contrat ToolTrim déplacé **après** les cartes duel (reconnaissance outil avant arbitrage).
- Hero : label "Verdict ToolTrim" → "Contrat ToolTrim" / "ToolTrim contract".
- Verdict `#verdict` : ajout `<ToolLogo size={40} />` + `.compare-verdict-choice-head` dans chaque carte choix.
- Verdict `#verdict` : `.compare-verdict-warning` (bandeau plat) → `.compare-verdict-callout` (encadré `#EDEDE8`).
- Verdict `#verdict` : CTA intégré dans le callout — bouton `.tt-button-primary` "Analyser ma stack →" (était lien ghost externe au callout).
- Verdict `#verdict` : suppression du `<div className="compare-verdict-cta">` autonome.

**`src/index.css`**
- Ajout bloc `GLOBAL BUTTONS` : `.tt-button-primary` et `.tt-button-secondary` — classes globales réutilisables.
- `.cp-hero-duel-vs` : wrap du texte dans `<span>` + styles cercle (28px, `#EDEDEA`, `#6F6F68`).
- `.cp-hero-contract` : `margin-bottom` conservé, `margin-top: 28px` ajouté (contract maintenant après duel).
- `.compare-verdict-choice-grid` : `margin-bottom` 24px → 32px.
- `.compare-verdict-choice` : `background: transparent` → `background: #FFFFFF`, padding 32px → 28px 32px.
- Ajout `.compare-verdict-choice-head` (flex row, gap 14px, margin-bottom 20px).
- `.compare-verdict-choice-body` : couleur `#444440` (précédemment héritée de `.tt-card-body` `#6F6F68`).
- Suppression `.compare-verdict-warning` + `.compare-verdict-cta` + `.compare-verdict-cta-link`.
- Ajout `.compare-verdict-callout` (encadré `#EDEDE8`, border `#DADAD4`, border-radius 8px, padding 28px 32px).
- Ajout `.compare-verdict-callout-footer` (flex row, border-top, margin-top 24px).
- Mobile ≤640px : `compare-verdict-callout-footer` passe en colonne.

**`docs/DESIGN_SYSTEM.md`**
- Ajout section "Boutons globaux `.tt-button-primary` / `.tt-button-secondary`" avec règle de choix.
- Mise à jour `### Verdict ToolTrim` : anatomie callout, règle logos, règle CTA.
- Mise à jour `### Structure hero` : ordre duel → contract, badge VS, logos obligatoires.

### Règles confirmées
- Tout logo passe par `<ToolLogo>` — jamais d'img directe ni de carré vide.
- Bouton noir (`.tt-button-primary`) uniquement si l'action mène vers l'audit ou le sélecteur.
- Ne pas dupliquer le verdict entre hero (contrat) et section #verdict (cartes choix).
- Pas de code couleur rouge/alerte dans la section verdict.
- Pas de bouton bleu sur les pages comparatif.

---

## 2026-05-19 — Sprint 71 : Corrections UI comparatif — hero, hiérarchie, coût, seuil, CTA

### Objectif
Corriger les pages `/comparatif/*` selon l'audit UI : hero plus décisionnel, hiérarchie H1/H2 claire, coût réel non répétitif, seuil plus lisible, CTA Diagnostic moins intrusif.

### Corrections

**`src/pages/ComparePage.tsx`**
- Hero comparatif réordonné : label → H1 → standfirst → Verdict ToolTrim → cartes outils → triptyque.
- Suppression du paragraphe hero secondaire quand il répétait le standfirst.
- Cartes hero rendues symétriques sans zone logo, pour éviter l'asymétrie logo vide / logo présent.
- Libellé "Contrat ToolTrim" remplacé par "Verdict ToolTrim".
- CTA Diagnostic déplacé après la FAQ.
- Adaptateur coût réel enrichi avec recommandations par ligne : plan gratuit, quand payer, coût caché.

**`src/data/comparison-battles/chatgpt-vs-gemini.json`**
- Standfirst hero fusionné en une phrase décisionnelle.
- Ajout de recommandations coût spécifiques par ligne pour éviter les répétitions mot pour mot.

**`src/index.css`**
- H2 comparatif `.cp-title` réduit à `32–36px`.
- Titres de critères/cartes ajustés à `18–20px`.
- Espacement `.cp-section` réduit à `64–80px`.
- Pills du seuil de bascule remplacées par une liste éditoriale à tiret fin.
- CTA Diagnostic transformé en encadré inline blanc, bordure fine, radius `6px`.
- Badges `AVANTAGE` / `SUFFISANT` passés en version légère.
- Radius des cartes comparatif touchées ramené à `8px`.

### Vérifications attendues
- H1 nettement dominant par rapport aux H2.
- Verdict visible avant les cartes outils.
- Tableau Coût réel sans recommandation répétée mot pour mot.
- Seuil de bascule lisible sans longues pills.
- CTA Diagnostic intégré en clôture de page, après FAQ.

---

## 2026-05-19 — Sprint 70 : Stack cards — logos, hiérarchie Socle/Compléments, wording, layout

### Objectif
Rendre les cards "Carte de la stack" plus lisibles, plus fiables et moins massives. Corriger les logos vides, renommer les groupes, raccourcir le wording décisionnel, rendre le bouton "voir plus" secondaire.

### Problèmes corrigés

| Fichier | Problème | Type |
|---|---|---|
| `toolLogos.ts` | `figma-tokens` et `figma-iconify` sans entrée SimpleIcons → multiples tentatives CDN → flash blanc | Logo |
| `index.css` | `.sd-tool-logo` `background: #FFFFFF` → flash blanc visible pendant chargement img | CSS |
| `index.css` | `.sd-tool-logo img` `background: transparent` → shell blanc visible entre tentatives sources | CSS |
| `StackDetailPage.tsx` | "Socle recommandé" et "Selon ton usage" → libellés trop longs pour des tags | UX |
| `StackDetailPage.tsx` | `getWorkflowDecisionCopy` → phrases trop longues et répétitives | Contenu |
| `StackDetailPage.tsx` | Micro-info "X visibles sur Y" → trop verbeux | UX |
| `StackDetailPage.tsx` | Expand label "Voir tous les outils de cette étape" → trop générique | UX |
| `index.css` | `.sd-expand-btn` → trop visible pour une action secondaire (pill épais, 1px solid foncé) | UX |
| `index.css` | Card padding 40×44px → trop généreux | Layout |

### Corrections

**`src/lib/toolLogos.ts`**
- Ajout de `"figma-tokens": "tokensstudio"`, `"tokens-studio": "tokensstudio"`, `"figma-iconify": "iconify"` dans `SIMPLE_ICON_SLUGS`
- Tokens Studio et Iconify résolus immédiatement via SimpleIcons CDN sans fallback favicon

**`src/index.css`**
- `.sd-tool-logo` : `background: #FFFFFF` → `#F5F5F0` (neutre, harmonise avec fond de card)
- `.sd-tool-logo img` : `background: transparent !important` → `background: #F5F5F0 !important` (correspond au shell, aucun flash blanc pendant chargement)
- `.sd-stack-map-family` layout : `0.75fr / 1.25fr` → `0.52fr / 1fr` (approche 34%/66%)
- `.sd-stack-map-family` padding : `40px 44px` → `36px 40px`, gap `52px` → `44px`
- `.sd-expand-btn` : suppression du pill (border-radius 999px, padding 8px 14px) → lien souligné discret (border-bottom seulement, color #6F6F68, font-weight 500)

**`src/pages/StackDetailPage.tsx`**
- Labels de groupe : "Socle recommandé" → "Socle" / "Selon ton usage" → "Compléments"
- `getWorkflowDecisionCopy` : phrases raccourcies — "Socle : X + Y. Compléments seulement si le livrable l'exige." — 2 lignes max, pas de répétition
- Micro-info : "X visibles sur Y" → "+N masqués" (ne s'affiche que si masqués)
- Expand label : logique simplifiée → "Afficher les N compléments" quelle que soit la composition du groupe caché

### Résultat
- Zéro logo blanc pour `figma-tokens` et `figma-iconify`
- Flash blanc pendant chargement supprimé pour tous les logos de stack cards
- Groupes Socle / Compléments lisibles et courts
- Wording décisionnel 2x plus court et plus actionnable
- Expand button secondaire (lien discret plutôt que pill)
- Cards moins massives (padding réduit de ~10%)

---

## 2026-05-19 — Sprint 69 : Correction audit UI/UX — slugs bruts, alternatives enrichies, CTA verdict

### Objectif
Appliquer les corrections identifiées lors de l'audit UI/UX de `/fr/comparatif/figma-vs-canva` : bug critique des slugs de comparaison injectés dans la liste d'alternatives, descriptions génériques, FAQ insuffisante, CTA secondaire absent dans la section Verdict.

### Problèmes corrigés

| Fichier | Problème | Priorité |
|---|---|---|
| `ComparePage.tsx` | `otherComparisons` (slugs) injectés dans le tableau `alternatives` (noms d'outils) → slug brut affiché | Critique |
| `ComparePage.tsx` | Toutes les alternatives ont la même description générique hardcodée | Contenu |
| `ComparePage.tsx` | Pas de CTA secondaire dans la section Verdict | UX |
| `figma-vs-canva.json` | `alternatives` en format `string[]` sans raisons par outil | Contenu |
| `figma-vs-canva.json` | 1 seule question FAQ | Contenu |
| `figma-vs-canva.json` | `tooltrimAtAGlance` sans `heroPositionA/B`, `verdictCardTitleA/B`, `verdictWarning` | Contenu |

### Corrections

**`src/pages/ComparePage.tsx`**
- `BattleRawData.related.alternatives` : type changé de `string[]` vers `Array<string | { name, reason?, reasonEn? }>` — support format objet avec raison spécifique par outil
- Construction du tableau `alternatives` : suppression de l'injection de `otherComparisons` — les slugs de comparaison ne sont pas des noms d'outils
- Mapping `alternatives` : extraction de la raison spécifique si format objet, fallback générique si format string
- Section Verdict : ajout d'un bloc `.compare-verdict-cta` après la bande d'avertissement — lien vers le sélecteur ToolTrim avec passage du `slugPair`

**`src/data/comparison-battles/figma-vs-canva.json`**
- `related.alternatives` : passage au format objet avec 4 entrées (Adobe Express, Penpot, Sketch, Framer) + raison distincte + traduction EN pour chacune
- `faq` : 4 nouvelles questions ajoutées (Figma gratuit ? ; Canva adapté au design produit ? ; Principale différence ? ; Petite équipe sans designer ?)
- `tooltrimAtAGlance` : ajout de `heroPositionA/B`, `heroBrief`, `verdictCardTitleA/B`, `verdictCardTextA/B`, `verdictWarning`

**`src/index.css`**
- Ajout de `.compare-verdict-cta`, `.compare-verdict-cta .tt-card-body`, `.compare-verdict-cta-link` (layout flex, bordure, hover noir) et responsive `@media (max-width: 640px)`

### Résultat
- Zéro slug brut dans la section alternatives
- 4 descriptions d'alternatives contextualisées et uniques
- 5 questions FAQ (minimum recommandé pour le SEO)
- CTA secondaire visible dans le Verdict pour toutes les pages comparatives
- `figma-vs-canva` : section Verdict complètement enrichie avec titres de cartes, textes et avertissement spécifiques

---

## 2026-05-19 — Sprint 68 : Centralisation des logos outils — ToolLogo comme composant unique

### Objectif
Stabiliser l'affichage des logos outils partout sur ToolTrim. Éliminer les carrés vides, les `<img>` sans fallback, et les composants locaux qui dupliquaient la logique de `ToolLogo`.

### Problèmes identifiés

| Fichier | Problème |
|---|---|
| `ResultsPage.tsx` | Composant `Logo` local — seulement 2 niveaux de fallback, couleur de fond aléatoire |
| `ProfileRecapPanel.tsx` | `<img onError style.display=none>` → **carré blanc vide** quand l'image échoue |
| `ToolSelectionStep.tsx` | `getToolLogoUrl()` = première source seulement, perd la chaîne multi-source |
| `ComparePage.tsx:1841` | Fallback `alt.name.slice(0,2)` manuel pour outils non trouvés dans l'index |

### Corrections

**`ResultsPage.tsx`**
- Suppression du composant `Logo` local (30 lignes de logique dupliquée)
- Import `ToolLogo` + alias `const Logo = ...` → compatibilité de tous les call-sites sans modifier chaque `<Logo>`
- Suppression de `getToolLogoUrl` / `getToolLogoUrlHD` de cet import

**`ProfileRecapPanel.tsx`**
- Suppression du pattern `{ getToolLogoUrl(tool) ? <img onError display=none> : <div initial> }`
- Remplacement par `<ToolLogo tool={tool} size={20} />` — fallback initial garanti, jamais de carré vide
- Suppression import `getToolLogoUrl`

**`ToolSelectionStep.tsx`**
- Suppression du pattern `getToolLogoUrl + logoFailed useState + img + fallback div`
- Remplacement par `<ToolLogo tool={tool} size={32} />` — chaîne complète : SimpleIcons → Google Favicon → DuckDuckGo → initiale
- Suppression import `getToolLogoUrl`

**`ComparePage.tsx`**
- Fallback des alternatives non-résolues : suppression du `<span>` hardcodé `alt.name.slice(0,2)`
- Remplacement par `<ToolLogo tool={{ name: alt.name, slug: slugifyName(alt.name) }} size={24} />` — essaie SimpleIcons + favicon avant les initiales

### Nouveaux tokens CSS (`src/index.css`)
Ajout des classes utilitaires `.tt-tool-logo-sm/md/lg/xl` pour documenter les tailles standard :
- `sm` = 28px (ticker, inline, recap strip)
- `md` = 40px (cards, tables, sidebar)
- `lg` = 52px (hero, stack cards)
- `xl` = 64px (compare duel, tool detail hero)

Note : `ToolLogo` utilise le prop `size` en inline style — ces classes servent de référence documentaire et peuvent optionnellement encadrer le composant dans des wrappers.

### Résultat
- **Zéro carré vide** — le fallback initial est toujours affiché si toutes les sources CDN échouent
- **Chaîne multi-source** — SimpleIcons → Google Favicon V2 → DuckDuckGo → initiale lettre
- **Logique unique** — tout logo outil passe par `ToolLogo` (sauf composants homepage intentionnellement isolés : HeroSection, TickerBar, HomePage)
- TypeScript `exit:0` · Build `exit:0` · Lint `exit:0` (0 erreurs)

---

## 2026-05-19 — Sprint 67 : Section Verdict — layout 2 cartes, hiérarchie décisionnelle, zéro benchmark

### Objectif
Transformer le verdict comparatif en vraie aide à la décision. Remplacer la grille 3 colonnes compressée (textes trop longs, labels rouges "Évite…", framing répété, benchmarks techniques) par une structure claire : header 2 colonnes + 2 cartes de choix + bandeau doublon pleine largeur.

### Problèmes résolus
- Grille 3 colonnes trop étroite pour des textes de décision
- Labels rouges "Évite A/B si…" ajoutaient du bruit visuel
- `cp-verdict-statement` ("Recommandation ToolTrim") répétait le hero
- `chooseAIfList.join(" ")` = liste entière concaténée, trop longue dans une colonne compressée
- Benchmarks, noms de modèles, pourcentages dans `verdictShort` visibles dans le verdict

### Nouvelle structure verdict

1. **Header 2 colonnes** — kicker + titre h2 à gauche / phrase intro à droite (`tt-section-intro`)
2. **Grille 2 cartes** — une carte par outil, label uppercase + titre + texte court
3. **Bandeau warning** — pleine largeur, séparateurs haut/bas, texte doublon IA

### Nouvelles classes CSS (`src/index.css`)
- `.compare-verdict-header` — grid 2 col (0.85fr / 1.4fr), gap clamp(48px–96px)
- `.compare-verdict-header-left` — colonne flex pour eyebrow + titre
- `.compare-verdict-intro` — alias margin:0 pour `tt-section-intro` dans le header
- `.compare-verdict-choice-grid` — grid 2 col, gap 24px
- `.compare-verdict-choice` — carte avec `border: 1px solid var(--color-border)`, `border-radius: var(--tt-radius-lg)`, `padding: 32px`
- `.compare-verdict-choice-title` — modifier pour `tt-card-title` dans les cartes
- `.compare-verdict-choice-body` — modifier pour `tt-card-body` dans les cartes
- `.compare-verdict-warning` — bandeau `border-top/bottom: 1px solid var(--color-border)`, `padding: 28px 0`
- Mobile `≤900px` : header et choice-grid en 1 colonne

### Typographie : uniquement tokens globaux
- Kicker : `cp-eyebrow` → `var(--tt-size-kicker)`
- Titre section : `cp-title` → `var(--tt-size-section-h)`
- Intro header : `.tt-section-intro` → `var(--tt-size-section-intro)`
- Label carte : `.tt-fact-label` (10px uppercase)
- Titre carte : `.tt-card-title` → `var(--tt-size-card-title)`
- Corps carte : `.tt-card-body` → `var(--tt-size-card-body)`
- Bandeau texte : `.tt-body-large` → `var(--tt-size-body-large)`
- Aucune valeur px/clamp locale créée

### Nouveaux champs TypeScript
**`BattleRawData.tooltrimAtAGlance`** — 5 nouveaux champs optionnels :
- `verdictCardTitleA/B` — titre de la carte outil (ex: "Le choix polyvalent")
- `verdictCardTextA/B` — texte court, 1 phrase décisive
- `verdictWarning` — texte du bandeau doublon

**`CompareEditorialContent`** — 10 nouveaux champs optionnels (fr + En pairs)

**`buildBattleEditorialContent`** — mapping avec fallback :
- CardTitle : `aglance?.verdictCardTitleA` (vide si absent — h3 conditionnel)
- CardText : `aglance?.verdictCardTextA` → `verd?.chooseAIf?.[0]` → `comparison.chooseAIf[0]`
- Warning : `aglance?.verdictWarning` → `verd?.avoidBothIf?.[0]` → `comparison.avoidBothIf?.[0]`

### Contenu ChatGPT vs Gemini (`chatgpt-vs-gemini.json`)
Nouveaux champs dans `tooltrimAtAGlance` :
- `verdictCardTitleA` : "Le choix polyvalent"
- `verdictCardTitleB` : "Le choix Google-first"
- `verdictCardTextA` : "À privilégier si tu veux un assistant unique pour écrire, analyser, coder, manipuler des fichiers et produire vite au quotidien."
- `verdictCardTextB` : "À considérer si ton travail vit déjà dans Google Workspace, avec beaucoup de documents, recherche, fichiers et usages multimodaux."
- `verdictWarning` : doublon IA avec règle de séparation des usages

### Règle ZÉRO REDONDANCE appliquée
- Hero = contexte écosystème
- Verdict = règle de choix (1 titre + 1 phrase par outil)
- Critères = détails comparatifs (section 02)
- Coût = section dédiée
- Plus de répétition du `finalRecommendation` dans le verdict

### QA
- TypeScript : `exit:0`
- Build : `exit:0` (0 erreurs)
- Lint : `exit:0` (0 erreurs, 156 warnings préexistants)

---

## 2026-05-19 — Sprint 66 : Hero comparatif — logos, contenu éditorial, battle ChatGPT vs Gemini

### Objectif
Clarifier la valeur ToolTrim dans le hero comparatif. Résoudre six problèmes : logos absents, position label trop long, heroContract trop technique, microfact budget montrant un prix brut, microfact risque vague, et absence de la battle ChatGPT vs Gemini.

### Corrections CSS (`src/index.css`)
- `.cp-hero-duel-logo` — suppression de `border`, `background`, `border-radius` : le conteneur est neutre, `ToolLogo` gère sa propre présentation visuelle
- `.cp-hero-promise` — margin réduit de `0 0 40px` à `0 0 20px` pour serrer avec `.cp-hero-brief`
- Nouvelle classe `.cp-hero-brief` — paragraphe éditorial court entre sous-titre et duel cards, `font-size: var(--tt-size-body)`, `color: #6F6F68`, `max-width: 720px`

### Corrections `src/lib/toolLogos.ts`
- Ajout `gemini: "googlegemini"` dans `SIMPLE_ICON_SLUGS` (section G) — résout le logo absent pour Gemini

### Corrections `src/pages/ComparePage.tsx`
- `getBudgetSignal()` — refactorisé pour retourner un signal éditorial, plus jamais un prix brut (ex: `"Compare le plan utile, pas le prix d'entrée"`)
- `CompareEditorialContent` — nouveau champ `aglanceHeroBrief?: string`
- `BattleRawData.tooltrimAtAGlance` — nouveau champ `heroBrief?: string`
- `buildBattleEditorialContent` — mapping `aglanceHeroBrief: aglance?.heroBrief`
- `heroBrief` dans le render — affiché si présent, null sinon (pas de fallback générique)
- `heroPositionA / heroPositionB` — utilisent `?? null` : label affiché uniquement si explicitement renseigné dans le JSON (plus de fallback `bestForA` trop long)
- Logo `ToolLogo` — taille passée à `size={48}` pour une meilleure lisibilité dans les duel cards
- JSX hero — `{heroBrief && <p className="cp-hero-brief">{heroBrief}</p>}` inséré après le sous-titre
- JSX duel positions — `{heroPositionA && ...}` conditionnel pour éviter les labels vides

### Nouvelle battle : ChatGPT vs Gemini
- Nouveau fichier `src/data/comparison-battles/chatgpt-vs-gemini.json`
- Contenu éditorial intégral selon brief de mission :
  - heroPromise : `"Deux assistants généralistes. Deux écosystèmes."`
  - heroBrief : paragraphe explicatif sur le choix par écosystème
  - heroPositionA : `"Assistant polyvalent"` / bestFor : `"Écriture · analyse · code · images · fichiers"`
  - heroPositionB : `"Assistant Google-first"` / bestFor : `"Workspace · recherche · documents · multimodal"`
  - heroContract : `"Ne choisis pas l'IA \"la plus forte\". Choisis celle qui s'insère le mieux dans ton workflow réel."`
  - defaultChoiceLabel : `"ChatGPT"`, budgetShort : `"Compare le plan utile, pas le prix d'entrée"`, mainRisk : `"Payer deux IA généralistes sans usages séparés"`
- Enregistrement dans `src/data/comparisonBattles.ts` (import + entrée `"chatgpt-vs-gemini"`)

### Règles préservées
- Aucune taille typographique locale créée — tout référence `var(--tt-size-*)`
- Fallback logo propre : `ToolLogo` affiche initiale stylée si toutes les sources CDN échouent
- TypeScript : `exit:0` confirmé

---

## 2026-05-19 — Sprint 65 : Design system typographique scalable — tokens globaux

### Objectif
Créer une source unique de vérité pour toute la typographie ToolTrim. Plus aucune page ne code ses tailles en dur. Changer un token `--tt-size-*` dans `:root` propage le changement partout.

### Nouveaux tokens CSS dans `:root`
13 variables `--tt-size-*` couvrant tous les niveaux typographiques :
- `--tt-size-hero` → `clamp(64px, 8vw, 124px)`
- `--tt-size-hero-sub` → `clamp(22px, 2vw, 30px)`
- `--tt-size-section-h` → `clamp(44px, 5vw, 76px)`
- `--tt-size-section-intro` → `clamp(20px, 1.8vw, 26px)`
- `--tt-size-body-large` → `clamp(18px, 1.5vw, 22px)`
- `--tt-size-body` → `16px`
- `--tt-size-kicker` → `11px`
- `--tt-size-fact` → `clamp(18px, 1.2vw, 22px)`
- `--tt-size-fact-compact` → `14px`
- `--tt-size-card-title` → `15px`
- `--tt-size-card-body` → `14px`
- `--tt-size-metric` → `clamp(24px, 1.8vw, 32px)`
- `--tt-size-cta-h` → `clamp(28px, 4vw, 56px)`

Variables de section : `--tt-section-y`, `--tt-hero-pt`, `--tt-hero-pb`
Variables de radius : `--tt-radius-sm/md/lg/xl`

### Migration classes `tt-*`
Toutes les 12 classes `tt-*` existantes référencent maintenant `var(--tt-size-*)` au lieu de clamp() codés en dur.

### Nouvelles classes `tt-*`
- `.tt-cta-title` — titre de bande CTA (`--tt-size-cta-h`)
- `.tt-container` / `.tt-hero` / `.tt-section` / `.tt-section--last` — primitives layout
- `.tt-section-header` / `.tt-section-grid` — patterns de section
- `.tt-content-narrow` / `.tt-content-wide` — conteneurs à largeur contrainte
- `.tt-table-head-cell` / `.tt-table-criterion` / `.tt-table-value` / `.tt-table-note` / `.tt-table-decision` — tokens table
- `.tt-statement` / `.tt-statement-label` / `.tt-statement-text` — pattern bloc éditorial

### Migration `cp-*` → tokens
Classes clés migrées sur `var(--tt-size-*)` :
- `.cp-hero-title` → `var(--tt-size-hero)`
- `.cp-hero-promise` → `var(--tt-size-hero-sub)`
- `.cp-eyebrow` → `var(--tt-size-kicker)`
- `.cp-title` → `var(--tt-size-section-h)`
- `.cp-section-framing` → `var(--tt-size-section-intro)`
- `.cp-verdict-statement-label` → `var(--tt-size-kicker)`
- `.cp-table-cell--criterion` → `var(--tt-size-fact-compact)`
- `.cp-table-tool-note` → `var(--tt-size-card-body)`
- `.cp-section` → `padding: var(--tt-section-y) 0`
- `.cp-hero` → `padding: var(--tt-hero-pt) 0 var(--tt-hero-pb)`
- `.cp-hero-duel-card` → `border-radius: var(--tt-radius-md)`

### Migration `sd-*` → tokens
- Toutes les occurrences de `font-size: 11px` dans les eyebrows → `var(--tt-size-kicker)`
- Groupe sélecteur (`.sd-hero-eyebrow, .sd-section-eyebrow, …`) migré

### Migration JSX pages
- `ComparePage.tsx` CTA band title → `.tt-cta-title`
- `StackDetailPage.tsx` CTA band title → `.tt-cta-title` + kicker → `.tt-kicker`

### Règle anti-exception renforcée
FORBIDDEN : `font-size: clamp(...)` ou px en dur dans un class `cp-*` / `sd-*` couverte par un token
REQUIRED : référencer `var(--tt-size-*)` ou utiliser directement une class `tt-*`

---

## 2026-05-19 — Sprint 64 : Table décisionnelle "Ce qui change vraiment le choix"

### Objectif
Transformer la table comparative en vraie aide à la décision. Chaque ligne répond : "Sur ce critère, A ou B ?" — pas un catalogue de features.

### Changements de données (Slack vs Teams)
- Remplacement des 5 lignes plates par 6 lignes structurées avec `{ title, note }` pour chaque outil
- Suppression des lignes redondantes avec la section Coût (plan gratuit, prix d'entrée)
- Nouvelles lignes : Usage principal, Collaboration externe, Coût réel, Réunions et documents, Stack d'outils, Risque principal
- Contenu basé sur le brief éditorial de la mission (wording validé)

### Nouveaux types TypeScript
- `BattleRowCellValue = string | { title: string; note?: string }` — rétro-compatible
- `cellTitle()` / `cellNote()` — helpers pour extraire les champs selon le type
- `CompareTableRow` étendu avec `toolANote?`, `toolANoteEn?`, `toolBNote?`, `toolBNoteEn?`
- `BattleRawData.comparisonRows.toolA/toolB` accepte maintenant l'union type

### Architecture JSX
- Cellules outil : `<p className="cp-table-tool-title">` + `{note && <p className="cp-table-tool-note">}` — note absente = pas d'espace vide
- Cellule décision : `<div className="cp-table-verdict">` avec `data-label` pour mobile
- Header : "Décision ToolTrim" au lieu de "Verdict"
- Attribut `role="table/row/cell/columnheader"` pour accessibilité

### Nouveau CSS `cp-table`
- Grille : `minmax(140px,0.8fr) minmax(220px,1.25fr) minmax(220px,1.25fr) minmax(240px,1.3fr)` (verdict large, pas 110px)
- `align-items: start` (plus `baseline`) — hauteur naturelle
- `.cp-table-tool-title` : 17px · weight 650 · -0.03em
- `.cp-table-tool-note` : 14px · 400 · #6F6F68
- `.cp-table-verdict` : `border-left: 2px solid #222222` · 16px · weight 600
- Mobile (≤900px) : stacked card, labels via `::before`, décision avec `border-top` accent

### Fallback
- Autres JSON (strings plates) : `cellTitle()` retourne la string, `cellNote()` retourne `undefined` → `<p className="cp-table-tool-note">` non rendu
- `NOTION_VS_AIRTABLE` : non affecté (note fields `undefined`)
- `buildFallbackContent` : non affecté (pas de notes générées)

### Build
✅ 0 erreur TypeScript · build OK · 32 comparisons pré-rendus

---


## 2026-05-19 — Sprint 63 : Harmonisation typographique Comparatif ↔ Stack

### Objectif
Recaler les pages Comparatif sur le système typographique global ToolTrim. La page Stack est la référence. Supprimer les tailles spécifiques trop agressives introduites au Sprint 62.

### Écarts corrigés

| Élément | Avant | Après |
|---|---|---|
| `cp-hero-title` | `clamp(72px, 12vw, 170px)` | `clamp(64px, 8vw, 124px)` |
| `cp-hero-promise` | `clamp(24px, 2.2vw, 36px)` | `clamp(22px, 2vw, 30px)` |
| `cp-eyebrow` | `12px` | `11px` (aligne Stack) |
| `cp-title` (section) | `clamp(44px, 5vw, 72px)` · ls -0.065em | `clamp(44px, 5vw, 76px)` · ls -0.06em |
| `cp-section-framing` | `clamp(21px, 2vw, 29px)` | `clamp(20px, 1.8vw, 26px)` |
| `cp-verdict-statement p` | `clamp(22px, 2.2vw, 32px)` | `clamp(21px, 2vw, 28px)` |
| Mobile hero (640px) | `clamp(52px, 15vw, 72px)` | `clamp(44px, 12vw, 64px)` |
| Tablet section heading | `clamp(42px, 13vw, 60px)` | `clamp(40px, 9vw, 56px)` |

### Nouveaux tokens globaux `tt-*`
Ajout d'une section `TT TYPE SCALE` dans `src/index.css` avec 12 classes documentées :
`tt-hero-title`, `tt-hero-subtitle`, `tt-kicker`, `tt-section-title`, `tt-section-intro`, `tt-body`, `tt-body-large`, `tt-fact-label`, `tt-fact-value`, `tt-fact-value-compact`, `tt-card-title`, `tt-card-body`, `tt-metric-value`.

### Règle anti-exception documentée
Interdiction de définir des font-sizes spécifiques par page si couverts par `tt-*`. Pages Stack = référence. Comparatif = même échelle, structure différente.

### Fichiers modifiés
- `src/index.css` — tokens `tt-*`, corrections `cp-hero-title`, `cp-hero-promise`, `cp-eyebrow`, `cp-title`, `cp-section-framing`, `cp-verdict-statement p`, overrides mobile/tablet
- `docs/DESIGN_SYSTEM.md` — section typographie canonique avec table `tt-*` et règle anti-exception
- `docs/CHANGELOG_AI.md` — cette entrée

### Build
✅ 0 erreur TypeScript · build OK

---

## 2026-05-19 — Sprint 62 : Hero comparatif face-à-face de décision

### Objectif
Transformer le hero des pages Comparatif en vrai face-à-face de décision. Remplacer la table froide de 6 faits par un duel orienté, un contrat éditorial et 3 signaux clés.

### Principe
Le hero doit répondre en 5 secondes : quels outils, quelle logique pour chacun, quel arbitrage ToolTrim, quel risque principal. Zéro redondance avec le Verdict (conditions si-alors) et le Coût (détails pricing).

### Structure hero cible
1. Breadcrumb + eyebrow COMPARATIF
2. Titre `h1` en display typographique
3. Phrase de promesse ToolTrim (editorial, pas générique)
4. Face-à-face duel (`cp-hero-duel`) — 2 cards avec logo, position, nom, description courte
5. Contrat ToolTrim (`cp-hero-contract`) — statement éditorial entre filets, sans carte
6. Micro-fiche 3 cellules (`cp-hero-microfact`) — PAR DÉFAUT / COÛT RÉEL / RISQUE

### Nouveaux champs JSON (`tooltrimAtAGlance`)
- `heroPromise` — phrase de promesse hero (subtitle éditorial)
- `heroPositionA` — titre de position court pour l'outil A (ex. "Le hub externe")
- `heroPositionB` — titre de position court pour l'outil B (ex. "Le hub Microsoft 365")
- `heroContract` — arbitrage ToolTrim en une phrase forte (sans fioritures)

### Fichiers modifiés
- `src/data/comparison-battles/slack-vs-microsoft-teams.json` — ajout des 4 nouveaux champs dans `tooltrimAtAGlance`
- `src/pages/ComparePage.tsx` — extension de `BattleRawData.tooltrimAtAGlance`, `CompareEditorialContent`, `buildBattleEditorialContent()`, `buildFallbackContent()`, `NOTION_VS_AIRTABLE` ; ajout des variables hero duel ; réécriture du JSX hero
- `src/index.css` — mise à jour `cp-hero-title` (clamp 72px→170px, weight 700, tracking -0.075em), `cp-hero-promise` (clamp 24px→36px) ; suppression de `cp-battle-stage/card/center/hero-fact-sheet/fact` ; ajout de `cp-hero-duel`, `cp-hero-duel-card`, `cp-hero-duel-vs`, `cp-hero-contract`, `cp-hero-microfact`, `cp-hero-microfact-cell`

### Résultats
- Le hero oriente en 5 secondes sans dupliquer le contenu des sections suivantes
- Le contrat ToolTrim remplace la recommandation générique par une phrase d'arbitrage directe
- La micro-fiche 3 cellules remplace la table 6 faits — plus lisible, plus focalisée
- Fallback gracieux : toutes les nouvelles propriétés sont optionnelles — si absentes, les valeurs dérivées existantes prennent le relais
- Build : ✅ 0 erreur TypeScript

---

## 2026-05-19 — Sprint 61 : Architecture typographique éditoriale des sections Comparatif

### Objectif
Transformer la mise en page des pages Comparatif en mise en page éditoriale : hiérarchie typographique forte, sections à 2 colonnes (titre / contenu), recommandation comme temps fort editorial (et non card SaaS), colonnes de décision lisibles et scannables.

### Architecture section (nouveau système)

Chaque section suit désormais la structure :
```
cp-container
  cp-eyebrow          ← 12px caps, margin-bottom 28px, poids 700
  cp-section-grid     ← 2 colonnes desktop : 0.9fr / 1.6fr, gap 80px
    cp-section-heading  ← gauche : titre h2 cp-title
    cp-section-body     ← droite : contenu décisionnel
```

Sauf exceptions full-width (features table, alternatives list, FAQ) → `margin-bottom: 28px` sur le titre.

### Verdict (section 01) — refonte complète

| Avant | Après |
|-------|-------|
| p.cp-title + p.cp-section-intro + p.cp-final-recommendation (card border-radius) + cp-verdict-grid (bullet lists ✓/✕) | h2.cp-title + p.cp-section-framing + div.cp-verdict-statement (editorial) + div.cp-decision-columns (prose éditoriale) |

Structure :
1. **`cp-section-framing`** — phrase de cadrage (22–29px, muted, max-width 760px)
2. **`cp-verdict-statement`** — recommandation entre 2 filets horizontaux, sans fond ni card, texte 22–32px 600 noir
3. **`cp-decision-columns`** — 3 colonnes prose éditoriale, 18–24px, séparateurs fins

### CSS — classes supprimées

`.cp-verdict-grid`, `.cp-verdict-col`, `.cp-verdict-col--full`, `.cp-verdict-text`, `.cp-verdict-label`, `.cp-verdict-list`, `.cp-verdict-list--avoid`, `.cp-verdict-avoid-label`, `.cp-final-recommendation`

### CSS — classes ajoutées / mises à jour

| Classe | Changement |
|--------|-----------|
| `.cp-section` | padding `56px 0` → `clamp(80px, 9vw, 140px) 0` |
| `.cp-eyebrow` | font-size 11→12px, margin-bottom 10→28px, font-weight 600→700 |
| `.cp-title` | size `clamp(1.75rem, 3vw, 2.625rem)` → `clamp(44px, 5vw, 72px)`, weight 600→700, tracking -0.055→-0.065em, line-height 0.98→0.92, max-width 620px |
| `.cp-section-grid` | NEW — 2-col grid layout |
| `.cp-section-heading` | NEW — gauche du grid |
| `.cp-section-framing` | NEW — clamp(21px, 2vw, 29px), muted, max-width 760px |
| `.cp-verdict-statement` | NEW — border-top/bottom, no bg, texte clamp(22px, 2.2vw, 32px) 600 |
| `.cp-verdict-statement-label` | NEW — 11px caps, muted |
| `.cp-decision-columns` | NEW — repeat(3, 1fr), border-top |
| `.cp-decision-col` | NEW — padding 28px, border-left sur col 2/3 |
| `.cp-decision-label` | NEW — 11px 700 caps |
| `.cp-decision-text` | NEW — clamp(18px, 1.6vw, 24px), prose |
| `.cp-decision-note` | NEW — 14px muted, label rouge pour "Évite si" |

### JSX — sections mises à jour

- **Verdict** : h2 + cp-section-grid complet + cp-section-framing + cp-verdict-statement + cp-decision-columns
- **Critères** : h2 + cp-section-grid
- **Coût** : h2 + cp-section-grid  
- **Seuil** : h2 + cp-section-grid
- **Vigilance** : h2 + cp-section-grid
- **Alternatives, Features, FAQ** : h2 (full-width, marginBottom 28px inline)

Toutes les balises `<p className="cp-title">` → `<h2 className="cp-title">` (amélioration sémantique SEO)

### Mobile

- Grille en 1 colonne sous 1023px, gap 32px
- Titre mobile : `clamp(42px, 13vw, 60px)`
- Colonnes de décision empilées, border-left supprimé, border-top par article
- cp-section-framing : 20px
- cp-verdict-statement p : 21px

### Build
- `npx tsc --noEmit` → ✅ 0 errors
- `npm run build` → ✅ built in 13s, 0 errors

## 2026-05-19 — Sprint 60 : Verdict structuré + données pricing réelles

### Objectif
Zéro redondance entre sections de la page comparatif. Chaque section répond à une question distincte. Le verdict affiche des listes à puces contextuelles au lieu d'un bloc de texte. Le coût réel utilise les données `pricingComparison` vérifiées.

### Principe de non-redondance
| Section | Question unique |
|---------|----------------|
| Hero fact sheet | Qui utilise quoi en un regard (étiquettes courtes) |
| 01 Verdict | Conditions précises pour choisir A / B / éviter chacun / éviter les deux |
| 02 Critères | Les critères qui changent vraiment le score final |
| 03 Coût réel | Réalité des plans gratuits, quand payer, coûts cachés (jamais dans le hero) |
| 04 Features | Fonctions qui changent le résultat (table comparative) |
| 05 Seuil | À quel moment on bascule de A vers B |
| 06 Vigilance | Erreurs de choix fréquentes et conséquences |

### Fichiers modifiés

**`src/pages/ComparePage.tsx`**
- `BattleRawData` — 3 nouveaux types top-level : `tooltrimAtAGlance`, `verdict`, `pricingComparison`
- `CompareEditorialContent` — 11 nouveaux champs : `chooseAIfList[]`, `chooseBIfList[]`, `avoidAIfList[]`, `avoidBIfList[]`, `avoidBothIfList[]`, `aglanceBestForA/B`, `aglanceBudget`, `aglanceRisk`, `aglanceDefaultLabel`, `aglanceLevel`
- `buildBattleEditorialContent()` — lit `data.verdict.*` pour les listes puces, `data.pricingComparison.*` pour les 3 lignes coût, `data.tooltrimAtAGlance.*` pour les signaux hero
- Hero fact sheet — préfère les overrides `aglance*` quand disponibles
- Section `#verdict` JSX — remplace les 3 blocs de texte par des listes `✓ / ✕` avec `cp-verdict-list` et `cp-verdict-avoid-label`
- `NOTION_VS_AIRTABLE` inline const — ajout des 11 nouveaux champs
- `buildFallbackContent()` — ajout des 11 champs stub

**`src/data/comparison-battles/*.json`** (11 fichiers)
- Merge de `verdict` (summary, chooseAIf[], chooseBIf[], avoidAIf[], avoidBIf[], avoidBothIf[], finalRecommendation) depuis les fichiers vérifiés Downloads
- Merge de `pricingComparison` (entryLevel, freePlanReality, whenPaidBecomesNecessary, hiddenCosts, tooltrimNote) depuis les fichiers vérifiés Downloads
- `slack-vs-microsoft-teams.json` — `tooltrimAtAGlance` enrichi de 3 champs hero concis : `defaultChoiceLabel`, `budgetShort`, `complexityLabel` (valeurs mission : "Ça dépend du socle existant", "Slack s'ajoute. Teams peut déjà être inclus.", "À cadrer") + mise à jour `bestForToolA/B`, `mainRisk`

**`src/index.css`**
- `.cp-verdict-col--full` — span 3 colonnes pour "Évite les deux"
- `.cp-verdict-list` — liste puces `✓` avec gap 6px
- `.cp-verdict-list--avoid` — puce `✕` rouge (#C0392B)
- `.cp-verdict-avoid-label` — label "Évite X si…" en 11px caps rouge

### QA zero-redondance (Slack vs Teams)
- Hero : étiquettes courtes ("Multi-clients + stack ouverte", "À cadrer", etc.)
- Verdict 01 : conditions précises ×5 (chooseA, chooseB, avoidA, avoidB, avoidBoth)
- Coût 03 : freePlanReality, whenPaid, hiddenCosts — jamais répétés ailleurs
- Aucune information n'apparaît dans deux sections différentes

### Build
- `npx tsc --noEmit` → ✅ 0 errors
- `npm run build` → ✅ built in 27s, 0 errors

## 2026-05-18 — Sprint 59 : Hero fact sheet no-truncation fix

### Objectif
Supprimer toute troncature des valeurs de la table signalétique hero, en particulier NIVEAU qui affichait "inst..." au lieu de "Installé". Restreindre la grille 6 colonnes à ≥1440px.

### Cause racine
`.sd-fact-col--compact .sd-fact-value { white-space: nowrap }` (ligne ~14115, sprint typographie) était appliqué à la colonne NIVEAU car "NIVEAU" figurait dans `compactLabels`. Combiné à `overflow: hidden` hérité du conteneur `.sd-hero-fact-table`, le texte était coupé invisiblement.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — "NIVEAU"/"LEVEL" sortis de `compactLabels` vers un nouveau tableau `levelLabels`; le modificateur `sd-fact-col--level` est appliqué à la place de `sd-fact-col--compact`.
- `src/index.css` — bloc sprint ajouté en fin de fichier : grille 6 col uniquement ≥1440px, 3×2 col 769–1439px, 2 col ≤768px, 1 col ≤480px. Règles `!important` sur `white-space`, `overflow`, `text-overflow`, `-webkit-line-clamp`, `max-width` pour toutes les familles de valeurs (compact, level, long).
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation de la règle no-truncation et du nouveau modificateur niveau.

### Résultat
- Aucune cellule de la table signalétique ne peut tronquer sa valeur.
- NIVEAU a son propre modificateur CSS `sd-fact-col--level` (police légèrement plus petite que compact, mais `white-space: normal`).
- La grille 6 colonnes ne s'active qu'à ≥1440px ; entre 769px et 1439px, la table est 3×2.

---

## 2026-05-18 — Sprint 58 : Budget decision module redesign

### Objectif
Remplacer les 3 grandes cartes avec tool chips de la section Budget par un module de décision épuré : bande de seuils (3 niveaux), 3 principes courts (sans logos) et une note. Supprimer le CTA "Auditer ma stack" de cette section.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — remplacement complet du bloc BUDGET : suppression de `sd-budget-decision-grid`, `BudgetToolChips` et `sd-budget-action`/Link CTA ; ajout de la bande de seuils avec classes `sd-bt-range/label/desc`, du bloc `sd-budget-principles` et d'une note étendue.
- `src/index.css` — ajout du sprint budget decision module : `.sd-budget-thresholds` (bordure + border-radius unifiés), `.sd-budget-threshold--active`, `.sd-bt-range/label/desc`, `.sd-budget-principles`, `.sd-budget-principle`, `.sd-bp-head/body`, `.sd-budget-intro` (18px), `.sd-budget-note` (13px) et responsive ≤900px.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du module décision budget sans logos ni CTA.

### Résultat
- Aucun tool chip / logo dans la section Budget.
- Le CTA "Auditer ma stack" / "Audit my stack" est retiré de cette section.
- Titre dynamique construit depuis `stack.monthlyBudget` avec fallback.
- Bande de seuils : Testing (0–15€) / Livrer régulièrement (valeur dynamique, highlighted) / Auditer (80–100€).
- 3 principes : À payer / À garder gratuit / À auditer — texte uniquement.
- Note éditoriale courte, 13px muted.
- Variables inutilisées `budgetPaidTools`, `budgetFreeTools`, `budgetDriverTools`, `budgetWatchLabel` supprimées.

---

## 2026-05-18 — Sprint 57 : Simplify workflow tool item containers

### Objectif
Alléger les tool items dans les workflow family cards : un seul conteneur logo (56×56px), plus de double border/ring autour des logos, nom à 17px/650, pas de badge statut sous le nom (les group tags portent le sens).

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — `ToolLogo` size prop : 26 → 34 dans les trois groupes (core, secondary, extension).
- `src/index.css` — sprint block mis à jour : `.sd-tool-item` flex + gap 14px, `.sd-tool-logo` 56×56px radius 16px border #DADAD4, `.sd-tool-logo img` strip ring/bg/padding de ToolLogo, `.sd-tool-name` 17px/650, `.sd-tool-grid` auto-fit minmax(210px,1fr), mobile 48px logo / 28px image.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern tool item.

### Avant → après
- **Niveaux de nesting logo :** 2 (`.sd-tool-logo` shell 44px + `ToolLogo <img>` avec ring-1/bg-card/padding propres) → 1 (`.sd-tool-logo` seul shell 56px, img sans décoration propre)
- **Supprimé du JSX :** aucun (status badge déjà absent depuis sprint précédent)
- **Taille logo :** 44px → 56px (shell), 26px → 34px (image), mobile 40px → 48px / 22px → 28px
- **Nom outil :** 15px/600 → 17px/650, max-width 160 → 180px
- **Grid :** minmax(180px) → minmax(210px), gap 14/24 → 18/28

### Résultat
- Logos bien visibles, un seul border, pas de double ring
- Group tags (Socle recommandé / Selon ton usage / Extensions) toujours visibles
- 0 erreurs build, 0 erreurs lint

---

## 2026-05-18 — Sprint 56 : Hero fact sheet typography scale

### Objectif
Harmoniser l'échelle typographique de la table signalétique hero : valeurs métriques (Budget, Outils, Niveau) en grand/gras distinct des valeurs descriptives (Profil, Workflow, Point d'attention) en semi-gras lisible. Budget divisé en montant principal (`118€`, 24–32px, 700) + unité (`/mois`, 14px, muted).

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — refactoring du helper `splitBudget()` (propriétés `main`/`unit`), JSX mis à jour avec `sd-budget-composition` + `sd-budget-main` + `sd-budget-unit`.
- `src/index.css` — nouveau bloc sprint final : `min-width: 0` sur toutes les cellules, deux familles CSS (`sd-fact-col--compact` / `sd-fact-col--long`), composition budget en `inline-flex` baseline.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation de l'échelle typographique.

### Échelle typographique
- **Métrique** (`sd-fact-col--compact`): `clamp(1.5rem, 2vw, 2rem)` — 24–32px, font-weight 700, letter-spacing -0.045em, white-space nowrap
- **Descriptif** (`sd-fact-col--long`): `clamp(1.0625rem, 1.1vw, 1.25rem)` — 17–20px, font-weight 600, letter-spacing -0.025em, overflow-wrap anywhere
- **Budget main** (`sd-budget-main`): clamp 24–32px, 700, -0.05em
- **Budget unit** (`sd-budget-unit`): 14px, 500, #6F6F68

### Breakpoints responsive
- ≥1280px : 6 colonnes pondérées (minmax robustes)
- 1025–1279px : 3×2
- ≤1024px : 2 colonnes, border-radius 14px
- ≤420px : 1 colonne, border-radius 12px

### Résultat
- "118€" s'affiche grand et gras, "/mois" en petit et muted — jamais coupé
- Colonnes descriptives lisibles à toutes largeurs sans overflow
- Grille protégée par `min-width: 0` sur chaque cellule

---

## 2026-05-18 — Sprint 55 : Hero fact sheet overflow fix

### Objectif
Corriger les dépassements de contenu dans la table signalétique du hero : la valeur "118€/mois" dans la colonne BUDGET était coupée. Toutes les largeurs de colonnes ont été rendues robustes face à la longueur réelle du contenu, et la typographie a été différenciée entre colonnes compactes (Budget/Outils/Niveau) et colonnes longues (Profil/Workflow/Point d'attention).

### Correctif critique
`min-width: 0` sur les enfants de la grille CSS est indispensable : sans cette propriété, un contenu plus large que l'espace alloué force la colonne à s'élargir, ce qui provoque le blowout de la grille.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout du helper `splitBudget()`, rendu conditionnel de la valeur budget avec `sd-budget-amount` (grand) + `sd-budget-unit` (petit).
- `src/index.css` — nouveau bloc sprint avec `grid-template-columns` pondérées (minmax robustes par colonne), `min-width: 0` sur `.sd-fact-col`, typographie compacte/longue différenciée, responsive 6→3 colonnes à 1279px, 2 colonnes à 1024px.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du correctif.

### Budget : affichage montant/unité séparé
Le budget "118€/mois" est maintenant rendu en deux spans : `sd-budget-amount` (valeur, clamp 22–30px, 700) + `sd-budget-unit` ("/mois", 13px, #6F6F68). Plus premium, moins de risque de dépassement.

### Breakpoints responsive
- ≥1280px : 6 colonnes pondérées
- 1025px–1279px : 3 colonnes (3×2)
- 769px–1024px : 2 colonnes
- ≤768px : 2 colonnes, border-radius 12px
- ≤420px : 1 colonne

### Résultat
- "118€/mois" et "420€/mois" ne sont plus coupés à aucune largeur.
- La grille ne blowout plus grâce à `min-width: 0`.
- Le budget passe en 3 colonnes à 1279px, ce qui donne à chaque cellule ≈1/3 du conteneur.

---

## 2026-05-18 — Sprint 54 : Workflow card UX hierarchy

### Objectif
Raffiner la hiérarchie visuelle et typographique des cartes « Carte de la stack » : retravailler la colonne gauche, remplacer les étiquettes de groupe par des pill tags, agrandir les logos, supprimer les compteurs flottants et simplifier les items d'outil.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout des classes `sd-stack-card-title`, `sd-stack-card-role`, `sd-stack-card-micro` dans la colonne gauche ; remplacement de `sd-tool-group-label` par `sd-group-tag` ; outils passent de `sd-tool-pill` (Link pill) à `sd-tool-item` (Link avec `sd-tool-logo` + `sd-tool-name`) ; micro-info visible avant le bouton expand quand des outils sont masqués ; suppression du bloc `sd-tools-total` dans la colonne droite.
- `src/index.css` — nouveau bloc Sprint 54 : `sd-stack-card-title` (clamp 26–32px, bold, tight tracking), `sd-stack-card-role` (17px, muted), `sd-stack-card-decision` (15px, 500, dark — override du sprint précédent), `sd-stack-card-micro` (12px, muted), `sd-group-tag` (pill transparent, border, 10px caps), `sd-tool-item` / `sd-tool-logo` (44px, radius 12, white bg) / `sd-tool-name` (15px, 600), `sd-tool-grid` en CSS grid `auto-fill minmax(180px)`, `sd-tools-total` masqué, mobile responsive.

### Résultat
- Colonne gauche : titre éditorial > description > phrase de recommandation > micro-info > bouton expand.
- Plus de compteur flottant "X outils affichés" ni de total au bas de la colonne droite.
- Logos 44px dans un conteneur rond, bien lisibles.
- Pill tags slim pour identifier les trois groupes (Socle recommandé · Selon ton usage · Extensions).
- Items d'outil simplifiés : logo + nom uniquement, sans badge de statut.

---

## 2026-05-18 — Sprint 53 : Workflow cards grouped by recommendation level

### Objectif
Remplacer la liste plate d'outils avec badge de statut par-outil dans les cartes de la stack map. Chaque carte affiche désormais trois groupes — Socle recommandé / Selon ton usage / Extensions — pour que le lecteur comprenne immédiatement quoi adopter, quoi activer selon son usage et quoi éviter par réflexe.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout de `getToolGroup()`, `groupToolsByRecommendation()`, `getWorkflowDecisionCopy()` ; remplacement du rendu de la liste plate par la structure groupée ; suppression de `.sd-tools-count-indicator` (résumé de comptage en haut) ; ajout du total discret en bas `.sd-tools-total` ; logique d'expansion progressive (socle + 3 secondaires visibles, reste sur expand).
- `src/index.css` — ajout du bloc sprint avec `.sd-stack-card-decision`, `.sd-tool-group`, `.sd-tool-group-label`, `.sd-tool-grid`, `.sd-tool-pill`, `.sd-tools-total`.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du nouveau pattern.

### Résultat
- Les outils sont groupés visuellement par niveau de recommandation dans chaque card.
- Les badges de statut par outil (`Socle`, `Selon usage`, `Extension`) sont supprimés des cartes workflow : le groupe-label porte l'information.
- Un micro-texte éditorial (`sd-stack-card-decision`) sous la phrase de rôle résume la logique de choix pour cette étape.
- L'indicateur "6 sur 9 outils affichés" en haut de grille est supprimé ; remplacé par "9 outils dans cette étape" discret en bas.
- Bouton d'expansion uniquement quand des groupes sont masqués (secondaires > 3 ou extensions présentes).
- 0 erreur de build, 0 erreur lint.

---

## 2026-05-18 — Sprint 52 : Hero fact sheet refinement

### Objectif
Affiner la table signalétique du hero des fiches stack : réordonner les colonnes, pondérer la grille, hiérarchiser la typographie entre colonnes courtes (chiffres) et longues (texte), renommer RISQUE en POINT D'ATTENTION et mettre à jour les copies éditoriales par slug.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — nouvelle ordre des repères (PROFIL · BUDGET · OUTILS · NIVEAU · WORKFLOW · POINT D'ATTENTION), labels compact/long mis à jour pour inclure `POINT D'ATTENTION` et `KEY RISK`, copies éditoriales mises à jour pour 6 slugs (designer-freelance-solo, consultant-b2b-propre, developpeur-freelance-shipper, createur-sites-ia-automation, architecte-interieur), ajout du slug agence-marketing.
- `src/index.css` — nouveau bloc sprint : grille pondérée 6 colonnes, breakpoints responsive (1199px, 900px, 420px), typographie `.sd-fact-col--compact` (20–26px / 700) et `.sd-fact-col--long` (15–18px / 600), labels `10px/600 #555550`, `.sd-hero-promise max-width 860px`.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation de l'ordre des colonnes, du renommage RISQUE → POINT D'ATTENTION, de la hiérarchie typographique.

### Résultat
- Ordre des colonnes : PROFIL · BUDGET · OUTILS · NIVEAU · WORKFLOW · POINT D'ATTENTION.
- Budget, Outils, Niveau : colonnes étroites, valeurs 20–26px / gras 700 — les chiffres sautent aux yeux.
- Profil, Workflow, Point d'attention : colonnes larges, valeurs 15–18px / semi-bold 600 — le texte reste lisible sans débordement.
- "RISQUE" disparu de toutes les tables ; remplacé par "POINT D'ATTENTION" (FR) / "KEY RISK" (EN).
- Slug agence-marketing couvert par un bloc éditorial dédié.
- Aucun scroll horizontal sur aucun breakpoint.

---

## 2026-05-18 — Sprint 51 : Workflow card UX improvements

### Objectif
Améliorer la lisibilité des cartes "Carte de la stack" (section Outils) sans toucher au héros ni aux autres sections. Quatre problèmes résolus : étiquette "À challenger" anxiogène → "Extension", badge "À surveiller" supprimé, résumé technique remplacé par un résumé lisible, bouton d'expansion trop discret remplacé par un vrai bouton secondaire avec bordure, et ajout d'un indicateur de compte visible.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout des fonctions `getWorkflowStatusLabel()` et `buildWorkflowStatusSummary()` ; remplacement du rendu dans la section workflow cards : suppression du badge `.sd-stack-map-watch`, remplacement du résumé technique par `buildWorkflowStatusSummary()`, remplacement du bouton `.sd-stack-map-toggle` par `.sd-expand-btn`, ajout du wrapper `.sd-stack-map-tools-wrapper` avec indicateur `.sd-tools-count-indicator`, remplacement de `getToolDecisionDisplay()` par `getWorkflowStatusLabel()` pour les labels outils.
- `src/index.css` — bloc sprint appended : `.sd-stack-map-tools-wrapper`, `.sd-tools-count-indicator`, `.sd-expand-btn` (hover, focus-visible), responsive mobile.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — mise à jour des spécifications des cartes workflow.

### Décisions d'implémentation
- `getWorkflowStatusLabel()` utilisé UNIQUEMENT dans les workflow cards — les autres sections (Risques, Budget, hero) gardent leurs labels existants.
- Le modèle de données (`decision: "core" | "conditional" | "challenge"`) est inchangé.
- `buildWorkflowStatusSummary()` utilise `getToolDecisionStatus()` comme fallback pour les items sans `slot.decision` explicite.
- L'indicateur de compte est toujours affiché (même quand tous les outils sont visibles), avec libellé adapté.
- Le bouton expand est masqué quand `hiddenCount === 0` (grâce au `isExpandable` guard existant).
- Le badge "À surveiller" (`shouldWatchFamily`, `.sd-stack-map-watch`) est entièrement supprimé du JSX des workflow cards. La logique `shouldShowWorkflowWatch()` et le CSS existant sont conservés pour éviter des régressions.

### Nouvelles étiquettes de statut (workflow cards uniquement)
| Clé interne | FR | EN |
|---|---|---|
| `core` | Socle | Core |
| `conditional` | Selon usage | As needed |
| `challenge` | Extension | Extension |

### Résultat
- Aucun "À challenger" visible dans les cartes workflow.
- Aucun badge "À surveiller" visible dans les cartes workflow.
- Résumé lisible : "Socle : 2 · Selon usage : 4 · Extensions : 3".
- Indicateur de compte : "6 sur 9 outils affichés" / "9 outils affichés".
- Bouton expand visible, avec bordure `#DADAD4`, hover noir.
- Build : 0 erreurs. Lint : 0 erreurs (156 warnings pre-existants inchangés).

---

## 2026-05-18 — Sprint 50 : Balanced hero fact-sheet columns

### Objectif
Remplacer la grille uniforme `repeat(6, 1fr)` de la table signalétique par une grille pondérée : colonnes BUDGET/OUTILS/NIVEAU compactes, colonnes PROFIL/WORKFLOW/RISQUE moyennes à larges. Raccourcir les valeurs dynamiques pour qu'aucune cellule ne devienne un paragraphe.

### Fichiers modifiés
- `src/index.css` — bloc sprint appended : grille pondérée `.sd-hero-fact-table` (1.5fr workflow, 0.4fr outils…), padding `.sd-fact-col` réduit à 22px 24px, modificateur `.sd-fact-col--compact` (valeur 20–24px), modificateur `.sd-fact-col--long` (valeur 15–17px / line-height 1.3), breakpoints 900–1199px → 3 col, ≤900px → 2 col, ≤420px → 1 col.
- `src/pages/StackDetailPage.tsx` — rendu de la table via `.map()` : ajout dynamique des classes `sd-fact-col--compact` (BUDGET, OUTILS, NIVEAU, TOOLS, LEVEL) et `sd-fact-col--long` (PROFIL, WORKFLOW, RISQUE, PROFILE, RISK) ; ajout du helper `truncate(s, max=40)` ; application de `truncate()` aux valeurs PROFIL, WORKFLOW, RISQUE du fallback dynamique.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — mise à jour des spécifications de la table signalétique : grille pondérée, modificateurs compact/long, règle éditoriale max 8 mots, responsive révisé.

### Décisions d'implémentation
- Pas de nouvelles classes sur les stacks éditoriaux dédiés (les valeurs sont déjà courtes) — les classes sont ajoutées dynamiquement sur `repere.label` dans le `.map()`.
- Le fallback dynamique reste intact fonctionnellement ; seule la troncature à 40 chars est ajoutée.
- Les breakpoints remplacent les anciens 1024/640/390 dans le bloc sprint — la cascade CSS garantit que les overrides sprint s'appliquent en dernier.

### Résultat
- Desktop ≥1200px : WORKFLOW 50% plus large que OUTILS, table moins haute.
- 900–1199px : 3 colonnes par rangée.
- ≤900px : 2 colonnes. ≤420px : 1 colonne.
- Build : 0 erreurs. Lint : 0 erreurs (156 warnings pre-existants inchangés).

---

## 2026-05-18 — Sprint 49 : Premium sticky bottom section nav (StackStickyNav)

### Objectif
Ajouter une navigation flottante premium en bas d'écran sur les fiches stack detail (desktop uniquement), remplaçant la subnav inline sur desktop. La subnav inline reste visible sur mobile. Inspiration Awwwards : dark capsule centré, logo à gauche, items au centre, item actif avec bordure outline visible.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout du composant `StackStickyNav` (inline, avant le composant principal), import `useRef`, états `sentinelRef` et `isStickyVisible`, sentinel `<div>` à la fin de la section hero, wrapper `.sd-subnav-wrapper` autour de la subnav inline, rendu de `<StackStickyNav>` en bas du JSX principal.
- `src/index.css` — bloc sprint appended : `.stack-sticky-nav`, `.stack-sticky-nav--hidden`, `.stack-sticky-nav-logo`, `.stack-sticky-nav-items`, `.stack-sticky-nav-item`, `.stack-sticky-nav-item--active`, masquage `.sd-subnav-wrapper` sur desktop (≥768px), masquage `.stack-sticky-nav` sur mobile (≤767px), `scroll-margin-top: 80px` sur sections.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — documentation du composant `StackStickyNav`.

### Architecture du composant
- `StackStickyNav` : composant fonctionnel inline dans `StackDetailPage.tsx`, reçoit `sections`, `activeId`, `prefix`, `visible`.
- Visibilité contrôlée par `IntersectionObserver` sur un sentinel `<div>` placé à la fin de la `<section>` hero. Quand le sentinel sort du viewport, `isStickyVisible` passe à `true`.
- Active state : partagé avec l'état `activeSection` existant (scrollspy déjà en place).
- Click : `scrollIntoView({ behavior: 'smooth', block: 'start' })`.
- Animation : `opacity` + `translateY` 220ms ease. `prefers-reduced-motion` → transition 0ms.

### Décisions d'implémentation
- Pas de nouveau fichier : composant inline dans `StackDetailPage.tsx`.
- La subnav inline existante (`sd-nav`) est conservée intacte pour mobile — seul son wrapper `.sd-subnav-wrapper` est masqué sur desktop via CSS.
- `aria-label` sur le `<nav>`, `aria-current="page"` sur l'item actif, focus ring visible.

### Résultat
- Desktop ≥768px : capsule flottante sombre en bas, subnav inline masquée.
- Mobile <768px : subnav inline visible, capsule masquée.
- Build : 0 erreurs. Lint : 0 erreurs (warnings pre-existants inchangés).

---

## 2026-05-18 — Sprint 48 : Hero premium fact sheet — no CTA, bigger typography, generous spacing

### Objectif
Finaliser le hero des fiches stack en bloc éditorial premium : supprimer le CTA "Analyser ma stack" du hero, agrandir la typographie (H1 plus grande, valeurs de table plus lisibles), aérer les paddings, garder la non-redondance absolue.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — suppression du `<Link>` CTA dans la zone hero (`.sd-hero-editorial`).
- `src/index.css` — bloc sprint appended : overrides `.sd-hero-editorial` (padding 96px), `.sd-hero-h1` (weight 700, clamp plus large), `.sd-hero-desc` (color #3A3A38), `.sd-hero-eyebrow` (margin-bottom 20px), `.sd-hero-fact-table` (margin-top 56px, margin-bottom 72px), `.sd-fact-col` (padding 24px), `.sd-fact-value` (clamp ~15–19px). Mobile 390px → 2 colonnes (pas 1).
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — règle mise à jour : Zéro CTA dans le hero, non-redondance absolue explicitée, typographie et paddings cibles documentés.

### Résultat
- Hero : breadcrumb → eyebrow → H1 → promesse → table signalétique. Rien d'autre.
- CTA supprimé du hero. Il reste dans `sd-cta-band` après les sections.
- H1 : weight 700, clamp(3.25rem, 5.5vw, 4.5rem), letter-spacing -0.065em.
- Valeurs de la table : clamp(0.9375rem, 1.3vw, 1.1875rem), lisibles sans zoom.
- Mobile 390px : table reste en 2 colonnes (pas de scroll horizontal, pas de colonne unique).
- Build : 0 erreurs. Lint : 0 erreurs (warnings pre-existants inchangés).

---

## 2026-05-18 — Stack detail : hero premium fact sheet (table signalétique, zéro panneau droit)

### Objectif
Transformer le hero des fiches stack en un bloc éditorial propre suivi d'une table signalétique horizontale à 6 colonnes. Suppression du panneau droit (budget + watchout = doublons). Chaque information n'apparaît qu'une seule fois.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — nouveau layout héro (`.sd-hero-editorial` + `.sd-hero-fact-table`), labels repères renommés (PROFIL/WORKFLOW/BUDGET/OUTILS/NIVEAU/RISQUE), suppression du panneau `.sd-snapshot`, données éditoriales ajoutées pour `consultant-b2b-propre`, alias de slug `consultant-b2b` → `consultant-b2b-propre`, nettoyage des variables inutilisées (budgetDisplay, watchText, logoPills, logoOverflow).
- `src/index.css` — nouveau bloc sprint avec classes `.sd-hero-editorial`, `.sd-hero-fact-table`, `.sd-fact-col`, `.sd-fact-label`, `.sd-fact-value`. Responsive 6→3→2→1 colonnes.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — règle hero mise à jour.

### Détails
- Suppression de `.sd-reperes-grid` (grille 2×3 administrative) et du panneau `.sd-snapshot` (budget + watchout + logos).
- Remplacement par `.sd-hero-fact-table` : une seule rangée horizontale de 6 colonnes — PROFIL · WORKFLOW · BUDGET · OUTILS · NIVEAU · RISQUE.
- Contenu éditorial spécifique pour 5 stacks : `consultant-b2b-propre`, `designer-freelance-solo`, `developpeur-freelance-shipper`, `createur-sites-ia-automation`, `architecte-interieur`.
- Fallback dynamique pour toutes les autres stacks via `buildFallbackEditorial`.
- Slug alias : `/fr/stacks/consultant-b2b` résolu vers `consultant-b2b-propre`.
- Table style : fond `#FAFAF7`, bordure `#DADAD4`, radius 16px, labels 10px uppercase, valeurs 14px/600.

---

## 2026-05-18 — Stack detail : hero decision dashboard (repères compact + panel simplifié)

### Objectif
Simplifier le hero des fiches stack en un "decision dashboard" lisible en 5 secondes. Remplacement des 3 grandes cartes (POUR QUI / CE QUE ÇA COUVRE / À ÉVITER SI) par une grille compacte de 6 repères. Simplification du panel droit pour éviter les doublons.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — nouveau composant repères, `getHeroDecisionMap` retourne `reperes` + `socleSlugs`, panel droit allégé, helper `getSocleTools`, nettoyage imports inutilisés.
- `src/index.css` — nouveau bloc sprint avec classes `.sd-reperes-grid`, `.sd-repere-item`, `.sd-repere-label`, `.sd-repere-value`.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — règle hero decision dashboard mise à jour.

### Détails
- Les 3 cartes `stack-fit-card--hero` (POUR QUI / CE QUE ÇA COUVRE / À ÉVITER SI) sont supprimées du hero.
- Remplacement par `.sd-reperes-grid` : grille 3×2 de data points (Pour qui · Workflow · Budget · Outils · Niveau · À surveiller).
- Contenus spécifiques pour 4 stacks : `designer-freelance-solo`, `developpeur-freelance-shipper`, `sites-ia-automation`, `architecte-interieur`. Fallback dynamique pour les autres.
- Panel droit : suppression de la grille facts (Profil/Outils/Niveau/Complexité) — ces infos sont maintenant dans les repères. Seuls Budget cible + Socle (logos) + À surveiller restent.
- Helper `getSocleTools` : utilise `socleSlugs` éditoriales si définies, sinon remonte les outils Socle de la stack.
- `getHeroDecisionMap` refactorisé pour retourner un type `HeroDecisionMap` avec `reperes[]` et `socleSlugs[]`.
- Imports inutilisés supprimés : `getStackDerivedFields`, `getStackObjectives`.

---

## 2026-05-17 — Stack detail : système éditorial, logos et lignes pointillées

### Objectif
Renforcer le langage UI des fiches stack avec des marqueurs ToolTrim plus reconnaissables : séparateurs pointillés, chips d'usage, matrice de décision avec logos et lignes outils plus éditoriales.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — chips d'usage, matrice décisionnelle avec logos/fallbacks, colonne décision dédiée dans les lignes outils.
- `src/index.css` — utilitaire pointillé, chips larges, matrice éditoriale, colonne décision et rythme responsive.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — marqueurs réutilisables pour fiches stack.

### Détails
- Ajout des usages clés dans l'overview pour `architecte-interieur` et `developpeur-freelance-shipper`.
- Remplacement des quatre cartes décision par des lignes éditoriales avec logos ou fallback textuel.
- Ajout d'une colonne décision dédiée dans la liste d'outils, avec séparateurs pointillés.
- Affinage du résumé hero avec séparateurs pointillés internes.

---

## 2026-05-17 — Stack detail : outils recommandés en liste de décision

### Objectif
Transformer la section “Outils recommandés” des fiches stack en liste de décisions plus lisible, notamment pour les longues stacks comme architecte d'intérieur.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — titre, sous-texte, légende en chips, headers de catégories et lignes d'outils nettoyées.
- `src/index.css` — nouveau layout compact pour les lignes d'outils, catégories et états responsive.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — pattern de liste outils pour les fiches stack.

### Détails
- Remplacement des points couleur par des chips textuelles “Essentiel”, “Conditionnel”, “À challenger”.
- Suppression des libellés répétés “Rôle” et “Pourquoi” dans chaque ligne.
- Catégories structurées avec nom, compteur et séparateur net.
- Lignes organisées autour de l'identité outil, la raison, le prix et l'action.

---

## 2026-05-17 — Stack detail : vue d'ensemble architecte d'intérieur

### Objectif
Rendre la section “Vue d'ensemble” plus lisible sur les fiches stack, avec un titre éditorial court, des cartes de lecture et une note ToolTrim plus légère.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — titre, intro et cartes spécifiques pour la stack architecte d'intérieur ; note ToolTrim restructurée.
- `src/index.css` — affinage typographique et card-based layout pour la section overview et la note.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — règle de pattern pour les sections “Vue d'ensemble” des fiches stack.

### Détails
- Remplacement du H2 audience trop long par “Une chaîne claire, du brief au chantier.” pour `/fr/stacks/architecte-interieur`.
- Passage de “Elle sert à / Elle évite / Elle n'est pas faite pour” en cartes blanches avec bordures fines.
- Note ToolTrim allégée avec une ligne principale, une astuce de dossier projet et un point “À challenger”.

---

## 2026-05-16 — Sprint 6 : Ticker Awwwards — typographie pure, animation lente

### Objectif
Transformer la barre ticker en signature éditoriale fine et rythmée, style Awwwards.
Supprimer les logos. Textes courts. Séparateur sobre. Animation lente.

### Fichiers modifiés
- `src/components/home/TickerBar.tsx` — réécriture complète (sans logos)
- `src/index.css` — override hp-ticker height 40px + nouvelles classes hpt-*
- `tailwind.config.ts` — durée animation 28s → 45s
- `docs/CHANGELOG_AI.md` — ce fichier

### TickerBar.tsx

**Modèle de données simplifié :**
```ts
interface TickerItem {
  tools: string;       // nom(s) propres, identiques FR/EN
  decisionFr: string;  // décision courte en français
  decisionEn: string;  // décision courte en anglais
}
```

**9 items :** Notion+Trello / Slack Pro / Zoom+Teams / Zapier / HubSpot / Figma+Sketch / Loom / Harvest / Coda+Notion

**Structure d'un item rendu :**
```
<span class="hpt-item-group">
  <span class="hpt-tools">Notion + Trello</span>      ← 400 / #6F6F68
  <span class="hpt-decision">Doublon possible</span>  ← 600 / #222222
  <span class="hpt-sep">◌</span>                     ← opacity 0.35
</span>
```

**Pas de `useState`, pas de logos, pas d'imports inutiles.** `aria-hidden="true"` (décoratif).

### CSS — classes Sprint 6

**`.hp-ticker` :** `height:40px` (était 44px), `display:flex; align-items:center`

**`.hpt-track` :** `display:inline-flex; align-items:center; white-space:nowrap; height:40px`

**`.hpt-item-group` :** `display:inline-flex; align-items:center; gap:10px`

**`.hpt-tools` :** `font-size:14px; font-weight:400; color:#6F6F68`

**`.hpt-decision` :** `font-size:14px; font-weight:600; color:#222222`

**`.hpt-sep` :** `font-size:14px; color:#222222; opacity:0.35; margin:0 22px`

**`prefers-reduced-motion` :** `animation: none !important` sur `.animate-ticker`

### tailwind.config.ts

`ticker: "ticker 45s linear infinite"` (était 28s)

---

## 2026-05-16 — Sprint 5 : Ticker logos · Titre section · Design tokens espacement

### Objectif
Rendre le ticker visuellement concret (logos d'outils), introduire les 3 cards avec un vrai titre éditorial, et ancrer tous les espacements dans des tokens de design system.

### Fichiers modifiés
- `src/components/home/TickerBar.tsx` — réécriture complète avec logos
- `src/pages/HomePage.tsx` — `EntryCardsSection` : ajout header éditorial + renommage classes
- `src/index.css` — tokens `--space-*`, classes `hpt-*` (ticker), classes `home-actions-*`
- `docs/CHANGELOG_AI.md` — ce fichier

### TickerBar.tsx — réécriture avec logos

**Structure item :**
```
[logo] Outil A  +  [logo] Outil B  →  Décision
```

**Nouveau data model :**
```ts
interface TickerItem {
  tools: Array<{ name: string; domain: string }>;
  decisionFr: string;
  decisionEn: string;
}
```

**Composant `TickerLogo` :** favicon CDN (`t3.gstatic.com/faviconV2`) + lettre initiale en fallback via `useState`.

**8 items :** Notion+Coda / Slack / Zoom+Teams / HubSpot / Zapier / Harvest+Pennylane / Figma+Sketch / Loom

**Nouvelles classes CSS `hpt-*` :**
- `.hpt-item` : `display:inline-flex; height:44px; padding:0 22px; border-right:1px solid #DADAD4`
- `.hpt-logo` : pill 24×24px, border #DADAD4, bg white
- `.hpt-logo img` : max 15×15px
- `.hpt-name` : 13px #6F6F68
- `.hpt-plus` : 11px #9A9A92
- `.hpt-arrow` : 13px #9A9A92
- `.hpt-decision` : 13px 600 #222222

**`.hp-ticker` override :** `height:44px; max-height:none`

### HomePage.tsx — EntryCardsSection

**Section wrapper :** `hac-section` → `home-actions-section`
**Grid :** `hac-grid` → `home-actions-grid`

**Header éditorial ajouté au-dessus de la grille :**
- Eyebrow : "TROIS FAÇONS DE DÉCIDER"
- Titre : "Commence par la bonne question." — `clamp(2.25rem, 4vw, 3.5rem)` / `ls -0.05em`
- Description : 17px / `max-width: 680px`

### index.css — tokens et classes

**Tokens d'espacement** ajoutés dans `:root` (remplace le commentaire placeholder) :
```css
--space-2xs: 4px;   --space-xs: 8px;    --space-sm: 12px;
--space-md: 16px;   --space-lg: 24px;   --space-xl: 32px;
--space-2xl: 48px;  --space-3xl: 64px;  --space-4xl: 96px;
```

**`.home-actions-section` :** `padding: var(--space-3xl) 0 72px` (mobile: `var(--space-2xl) 0 56px`)
**`.home-actions-header` :** `max-width:760px; margin-bottom: var(--space-2xl)`
**`.home-actions-grid` :** 3 colonnes, gap 16px (mobile: 1 colonne, gap 14px)

---

## 2026-05-16 — Sprint 4d — HomeActionCards (contours noirs, header tableau, logos, scénario)

### Objectif
Remplacer les colonnes textuelles par 3 vraies cards avec contour noir, header interne façon tableau, logos d'outils dans pills, scénario concret, capsule verdict, CTA.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — `EntryCardsSection` réécrite + `HacLogo` component
- `src/index.css` — bloc `hac-*` (~130 lignes)

### Détails
- `hac-card` : `border:1.5px solid #222222; border-radius:12px`
- `hac-header` : grid 2 colonnes (label / numéro), `border-bottom:1.5px solid #222222`
- `hac-logo` : pill 30×30px, bg white, `border:1px solid #DADAD4`
- `hac-capsule` : pill 26px, `border:1px solid #222222`
- Mobile : 1 colonne, gap 14px

---

## 2026-05-16 — Sprint Home : Identité et vie (Hero 2-col + modules produit)

### Objectif
Rendre la home plus vivante, concrète et produit-focused. Montrer le geste ToolTrim dès le hero : auditer, trier, garder, couper, remplacer. Ajouter des modules visuels qui donnent une identité produit immédiate.

### Fichiers modifiés
- `src/components/home/HeroSection.tsx` — réécriture complète (2-col + StackAuditPreview)
- `src/pages/HomePage.tsx` — enrichissement de 3 sections + 2 nouvelles sections
- `src/index.css` — ajout classes `hp-*` Sprint 4 (~350 lignes)
- `docs/CHANGELOG_AI.md` — ce fichier

### HeroSection.tsx — réécriture 2-colonnes

**Supprimé :**
- `eh-root--centered` (hero centré, colonne unique)
- `justifyContent: center` sur tous les éléments

**Ajouté :**
- Layout `hp-hero-2col` : `1fr 420px` sur desktop, colonne unique sous 1100px
- `hp-hero-left` : eyebrow + H1 alignés à gauche + description + CTAs
- `hp-hero-right` : `StackAuditPreview` inline component
- **`AuditToolLogo`** : favicon CDN (`t3.gstatic.com/faviconV2`) + lettre fallback via `useState`
- **`AuditBadge`** : 4 variants CSS (`--keep` vert / `--challenge` ambre / `--duplicate` rouge / `--soon` gris)
- **`StackAuditPreview`** : 5 outils (Notion/Canva/Loom/Trello/Zapier), header budget actuel 85€, footer budget cible 48€ + saving −37€/mois, hover "Pourquoi?" reveal (CSS pur, no JS), mini-CTA "Auditer ma vraie stack", disclaimer italique

### HomePage.tsx — enrichissements et nouvelles sections

**EntryCardsSection enrichie :**
- Ajout `exampleFr`/`exampleEn` par carte (italic sous la description)
- CTA spécifique par carte : "Lancer l'audit" / "Voir les stacks" / "Comparer maintenant" (au lieu de "Commencer" générique)

**ManifestoSection enrichie :**
- Ajout bloc `hp-decisions` après les 3 paragraphes
- 3 lignes : Garder / Couper / Remplacer — chacune avec clé uppercase + description en gras ciblé

**WhatWeCutSection réécrite (liste → decision rows) :**
- Passage de `hp-cuts-item` (dash + texte) → `hp-cut-row` (point + titre + exemple italique)
- Chaque item a maintenant un exemple concret (ex : "Loom ouvert 2 fois ce mois. Slack video suffit.")

**AvantAprèsSection — NOUVELLE :**
- Heading : "9 outils, 123 €/mois → 5 outils, 48 €/mois."
- 2 panels côte à côte (`hp-aa-panel` / `hp-aa-panel--after`)
- Panel Avant : header cream, 9 outils listés avec prix
- Panel Après : header noir, items kept (vert) vs cut (barré gris) avec label doublon/dormant/trop tôt
- Saving summary : "−75 € / soit −900 €/an"
- CTA : "Calculer mon économie →"

**MethodeSection — NOUVELLE :**
- Heading : "3 étapes. Pas de jargon." + CTA inline "Commencer l'audit"
- Grille 3 colonnes (`hp-methode-grid`) : 01 usage / 02 doublons / 03 décision
- Chaque step : grand numéro décoratif (couleur cream), titre, description, exemple en box italique

**Ordre des sections mis à jour :**
1. Hero → 2. TickerBar → 3. EntryCards → 4. Manifesto → 5. WhatWeCut → **6. AvantAprès (NOUVEAU)** → **7. Méthode (NOUVEAU)** → 8. BusinessObjectives → 9-16. sections existantes

### index.css — nouvelles classes Sprint 4 (`@layer components`)

| Famille | Classes |
|---------|---------|
| Hero 2-col | `hp-hero-2col`, `hp-hero-left`, `hp-hero-right` |
| Audit preview | `hp-audit`, `hp-audit-header`, `hp-audit-row`, `hp-audit-logo`, `hp-audit-badge` (4 variants), `hp-audit-price`, `hp-audit-why`, `hp-audit-footer`, `hp-audit-mini-cta`, `hp-audit-disclaimer` |
| Entry enriched | `hp-entry-example`, `hp-entry-example-label` |
| Decisions | `hp-decisions`, `hp-decision`, `hp-decision-key`, `hp-decision-desc` |
| Cut rows | `hp-cut-rows`, `hp-cut-row`, `hp-cut-row-header`, `hp-cut-row-indicator`, `hp-cut-row-title`, `hp-cut-row-example` |
| Avant/Après | `hp-aa`, `hp-aa-inner`, `hp-aa-panel`, `hp-aa-panel--after`, `hp-aa-panel-header`, `hp-aa-list`, `hp-aa-item`, `hp-aa-item--kept`, `hp-aa-item--cut`, `hp-aa-saving` |
| Méthode | `hp-methode`, `hp-methode-grid`, `hp-methode-step`, `hp-methode-num`, `hp-methode-title`, `hp-methode-desc`, `hp-methode-example` |

### Décisions techniques

- `AuditToolLogo` : `useState(false)` pour détecter l'erreur de chargement favicon → fallback lettre
- Hover "Pourquoi?" : `opacity: 0` → `opacity: 1` sur `.hp-audit-row:hover .hp-audit-why` (pur CSS, 0 JS)
- Badges colorés (vert/ambre/rouge/gris) : seul usage de couleur fonctionnelle sur la home, justifié par la valeur sémiologique (status = décision)
- Pas de gradient, pas de bleu, palette 100% dans le design system existant
- Breakpoint 1100px pour le hero (pas 900px) : la preview audit a besoin d'espace à 420px

---

## 2026-05-16 — Sprint Home : Repositionnement autour de l'audit de stack

### Objectif
Repositionner la home de ToolTrim : sortir du positionnement "comparateur SaaS / annuaire d'outils" pour affirmer le territoire "audit de stack pour freelances et solopreneurs". Le catalogue n'est plus le centre de la home. L'audit de stack devient le CTA principal.

### Fichiers modifiés
- `src/components/home/HeroSection.tsx` — réécriture complète
- `src/pages/HomePage.tsx` — restructuration + 3 nouvelles sections
- `src/index.css` — ajout classes `hp-*` (~130 lignes)
- `docs/CHANGELOG_AI.md` — ce fichier

### HeroSection.tsx — réécriture

**Supprimé :**
- Barre de recherche d'outils (input + chips = comportement annuaire)
- Grille de 12 outils "featured" (Figma, Notion, Slack...)
- Ligne de stat "X outils couverts · prix vérifiés · recommandations indépendantes"
- CTA "Explorer les outils" → /tools
- Import `Search`, `ToolLogo`, `useToolSummaries`, `useNavigate`

**Ajouté :**
- Eyebrow : "pour les freelances et solopreneurs"
- H1 : "Arrête d'empiler les outils. / Construis une stack qui travaille / vraiment pour toi."
- Sous-titre : "ToolTrim aide les freelances et solopreneurs à auditer leurs abonnements, repérer les doublons et choisir les outils qui valent vraiment le coût."
- CTA primaire : "Auditer ma stack →" → `/fr/selector` (noir, `eh-cta-primary` sans `--accent`)
- CTA secondaire : "Explorer les stacks types" → `/fr/stacks` (outline)

### HomePage.tsx — restructuration

**Nouvelle structure des sections :**
1. HeroSection (rewriten)
2. TickerBar (inchangé)
3. **EntryCardsSection** — NOUVELLE
4. **ManifestoSection** — NOUVELLE
5. **WhatWeCutSection** — NOUVELLE
6. BusinessObjectivesSection (titre mis à jour : "Des setups concrets, par métier.")
7. StatsSection (inchangé)
8. PersonasSection (inchangé)
9. HowItWorks (lazy, inchangé)
10. DiffTable (lazy, inchangé)
11. TestimonialsSection (lazy, inchangé)
12. Guides (inchangé)
13. FAQ (stats mises à jour : "< 3 min" + "100% indépendant")
14. FinalCTA (lazy, inchangé)

**Supprimé :**
- Section Categories (grille 4 colonnes de catégories = catalog pur)
- Import `getCategoryIcon`, `stripLeadingEmoji`

**SEO tags mis à jour :**
- Title FR : "ToolTrim — Audite ta stack, coupe ce qui ne sert pas"
- Description FR : centrée sur l'audit, pas sur le nombre d'outils
- JSON-LD `WebSite` : suppression `potentialAction SearchAction` (comportement annuaire)
- JSON-LD `Organization` : description mise à jour

### Nouvelles sections (composants inline)

**EntryCardsSection** — 3 chemins d'entrée
- Grille 3 colonnes desktop (`hp-entries-grid`), 1 colonne mobile (border-top séparateurs)
- 01 "Auditer ma stack" → /selector
- 02 "Trouver ma stack" → /stacks
- 03 "Comparer deux outils" → /comparatifs
- Chaque card : numéro en small caps + titre + description + lien "Commencer →"
- Hover : background #F8F8F4, gap sur la flèche

**ManifestoSection** — "Pas un annuaire de plus"
- Fond `#EDEDE8` (medium cream), border-top `#DADAD4`
- Layout 2 colonnes : heading gauche + 3 paragraphes droite
- Heading : "Pas un annuaire de plus."
- Copy : "ToolTrim ne cherche pas à lister tous les outils du marché. L'objectif est plus simple : t'aider à décider. / Quel outil garder. Quel outil couper. Quel outil remplacer. / Un bon outil doit avoir un rôle clair dans ta stack."
- Mobile : 1 colonne, gap 40px

**WhatWeCutSection** — "Ce que ToolTrim coupe"
- Fond blanc, border-top `#DADAD4`
- Layout 2 colonnes : heading gauche + liste + CTA droite
- Heading : "Tout ce qui alourdit ta stack sans raison."
- Liste 5 items avec dash `hp-cuts-item-dash` + border-bottom `#EDEDE8`
  1. Les doublons fonctionnels
  2. Les outils dormants
  3. Les abonnements trop tôt
  4. Les alternatives trop lourdes
  5. Les stacks qui coûtent plus qu'elles ne rapportent
- CTA "Auditer ma stack →" noir, 48px, radius 8px
- Mobile : 1 colonne, heading puis liste

### Classes CSS ajoutées (hp-* dans index.css)

```
hp-entries, hp-entries-grid, hp-entry, hp-entry + hp-entry
hp-entry-number, hp-entry-title, hp-entry-desc, hp-entry-link
hp-manifesto, hp-manifesto-inner, hp-manifesto-label
hp-manifesto-heading, hp-manifesto-body, hp-manifesto-para
hp-cuts, hp-cuts-inner, hp-cuts-heading, hp-cuts-label
hp-cuts-list, hp-cuts-item, hp-cuts-item-dash, hp-cuts-cta
```

Mobile breakpoints : `hp-entries-grid` → 1 colonne (< 768px), `hp-manifesto-inner` + `hp-cuts-inner` → 1 colonne (< 900px).

---

## 2026-05-15 — Sprint Stacks Facettes : sidebar de facettes /fr/stacks

### Sprint Stacks Facettes — sidebar combinatoire

**Fichiers modifiés** : `src/pages/StacksPage.tsx` (réécriture complète) + `src/index.css` (+280 lignes sk-*)

**Layout**
- `sk-listing-layout` : `grid-template-columns: 256px minmax(0, 1fr)` + gap 48px
- Sidebar sticky : `top: calc(var(--navbar-h, 68px) + 24px)` + `max-height: calc(100vh - navbar - 48px)` + `overflow-y: auto` (scrollable quand contenu > viewport)
- Mobile < 1024px : sidebar masquée, `sk-listing-layout` → 1 colonne

**Sidebar de facettes (desktop)**
- Header : eyebrow "AFFINER", titre 20px, description 14px #6F6F68
- 4 groupes de facettes : PROFIL / OBJECTIF / BUDGET / COMPLEXITÉ
- `sk-facet-group` : border-top + padding 20px 0
- `sk-facet-option` : button pleine largeur 34px, hover #EDEDE8, active #222222
- `sk-facet-count` : count à droite (opacity 0.6), masqué sur option "Tous"
- `sk-sidebar-reset` : bouton discret, désactivé si aucun filtre actif

**Facettes et types**
- `StackFacetProfile` : `"all" | StackPersona` (6 personas)
- `StackFacetObjective` : `"all" | "content" | "sell" | "clients" | "automate" | "produce" | "organize"` (dérivé depuis `subProfiles`)
- `StackFacetBudget` : `"all" | "light" | "standard" | "premium"` (≤50 / 51-150 / >150€)
- `StackFacetComplexity` : `"all" | StackStage` (starter/lean/scale)
- Mapping `OBJECTIVE_SUBPROFILES` : chaque objectif → liste de subProfiles correspondants
- `getStackObjectives(stack)` : dérive les objectifs depuis `stack.subProfiles`
- Filtrage combinatoire : toutes les facettes s'appliquent ensemble

**Compteurs dans la sidebar**
- Calculés dynamiquement sur l'ensemble STACKS (pas sur la sélection courante)
- `countForProfile / countForObjective / countForBudget / countForComplexity`
- Total 212 stacks : Créateur 40, Consultant 47, Designer 36, Développeur 37, Ops 28, Solo 24

**Panneau mobile**
- `sk-mobile-trigger-row` : visible < 1024px, masqué >= 1024px
- Bouton "Filtres" + badge count actif (ex: "Filtres (2)")
- `sk-mobile-panel` : fixed full-screen, fond #F8F8F4
- Header blanc + titre + bouton fermer (×)
- Corps scrollable avec `SidebarContent` (mêmes facettes)
- Footer blanc : CTA "Voir les N stacks" noir + "Réinitialiser" secondaire
- Fermeture via bouton ×, via Escape (event listener), body overflow:hidden pendant ouverture

**Composant partagé `SidebarContent`**
- Utilisé à la fois par `sk-sidebar` (desktop) et `sk-mobile-panel` (mobile)
- Reçoit tous les états facettes en props + callbacks
- `FacetGroup<T>` générique : label + options + active + onChange + counts

**Barre résultats**
- `sk-results-header` : "N stacks trouvées" (gauche) + tri select (droite)
- `sk-results-search` : champ recherche desktop (masqué mobile)
- Le champ recherche mobile est dans `sk-mobile-trigger-row`

**Cards améliorées**
- Tags `sk-card-tags-row` : budget tier + complexité (stage label) + nombre d'outils
- STAGE_LABELS : starter → Débutant / lean → Intermédiaire / scale → Avancé
- `budgetDisplayLabel()` : Budget léger / Standard / Premium

**Empty state**
- `sk-empty-state` : card avec titre brand + description + CTA "Réinitialiser les filtres"
- Reset : remet toutes les facettes à "all", query = "", sort = "recommended"

**Supprimé**
- `StackFilterId` et `FILTER_PILLS` (pills horizontales) — remplacés par sidebar
- `stackMatchesFilter` — remplacé par `stackMatchesFacets`

---

## 2026-05-15 — Sprint Stacks : tri sur /fr/stacks + Sprint Comparatifs Index : refonte /fr/comparatifs

### Sprint Stacks — ajout tri discret

**Fichier modifié** : `src/pages/StacksPage.tsx` + `src/index.css`

**Ajouts**
- `StackSortId` type : `"recommended" | "budget" | "tools"`
- `sortBy` state + sort logic dans `filteredStacks` useMemo
- Sort select (`gi-sort-select`) intégré dans `sk-filter-row` aux côtés des filter pills
- `.sk-filter-row` CSS : flex row, pills flex-1, sort à droite, wraps sur mobile
- Empty state amélioré : message explicit + bouton "Voir toutes les stacks" (reset filter + query + sort)

### Sprint Comparatifs Index — refonte /fr/comparatifs

**Fichier modifié** : `src/pages/ComparesIndexPage.tsx` + `src/index.css` (+280 lignes cix-*)

**Hero** : réécriture inline — suppression `EditorialHero` et méta ANNÉE/PRIX VÉRIFIÉS/VERDICTS.
Structure : eyebrow + H1 `clamp(3.5rem→6rem)` + description 19px + fond `#F8F8F4` border-bottom uniquement.

**Recherche** : input `cix-search-input` (height 56px, border-radius 10px) dans le hero, placeholder éditorial, icône `Search` droite, focus → border #222222.

**Suggestions** : 5 chips `cix-suggestion-chip` (Notion vs Airtable / ChatGPT vs Claude / Zapier vs Make / Figma vs Canva / Linear vs Jira) — navigate vers page comparatif.

**Filtres catégories** : `cix-filter-row` avec 5 `gi-filter-pill` (Tous / IA / Productivité / Design / Automatisation / CRM). Détection catégorie par pattern slugPair via `getSlugCategory()`.

**Grid** : `cix-grid` 2 colonnes desktop / 1 colonne mobile, gap 20px.

**Card** `cix-card` (border `#CFCFC8`, hover `#222222` + translateY(-1px)) :
- Label catégorie uppercase
- VS block : logos ronds 32px + noms tools
- Titre `font-brand clamp(1.375rem→1.75rem)`
- Description dérivée de `verdict.keepIf` ou `shortDescription`
- Ligne prix
- CTA "Lire le comparatif →" avec arrow transition

**Comparateur custom** conservé, restyled avec classes `cix-comparator-*` (sans Tailwind).

**Empty states** : sur search vide + filtres vides → bouton reset.

---

## 2026-05-15 — Sprint Comparatif v2 : renforcement affordance de comparaison

**Fichiers modifiés**
- `src/pages/ComparePage.tsx` — extension interface + 3 nouvelles sections + subnav mis à jour
- `src/index.css` — ajout `cp-overview-*`, `cp-pros-cons-*`, `cp-decision-*` (~130 lignes)

**Nouvelles sections**
1. **"Ce que fait chaque outil"** (`id="outils"`) — 2 cards symétriques (`cp-overview-grid`) : description courte + liste de cas d'usage pour chaque outil, avant le tableau comparatif
2. **"Avantages et limites"** (`id="avantages"`) — remplace l'ancienne section "Limites" isolée ; chaque outil affiche maintenant Avantages (`+` vert) + Limites (`—` gris) en 2 colonnes
3. **"Ce qui doit te faire choisir"** — liste de `CompareDecisionRow` (contexte → outil recommandé)

**Interface `CompareEditorialContent` étendue**
```typescript
toolADesc / toolADescEn
toolAUseCases[] / toolAUseCasesEn[]
toolBDesc / toolBDescEn
toolBUseCases[] / toolBUseCasesEn[]
prosA[] / prosAEn[]     // avantages outil A
prosB[] / prosBEn[]     // avantages outil B
decisionRows: CompareDecisionRow[]   // context + choice
```

**Subnav** : 7 ancres (Verdict / Ce que font les outils / Comparaison / Avantages / Profils / Prix / FAQ)

**Labels verdict** : "Prends {toolA} si…" / "Prends {toolB} si…" / "Évite les deux si…" (plus explicites)

**`buildFallbackContent`** mis à jour avec les nouveaux champs (dérivés des données outil)

---

## 2026-05-15 — Sprint Stack Detail : refonte StackDetailPage en page de décision éditoriale

**Fichiers modifiés**
- `src/pages/StackDetailPage.tsx` — réécriture complète (~1230 lignes)
- `src/index.css` — ajout du système `sd-*` étendu (~297 lignes)

**Architecture**
- Supprimé : bande métriques `sd-summary`, section Avis standalone, ancienne section Pièges
- Ajouté : `StackEditorialContent` interface + `EDITORIAL_REGISTRY` + `buildFallbackEditorial()`
- Ajouté : `PERSONA_LAYERS` — couches thématiques spécifiques par persona (contenu : IA / Idées / Visuels / Vidéo / Publication / Stockage)
- Conservé intact : `ToolPanel` + `Sheet`/`SheetContent`/`SheetClose` (shadcn/ui)

**Interfaces TypeScript**
```typescript
interface StackEditorialContent {
  verdictShort / verdictShortEn
  overviewIntro / overviewIntroEn
  overviewLabels[3] / overviewTexts[3] + EN
  priority: { essential[3], optional[3], challenge[3] } + EN
  budgetRows: StackBudgetRow[3]         // tier / amount / desc
  risks: StackRiskEnhanced[5]           // problem / consequence / reco
  altVariants: StackAltVariant[3]       // label / title / budget / tools / compromise
  faq: StackFaqItem[5]                  // q / a + EN
  expertNote / expertNoteEn
}
```

**Structure de la page (7 nouvelles sections + hero 2-col)**
1. **Hero 2 colonnes** — breadcrumb, eyebrow STACK, H1 `font-brand clamp(3.25rem,6vw,5.5rem)` ls -0.06em, desc 18px / module `sd-snapshot` sticky (logos pastilles 28px, métriques, verdict court)
2. **Subnav sticky** — 6 ancres (Vue d'ensemble / Outils / Budget / Risques / Alternatives / FAQ), underline noir
3. **Vue d'ensemble** — intro 17px + grille 3 colonnes (Elle sert à / Elle évite / Elle n'est pas faite pour) + note expert fond #EDEDE8
4. **Outils** — sections par couche (PERSONA_LAYERS ou STACK_LAYERS), bouton "Voir le détail" → ToolPanel
5. **Priorités** — `sd-priority-grid` 3 colonnes, border-top colorée (vert/gris/rouge), items avec dashes
6. **Budget** — `sd-budget-list` 3 lignes (Minimal / Recommandé / À surveiller), grille 180px + 110px + 1fr
7. **Risques** — `sd-risk-enhanced-row` 3 colonnes (Problème / Conséquence / Recommandation)
8. **Alternatives** — `sd-alt-grid` 3 cards (Minimale / Recommandée / Intensive)
9. **CTA band** — fond `#EDEDE8`, `sd-cta-inner` wrapper (max 1280px)
10. **FAQ** — `sd-faq-list` avec `<details>/<summary>` natif + ChevronDown rotatif

**Contenu éditorial createur-contenu-operateur**
Stack `createur-contenu-operateur` : 8 outils (ChatGPT/Notion/Canva/Tally/Beehiiv/Buffer/Descript/Google Drive), 5 risques, 3 variantes alternatives, 5 FAQ.

---

## 2026-05-15 — Sprint Comparatif : refonte /fr/comparatif/:pair en page de décision éditoriale

**Fichiers modifiés**
- `src/pages/ComparePage.tsx` — réécriture complète
- `src/index.css` — ajout du système `cp-*` (~300 lignes)

**Architecture**
- Supprimé : `PageHero`, `CompareSidebar`, `CompareVerdictCards`, `CompareStrengthBars`, `FeatureDiff`, `ProsConsSection`, `QuickVerdict`, `ToolFaceCard`, `PricingSection` (tous à fond bleu)
- Ajouté : contenu éditorial hardcodé `NOTION_VS_AIRTABLE` + registre `EDITORIAL_CONTENT` + fallback générique `buildFallbackContent()`

**Structure de la page (13 sections)**
1. **Hero 2 colonnes** — breadcrumb, eyebrow COMPARATIF, H1 `font-brand clamp(4rem,7vw,7rem)` ls -0.06em, phrase de cadrage 21px, verdict court 18px / module `cp-vs-module` sticky (logos, séparateur VS, verdict rapide)
2. **Subnav sticky** — 6 ancres (Verdict / Comparaison / Profils / Prix / Alternatives / FAQ), underline noir, zéro bleu
3. **Verdict rapide** — `cp-verdict-grid` 3 colonnes (Notion gagne si / Airtable gagne si / À éviter si)
4. **Tableau comparatif** — `cp-table` 10 lignes × 4 colonnes (Critère / Notion / Airtable / Verdict), responsive `data-label`
5. **Profils** — `cp-profile-grid` 6 cartes (persona + recommendation + cas d'usage)
6. **Prix** — 2 `cp-price-row` + bloc recommandation ToolTrim
7. **Limites** — `cp-limits-grid` 2 colonnes avec dashes `::before "—"`
8. **Alternatives** — 5 `cp-alt-row` (lien `/tool/` si outil en DB, sinon `<div>`)
9. **CTA band** — fond `#EDEDE8`, bouton noir `<Link>`
10. **FAQ** — 5 `FaqItem` avec `<details>/<summary>` + chevron rotatif

**Composants internes**
- `PricingNote` — rend le `**texte**` en `<strong>` via regex
- `FaqItem` — `<details>/<summary>` avec `useState` pour la rotation du chevron

**Règle éditoriale**
- Zéro couleur bleue (`hsl(var(--primary))`)
- Fond du module VS : `#FFFFFF`, bordure `#DADAD4`
- CTA band : `#EDEDE8` (pas `#F8F8F4`)

---

## 2026-05-15 — Sprint 5b : refonte StacksPage + StackDetailPage

**Fichiers modifiés**
- `src/pages/StacksPage.tsx` — réécriture complète
- `src/pages/StackDetailPage.tsx` — réécriture complète
- `src/index.css` — ajout des systèmes `sk-*` et `sd-*`

### StacksPage — système `sk-*`

**Supprimé** : `EditorialHero`, filtres à checkboxes avec `facetCounts`, `STACK_FILTER_GROUPS`, `STACK_BUDGET_FILTERS`, `selectedFilters` complexe

**Ajouté**
- Hero inline `eh-*` — H1 `clamp(3.5rem, 6vw, 6rem)` ls -0.055em lh 0.98
- Section "Commencer par ton profil" — `sk-profiles-grid` avec 6 `Link` cards (persona → stack recommandée)
- Filtres 7 pills (`gi-filter-pill` / `gi-filter-pill--active`) : Tous / Création / Business / Tech / Ops / Budget léger / IA
- Cards inline `sk-card` : tool logo pastilles (cercles 28px, stack -6px) + risk snippet + budget + badge persona
- `stackMatchesFilter()` — filtre par persona et critères (budget ≤ 50€, slugs IA)

### StackDetailPage — système `sd-*`

**Supprimé** : `Button` import, `ArrowRight` icon, sticky nav en onglets bleus

**Conservé intégralement** : `Sheet` / `SheetContent` / `SheetClose` / `ToolPanel` (inchangé)

**Ajouté**
- Hero `sd-container` — tags persona/stage, H1 `clamp(3.5rem, 7vw, 7rem)` ls -0.06em lh 0.94, bouton noir `<Link>` inline
- `sd-nav` sticky `top: var(--navbar-h, 68px)` — liens `sd-nav-link` (hover noir, zéro bleu)
- `sd-summary` — 4 `sd-metric` : budget / nb outils / étape / risque
- `sd-decision-grid` — verdict 3 colonnes (À copier si / Risque principal / À éviter si)
- `sd-tool-row` — 5 colonnes : logo | nom+rôle | raison | badge statut | flèche
- Badges statut : couleurs inline (vert core / gris conditional / rouge challenge)
- `sd-risk-row` — liste des pièges par outil (section conditionnelle `hasTraps`)
- `sd-cta-band` — titre `font-brand` + bouton noir
- `sd-related-grid` — 3 stacks liées (`sd-related-card`)

**Fix React hooks** : `relatedStacks = useMemo(...)` déplacé avant le `if (!stack) return <Navigate/>` (violations de règles des hooks)

---

## 2026-05-15 — Sprint 4 : Cards / Listings — unification du système de cards

**Fichiers modifiés**
- `src/pages/ToolsPage.tsx` — grille principale migrée vers ToolCardEditorial
- `src/pages/CategoryPage.tsx` — liste migrée vers ToolRowEditorial
- `src/pages/StacksPage.tsx` — cartes migrées vers StackCardEditorial
- `src/index.css` — ajout du système `tcr-*` (ToolRowEditorial)

**Nouveaux composants**
- `src/components/ToolRowEditorial.tsx` — ligne éditoriale horizontale (rank + logo + contenu + score + prix + CTA)
- `src/components/StackCardEditorial.tsx` — carte stack éditoriale (variants `row` + `compact`)

### ToolCardEditorial activé (anciennement orphelin)
`ToolCardEditorial` remplace `ToolCard variant="default"` dans la grille principale de `ToolsPage`.
Score ToolTrim visible sur chaque carte (`prescription_quality` → score numérique affiché).
`ToolCard variant="featured"` conservé pour la section Sélection éditoriale.

### ToolRowEditorial — nouveau système `tcr-*`
Remplace `ToolCard variant="list-row"` dans `CategoryPage`.
Layout horizontal : rang · logo · nom/catégorie/extrait · score /5 · prix · flèche CTA.
Score masqué sur mobile (≤640px) pour économiser la place.
Badge `tcr-pick` inline si `prescription_quality === "ferme"`.

### StackCardEditorial — extraction des cards StacksPage
Deux variants :
- `row` — carte principale de la liste (image 140px + corps + panneau data logo/coût/outils)
- `compact` — carte recommandée par profil (label persona + titre + bestFor)
`StacksPage` conserve toute la logique data (filtres, facettes, query) ; `StackCardEditorial` gère uniquement le rendu.
Import `ArrowRight` et `ToolLogo` supprimés de `StacksPage` (devenus redondants).

---

## 2026-05-15 — Sprint Guides v2 : filtres, tri, logos, section Commencer ici

**Fichiers modifiés**
- `src/pages/GuidesPage.tsx`
- `src/index.css`
- `docs/DESIGN_SYSTEM.md`

### GuidesPage — nouvelles fonctionnalités

**Barre de filtres éditoriaux** (`gi-filter-bar`, `gi-filter-pill`)
7 filtres : Tous · Comparer · Remplacer · Réduire les coûts · Construire une stack · IA · Freelance.
Pills `height: 34px`, `border-radius: 999px`, fond transparent, filtre actif `background: #222222`. Zéro bleu.
Filtre détecté via keywords dans `title + excerpt + tags + category` (fonction `matchesFilter`).

**Tri discret** (`gi-sort-wrapper`, `gi-sort-select`)
3 options : Récents (date desc) · Sélection ToolTrim (ordre data source) · Lecture courte (readTime asc).
Label uppercase `TRIER PAR`, `<select>` sobre, height 34px, flèche custom SVG inline.

**Logos outils cités — pastilles rondes** (`tool-logo-stack`, `tool-logo-pill`)
Utilise `useArticleTools` (hook existant) pour matcher les outils mentionnés dans chaque guide.
Pastilles 32px, chevauchement `margin-left: -6px`, hover `translateY(-1px)`.
Overflow → pastille `+N` (`tool-logo-more`, fond #F8F8F4).
Label `OUTILS CITÉS` 11px uppercase #9A9A92 au-dessus.
Maximum 5 logos par row.

**Rows guides améliorées** — colonne gauche 150px (était 140px), padding 32px (était 28px)
Left meta : type (GUIDE / COMPARATIF / ALTERNATIVE / STACK) + intent (COMPARER / REMPLACER / RÉDUIRE LES COÛTS / STACK) + read time.
Fonctions `getPostType()` + `getPostIntent()` dérivées des tags/category/slug.

**Section "Commencer ici"** (`gi-start-here-grid`, `gi-start-here-item`)
3 colonnes, placée après le featured block.
Chaque item clique sur un filtre et scroll vers #guides.
Angles : Choisir un outil (comparer) · Remplacer (remplacer) · Stack (stack).
Pas de card lourde : `border-top` uniquement, fond transparent.

**Load more** (`gi-load-more`)
Affiche 12 guides max (1 featured + 11 rows). Bouton secondaire sobre.
Reset automatique de la pagination sur changement de filtre ou de tri.

**Hero right module** — synchro avec `activeFilter`.
Les items (Comparatifs, Alternatives, IA, Stacks, Freelance) utilisent désormais les mêmes IDs que la barre de filtres.

### Responsive

- Filtres : scroll horizontal `overflow-x: auto`, `flex-wrap: nowrap`, `≤700px`
- Tri : sous les filtres sur mobile
- "Commencer ici" : 1 colonne `≤768px`
- Rows : 1 colonne `≤700px`

---

## 2026-05-15 — Sprint Grid : Système de grille global

**Fichiers modifiés**
- `src/index.css`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN_SYSTEM.md`

### Tokens de layout ajoutés dans `:root`

```css
--layout-max:            1440px;   /* full-width shell */
--layout-content:        1280px;   /* contenu éditorial */
--layout-article:        760px;    /* colonne texte article */
--layout-sidebar:        260px;    /* sidebar TOC article */
--layout-tool-sidebar:   360px;    /* sidebar sticky outil */
--layout-gutter:         48px;     /* desktop */
--layout-gutter-tablet:  32px;
--layout-gutter-mobile:  20px;
```

Overrides responsive dans `@layer base` :
- `@media (max-width: 1023px)` → `--layout-gutter: var(--layout-gutter-tablet)`
- `@media (max-width: 767px)` → `--layout-gutter: var(--layout-gutter-mobile)`

### Classes utilitaires créées dans `@layer components`

| Classe | Usage |
|---|---|
| `.layout-shell` | Conteneur 1440px (hero backgrounds, CTA bands) |
| `.layout-content` | Conteneur 1280px (guides, articles) |
| `.layout-article-grid` | Grille 2-col article (760px + 260px TOC) |
| `.layout-tool-grid` | Grille 2-col outil (1fr + 360px sidebar) |

### Corrections d'alignement

**GuideDetailPage** (problème critique — 80px de décalage à 1300px viewport) :
- `ga-body-grid` : `max-width: 1120px` → `max-width: var(--layout-content)` (1280px)
- `ga-cta-inner` : `max-width: 1120px` → `max-width: var(--layout-content)` (1280px)
- `ga-container` : hardcodé 1280px/48px → `var(--layout-content)` / `var(--layout-gutter)`

**GuidesPage** (décalage hero vs body) :
- `eh-container` : `max-width: 1440px` → `max-width: var(--layout-content)` (1280px)
- `gi-container` : hardcodé 1280px/48px → `var(--layout-content)` / `var(--layout-gutter)`

**ToolDetailPage** :
- `td-container` : hardcodé 1440px/48px/20px → `var(--layout-max)` / `var(--layout-gutter)` / `var(--layout-gutter-mobile)`

### Principe après fix

| Zone | max-width | Source |
|---|---|---|
| Hero fonds (CTA bands, diag) | 1440px | `var(--layout-max)` |
| Contenu éditorial (guides, articles, outils) | 1280px | `var(--layout-content)` |
| Colonnes gauches des articles | 760px | `var(--layout-article)` |
| Sidebar TOC | 260px | `var(--layout-sidebar)` |

---

## 2026-05-15 — Sprint 3 : Refonte éditoriale Guides + Articles

**Fichiers modifiés**
- `src/pages/GuidesPage.tsx`
- `src/pages/GuideDetailPage.tsx`
- `src/index.css`
- `src/data/posts-fr.json`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN_SYSTEM.md`

### GuidesPage — améliorations éditoriales

**Hero metadata** : les tags `gi-hero-tag` sont passés de badges avec bordure (`border: 1px solid #DADAD4`, `background: #FFFFFF`) à une rangée de texte brut dot-séparée (`·` en `::before`). Plus léger, plus éditorial.

**Bloc featured** : titre agrandi `clamp(1.75rem, 3vw, 2.75rem)` → `clamp(2rem, 3.5vw, 3rem)`.

**Lignes articles** :
- `gi-row-title` : `clamp(1.5rem, 2.5vw, 2rem)` → `clamp(1.875rem, 3.2vw, 2.625rem)` (30px→42px)
- `gi-row-excerpt` : 15px → 16px, `line-height` 1.5 → 1.45, `max-width` 680→720px, ajout `margin-top: 10px`
- `gi-row-cta` : 14px → 15px, couleur `#9A9A92` → `#222222` (toujours visible, hover opacity)
- `gi-row` padding : 32px → 28px, colonnes `130px` → `140px`

**Correction** : CTA band liait vers `/fr/diagnostic` (route inexistante) → corrigé en `/fr/selector`.

### GuideDetailPage — améliorations éditoriales

**Typographie article** :
- H2 : `clamp(1.875rem, 3vw, 2.625rem)` → `clamp(2.625rem, 4vw, 3.5rem)` (42px→56px)
- H3 : `clamp(1.375rem, 2.2vw, 1.875rem)` → `clamp(1.75rem, 2.5vw, 2.125rem)` (28px→34px), `margin-bottom` 16→18px

**TOC** :
- `ga-toc-col top` : `96px` → `calc(var(--navbar-h, 68px) + 24px)` (utilise la variable canonique)
- `ga-toc-link` : couleur `#9A9A92` → `#6F6F68` (plus visible), taille 13→14px, `margin-bottom` 11→12px
- `ga-toc-nav padding-left` : 18px → 20px

**Encadrés "À retenir"** : le renderer Markdown (`markdownToHtml`) détecte maintenant les blockquotes commençant par `À retenir`, `Key takeaway`, `À noter` ou `Note :` et les transforme en `<div class="ga-takeaway">`. Deux exemples ajoutés dans `posts-fr.json` pour l'article `top-5-competences-ia-freelance-2026`.

**Module outils** : `ToolRow` amélioré — prix v5 utilisé en priorité, badge prix sobre (`border: 1px solid #DADAD4`, `background: #F8F8F4`), usage simplifié.

**Correction** : CTA band liait vers `/fr/diagnostic` → corrigé en `/fr/selector`.

### Hero global (EditorialHero / eh-description)

`eh-description` standardisé : `font-size` 19px fixe (était clamp 17→19px), `line-height` 1.55→1.45, `color` `#4A4A44`→`#6F6F68`, `max-width` 640→680px.

---

## 2026-05-15 — Fix React error #310 — Rules of Hooks violation

**Fichiers modifiés**
- `src/pages/ToolDetailPage.tsx`

### Problème
Trois hooks (`useEffect` redirect + `useRef` × 2 + `useEffect` scroll) étaient déclarés **après** le `if (loading) return` (ligne 170). En React 18 concurrent mode, le nombre de hooks appelés variait selon `loading`, ce qui déclenche l'erreur #310 ("Cannot update a component while rendering a different component").

### Fix
Tous les hooks déplacés avant le premier `return` conditionnel. Les `useRef` et `useEffect` sont maintenant dans le bon ordre : SEO effect → redirect effect → prevSubPageRef → prevSlugRef → scroll effect → puis les `if (loading) return` et `if (!tool) return null`.

---

## 2026-05-15 — Correction footer : suppression bloc marketing global

**Fichiers modifiés**
- `src/components/Footer.tsx`

### Supprimé
Bloc marketing "brand statement" du footer global :
- grand logo picto ToolTrim
- wordmark ToolTrim (clamp 2.8rem → 5rem)
- texte "Votre stack coûte trop cher. On le prouve en 3 minutes."
- bouton bleu "Lancer mon analyse"
- mention "Gratuit · Sans inscription"
- radial glow background

### Conservé
- Colonnes de navigation (Produit / Catégories / Outils / Entreprise / Légal)
- Barre de copyright et liens légaux

### Nettoyage imports
Supprimés de `Footer.tsx` car inutilisés : `useLocation`, `ArrowRight`, `pictoLogo`.
La logique conditionnelle `isToolPage` a également été retirée (plus nécessaire).

---

## 2026-05-15 — Sprint 2 suite : stabilisation tabs page outil

**Fichiers modifiés**
- `src/pages/ToolDetailPage.tsx`

### Problème
Le commit précédent (`0e8c66d`) utilisait `useNavigate` + `preventScrollReset: true` pour
gérer le scroll des tabs. Cette approche causait une React error #310
("Cannot update a component while rendering a different component") en production,
spécifique à l'environnement `BrowserRouter` (non-data router).

### Fix — approche useRef + useEffect
Remplacement complet de `handleTabClick` / `useNavigate` / `useCallback` par :

```tsx
const prevSubPageRef = useRef<string | null>(null);
const prevSlugRef    = useRef<string | null>(null);

useEffect(() => {
  // Skip premier rendu et changement d'outil
  if (prevSubPageRef.current === null || prevSlugRef.current !== slug) {
    prevSubPageRef.current = subPage;
    prevSlugRef.current    = slug ?? null;
    return;
  }
  if (prevSubPageRef.current === subPage) return;
  prevSubPageRef.current = subPage;

  const id = subPage === "presentation" ? "analyse" : subPage;
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 92, behavior: "smooth" });
}, [subPage, slug]);
```

- `<Link>` gère la navigation normalement (URL + SEO préservés)
- L'`useEffect` détecte le changement de `subPage` et scrolle
- L'offset `92px` = navbar 68px + marge de confort
- Les sections ont `id="analyse|prix|alternatives|avis|faq"` + `scroll-margin-top` CSS

### Nettoyage imports
Supprimés : `useNavigate`, `useCallback`, `ToolVerdictBlock` (orphelin), `TrendingDown`, `Sparkles`, `ShieldCheck`.

---

## 2026-05-15 — Sprint 2 correction : Suppression CTA dupliqués

**Fichiers modifiés**
- `src/pages/ToolDetailPage.tsx`
- `src/components/Footer.tsx`
- `docs/DESIGN_SYSTEM.md`

### Problème
Sur les pages outils, 3 blocs CTA s'empilaient en bas de page :
1. `td-diag-band` — "[outil] fait partie de ta stack ?" (contextuel)
2. `td-footer-cta` — "Une stack plus claire. Moins d'abonnements inutiles." (global)
3. Footer brand statement — logo picto + "Votre stack coûte trop cher. On le prouve en 3 minutes." + bouton bleu

### Fix

**`ToolDetailPage.tsx`** — suppression complète de la section `td-footer-cta` (CTA global inline). Ne reste que `td-diag-band` (CTA contextuel outil).

**`Footer.tsx`** — ajout de `useLocation()` et de la variable `isToolPage` (regex `/\/tool\/[^/]+/`). Le bloc brand statement est conditionnel : `{!isToolPage && (...)}`. Il reste visible sur toutes les autres pages (home, tools, guides, catégories, comparatifs…).

**`DESIGN_SYSTEM.md`** — ajout de la règle "Une seule conversion par page outil" avec table de référence et justification.

---

## 2026-05-15 — Sprint 2 : Refonte template page outil

**Fichiers modifiés**
- `src/pages/ToolDetailPage.tsx`
- `src/components/tool/StickyDecisionCard.tsx`
- `src/index.css`

### 1. H1 conditionnel — noms courts (≤ 5 caractères)

**Problème :** Pour les outils à noms courts (Box, Slack, Zoom…), le H1 en `clamp(4.5rem, 8vw, 7.75rem)` atteignait 124px — disproportionné visuellement.

**Fix :** Condition inline dans `ToolDetailPage.tsx` :
- `tool.name.length <= 5` → `clamp(4.5rem, 8vw, 6.5rem)` (max 104px)
- Sinon → `clamp(4.5rem, 8vw, 7.75rem)` (max 124px, inchangé)

Pages prioritaires vérifiées : `/fr/tool/box` (3 chars ✓) · `/fr/tool/framer` (6 chars → max normal ✓)

### 2. Sidebar sticky top — ajustement offset

**Avant :** `top: calc(var(--header-height) + 24px)` (92px total)
**Après :** `top: calc(var(--navbar-h, 68px) + 20px)` (88px total)

- Utilise la variable canonique `--navbar-h` avec fallback `68px`
- Réduit l'offset de 24px → 20px conformément au spec Sprint 2
- Modifié dans `.td-sidebar-desktop` (index.css)

### 3. Label "Prix à partir de" dans StickyDecisionCard

**Avant :** La ligne de fait affichait toujours `Prix` comme label.
**Après :** Si `displayPrice > 0`, le label devient `Prix à partir de` / `From`. Sinon reste `Prix` / `Price`.

Logique dans `metaRows` de `StickyDecisionCard.tsx`.

---

## 2026-05-15 — Sprint 1 : Stabilisation structurelle

**Fichiers modifiés**
- `src/components/Navbar.tsx`
- `src/index.css`

**Fichiers créés**
- `CLAUDE.md`
- `docs/AI_HANDOFF.md`
- `docs/ROADMAP.md`

### 1. Mobile menu — fix complet

**Problème :** Le panel Explorer (`EditoralPanel`) utilisait des styles inline fixes (`left: 24px`, `right: 24px`, `height: 560px`) quel que soit l'écran. La media query existante (`max-width: 767px`) ne couvrait pas les tablettes (768–1023px).

**Fix :**
- Ajout d'un état `isMobile` dans `Navbar` (detecté via `window.innerWidth < 1024`, mis à jour au resize)
- Passage de `isMobile` à `EditoralPanel` comme prop
- `EditoralPanel` utilise des styles inline conditionnels :
  - **Mobile (< 1024px)** : `top: 68px, left: 0, right: 0, bottom: 0, height: auto` → full-screen sous le header
  - **Desktop (≥ 1024px)** : comportement inchangé (`left: 24px, right: 24px, height: 560px`)
- Classe `panel-rail-footer` ajoutée au div footer du rail (caché sur mobile via CSS)
- Media query CSS étendue de `max-width: 767px` → `max-width: 1023px` avec layout corrigé :
  - `panel-body` : `height: auto; flex: 1; min-height: 0` (fix du bug height: 100% sur parent auto)
  - `panel-rail` : scrollable horizontalement, `border-right: none; border-bottom: 1px solid #DADAD4`
  - `panel-content` : `flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden`
  - `panel-columns` : `flex-wrap: wrap; gap: 32px 40px`
  - `panel-link` : `white-space: normal` (wrapping sur écrans étroits)
- Fermeture Escape : déjà implémentée
- Fermeture au clic extérieur : déjà implémentée (click-catcher `z-[45]`)

### 2. Variable --navbar-h

Ajout de `--navbar-h: 68px` dans `:root` comme variable canonique.
`--header-height: var(--navbar-h)` est maintenant un alias.

Utilisations :
- `.td-sidebar-desktop` : `top: calc(var(--header-height) + 24px)`
- `.td-tab-nav` : `top: var(--header-height)`
- Plus de valeurs hardcodées (`88px`) dans le CSS.

### 3. Sticky sidebar — vérification

La sticky sidebar fonctionne correctement depuis Session 1. Pattern vérifié :
- `position: sticky` est sur `.td-sidebar-desktop` (grid item direct)
- `align-self: start` + `height: fit-content` sont présents
- Parents `td-container` et `td-body-grid` n'ont pas `overflow: hidden`, `transform`, `filter`
- `top: calc(var(--navbar-h) + 24px)` = 92px — suffisant pour passer sous le header

### 4. ToolCardEditorial — documenté (non migré)

`ToolCardEditorial` (src/components/ToolCardEditorial.tsx) existe mais n'est importé nulle part.
Migration vers ToolsPage + CategoryPage documentée en Phase 3 du ROADMAP.

### 5. Dark mode — dette technique documentée

`gi-*` et `ga-*` (guides) n'ont aucun dark variant.
Documenté comme dette technique dans ROADMAP.md (Phase 6).
Non traité dans ce sprint.

### 6. Docs créés

- `CLAUDE.md` — guide pour Claude (conventions, variables, règles)
- `docs/AI_HANDOFF.md` — handoff opérationnel pour reprendre une session
- `docs/ROADMAP.md` — phases + dette technique

---

Suivi des modifications appliquées par sessions Claude. Format : date · session · fichiers · résumé.

---

## 2026-05-15 — Session 3 : Refonte page outil

**Fichiers modifiés**
- `src/pages/ToolDetailPage.tsx`
- `src/components/tool/ToolDiagCta.tsx`
- `src/index.css`

**Résumé**

### Hero simplifié
Le hero était en 2 colonnes (identité gauche + `HeroDecisionSummary` droite) avec une barre de métadonnées (Catégorie / Modèle / Plan gratuit / Mis à jour). Trop chargé, trop répétitif avec la sidebar.

Nouveau hero : colonne unique, max-width 860px. Breadcrumb → logo + badge catégorie → H1 `clamp(4.5rem, 8vw, 7.75rem)` → description 22px → contexte court 17px/#6F6F68. Aucune métadonnée, aucune grille décisionnelle.

Supprimé : `HeroDecisionSummary` (composant + call JSX), `.td-hero-meta` (row de métadonnées), la classe `.td-hero-layout` reconvertie en simple padding block.

### Section Décision rapide (nouveau)
Remplace la section "Verdict ToolTrim + ToolVerdictBlock" qui était la première section du tab Analyse.

Nouvelle structure : eyebrow `DÉCISION RAPIDE` → H2 `{outil} — quand ça a du sens.` → phrase verdict → grille 3 colonnes `.td-dr-grid` (`.td-dr-block` avec label 11px uppercase + texte 17px).

Données : `verdict.keepIf` → "À garder si" · `verdict.avoidIf` → "À challenger si" · `tool.cons[0]` → "Limite principale".

### Onglets renforcés
- Hauteur : 64px → **72px**
- Font-size : 15px → **16px**
- Letter-spacing : -0.015em → **-0.02em**
- Gap entre items : 0 → **40px**
- Underline actif : 1px → **2px**
- Sticky offset : `top: 0` → `top: var(--header-height)` (68px)

### Bande Audit de stack (full-width)
`ToolDiagCta` sorti du body-grid. Placé juste après `</div.td-container>`, toujours visible (pas conditionnel au subPage). Inliné directement dans `ToolDetailPage.tsx`.

Style : `border-top/border-bottom 1px solid #DADAD4`, `background #F8F8F4`, grille `1fr auto`. Titre clamp(2rem → 2.75rem), CTA black button, pas de bleu, pas de card arrondie.

`ToolDiagCta.tsx` mis à jour au même style pour cohérence (si réutilisé ailleurs).

### Footer CTA ToolTrim (full-width)
Nouveau section après la bande audit. Remplace l'ancien bloc avec grand logo décoratif.

Style : `background #F8F8F4`, `border-top 1px solid #DADAD4`, `padding 72px 0`. Grille `1fr auto`, `align-items: end`. Titre `.td-footer-title` clamp(3rem → 5.125rem), lh 0.95, ls -0.055em.

Eyebrow "TOOLTRIM" en 11px uppercase → titre sobre → texte explicatif → CTA "Lancer mon analyse →" + "Gratuit · Sans inscription".

### Variables CSS
Ajout `--header-height: 68px` dans `:root`. Utilisé dans :
- `.td-sidebar-desktop` : `top: calc(var(--header-height) + 24px)`
- `.td-tab-nav` : `top: var(--header-height)`

### Nouvelles classes CSS (index.css)
- `td-dr-grid` / `td-dr-block` / `td-dr-label` / `td-dr-text` — Décision rapide 3 colonnes
- `td-diag-band` / `td-diag-inner` — Bande audit de stack
- `td-footer-cta` / `td-footer-inner` / `td-footer-title` — Footer CTA ToolTrim

---

## 2026-05-14 — Session 2 : Guides index + Guide article

**Fichiers modifiés**
- `src/pages/GuidesPage.tsx` (réécriture)
- `src/pages/GuideDetailPage.tsx` (réécriture)
- `src/index.css` (ajout systèmes `gi-*` et `ga-*`)

**Résumé**
GuidesPage : layout éditorial Awwwards. FeaturedBlock horizontal + ArticleRow 3 colonnes (130px date/cat | titre | lire →) + thème columns + CTA band. Suppression PersonaGuidesSection (photos Unsplash).

GuideDetailPage : header `ga-header` avec eyebrow + `ga-title` clamp + standfirst. Body grid 2 colonnes `ga-body-grid` (760px + 260px TOC). Système `ga-content` avec sélecteurs explicites H2/H3/blockquote. TOC sticky + barre de progression 2px noire.

---

## 2026-05-14 — Session 1 : StickyDecisionCard + Hero tool

**Fichiers modifiés**
- `src/components/tool/StickyDecisionCard.tsx` (réécriture)
- `src/pages/ToolDetailPage.tsx` (hero 2-col + sticky fix)
- `src/index.css` (système `td-*` initial)

**Résumé**
StickyDecisionCard : score 64px, verdict 16px, ordre header→score→verdict→CTAs→4 facts→alternative. Suppression "Best for / Not ideal if" inline dans la sidebar.

Hero 2-col (déprécié en session 3). Sticky sidebar : bug corrigé — `position: sticky` mis sur `.td-sidebar-desktop` (grid item direct) et non sur un enfant.

---

## 2026-05-16 — Sprint 8 : Ticker logos obligatoire + header actions clarifié

### Objectif
Réconcilier le ticker Awwwards avec la valeur produit ToolTrim : chaque décision doit rester fine, mais toujours montrer les logos des outils concernés.

### Fichiers modifiés
- `src/components/home/TickerBar.tsx` — ticker court avec logos obligatoires et fallback lettre.
- `src/components/home/StatsSection.tsx` — header de section remplacé par “Trois façons de décider”.
- `src/index.css` — classes `home-decision-ticker*` et `ticker-*`, hauteur 44px, séparateurs visibles.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Détails
- Items courts : Loom, Slack Pro, Zoom + Teams, Zapier, HubSpot → Brevo, Figma + Sketch, Harvest + Pennylane, Coda + Notion.
- Logos en pills 26px, image max 17px, fallback initiale.
- Séparation principale via `border-right: 1px solid #DADAD4`.
- Motion respectueuse de `prefers-reduced-motion`.

---

## 2026-05-16 — Sprint 9 : Section position et tri

### Objectif
Renforcer la section "Pas un annuaire" pour en faire un vrai bloc de positionnement et de décision ToolTrim.

### Fichiers modifiés
- `src/components/home/DiffTable.tsx` — remplacement de la table comparative par un module Garder / Couper / Remplacer.
- `src/index.css` — styles `home-position-*` et `home-decision-*`.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Détails
- Nouveau titre : "Pas un annuaire. Un outil de tri."
- Layout desktop 2 colonnes : position à gauche, intro + module de décision à droite.
- Fond #EDEDE8, bordures simples, aucune carte blanche, icône ou gradient.

---

## 2026-05-16 — Sprint 9b : ManifestoSection réellement rendu

### Correction
Le rendu visible de la home utilisait encore un `ManifestoSection` hardcodé dans `src/pages/HomePage.tsx`, placé avant `DiffTable`. La tentative précédente avait modernisé `DiffTable`, mais pas ce bloc rendu en priorité.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — remplacement du JSX `ManifestoSection` par le nouveau module de tri.
- `src/index.css` — styles appliqués aux classes réellement rendues.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Ancien titre supprimé du composant rendu.
- Anciennes lignes "Quel outil garder / couper / remplacer" supprimées.
- Nouveau module `+ GARDER / – COUPER / → REMPLACER` rendu dans la section.

---

## 2026-05-16 — Sprint 10 : Diagramme de décision home

### Objectif
Ajouter du rythme visuel dans la section de positionnement sans illustration générique : montrer comment ToolTrim transforme une stack brute en décisions concrètes.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — ajout du module `EXEMPLE DE TRI` dans `ManifestoSection`, avec logos et fallback initiale.
- `src/index.css` — styles du module `home-stack-*`, connecteur et lignes de décision responsive.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Une stack brute Notion / Trello / ClickUp / Zapier / Loom / Canva est triée visuellement.
- Les décisions affichées sont `À garder`, `À couper`, `À remplacer` et `À challenger`.
- Les logos gardent leurs couleurs natives ; aucune image statique ou décoration gratuite ajoutée.

---

## 2026-05-16 — Sprint 11 : Section éditoriale + cloud de logos

### Objectif
Remplacer le bloc de positionnement trop explicatif par une section plus premium : moins de texte, une idée plus nette, et un cloud de logos animé qui montre le bruit créé par l'accumulation d'outils.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — reconstruction de `ManifestoSection` avec copy courte et cloud animé.
- `src/index.css` — styles `home-noise-*` et `home-logo-cloud-*`, animation douce et reduced motion.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Anciennes rows `Garder / Couper / Remplacer` supprimées de la section.
- Nouveau titre : `Trop d'outils. Pas assez de décisions.`
- Cloud de 16 logos colorés avec labels discrets `À garder`, `À couper`, `À remplacer`.

---

## 2026-05-16 — Sprint 12 : Raffinement du cloud éditorial

### Objectif
Rendre la section plus naturelle et premium : copy moins générique, cloud moins "panel UI", décisions mieux intégrées dans la composition.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — copy affinée, positions du cloud resserrées, classes de profondeur et de motion par logo.
- `src/index.css` — container plus atmosphérique, ombre subtile, labels avec blur, axe discret et animations différenciées.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Subtitle retenu : `Un outil de plus paraît souvent anodin. Jusqu’au moment où ta stack devient illisible.`
- Closing retenu : `ToolTrim transforme le bruit en décisions : garder, couper, remplacer.`
- Ajout du label discret `À challenger` sans densifier la copy principale.

---

## 2026-05-16 — Sprint 13 : Cloud de logos plus structuré

### Objectif
Renforcer uniquement la zone droite de la section de positionnement : plus de densité, plus de profondeur, et une lecture plus claire de la stack comme ensemble.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — ajout de Framer et Webflow, nouvelle composition à 18 logos, classes de profondeur et motion enrichies.
- `src/index.css` — container plus fort, inner frame, axe discret, tailles 46/58/72, profondeur foreground/mid/back et animation `floatLogoD`.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- La composition devient plus dense au centre et moins uniformément dispersée.
- Les labels décisionnels restent intégrés au cloud, sans créer de diagramme.
- La motion reste ambiante et respecte `prefers-reduced-motion`.

---

## 2026-05-16 — Sprint 14 : Section diagnostic des coûts cachés

### Objectif
Transformer la section `Ce que ToolTrim coupe` en bloc de diagnostic plus lisible : labels métier, exemples plus visibles et CTA rattaché à la liste.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — nouveau titre, intro courte, labels `DOUBLON / DORMANT / TROP TÔT / TROP LOURD / TROP CHER`.
- `src/index.css` — rows diagnostiques, grille label/contenu, exemples sans italique, CTA aligné à la colonne texte.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Les puces génériques disparaissent.
- La section explique mieux ce que ToolTrim détecte avant l'audit.
- Les exemples deviennent un élément de preuve, pas une note secondaire.

---

## 2026-05-17 — Sprint 15 : Suppression section visuelle Trois façons

### Objectif
Retirer de la home la section doublon avec chips statistiques et cartes visuelles `Couper / doublons / downgrade`, devenue trop lourde par rapport à la nouvelle direction éditoriale.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — suppression du rendu `StatsSection` et de son import.
- `src/components/home/StatsSection.tsx` — composant supprimé car il n'était plus référencé ailleurs.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- La home passe directement de `BusinessObjectivesSection` à `PersonasSection`.
- Les 3 cartes principales `AUDIT / STACK / COMPARER` sont conservées.
- CSS `home-actions-*` / `hac-*` conservé car partagé avec les cartes principales.

---

## 2026-05-17 — Sprint 16 : Fusion diagnostic et résultat

### Objectif
Fusionner la section `Ce qui pèse` et la section `Résultat concret` pour raconter une seule séquence : diagnostic → décision → résultat.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — intégration des tableaux avant/après dans `WhatWeCutSection`, suppression du rendu et du composant `AvantApresSection`.
- `src/index.css` — styles `hp-result-*`, spacing de section unifié et CTA unique.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Une seule section explique ce que ToolTrim révèle et montre un exemple de résultat.
- Le wording précise que l'économie est un exemple, pas une promesse.
- Le CTA `Auditer ma stack` n'apparaît plus qu'une fois dans ce bloc.

---

## 2026-05-17 — Sprint 17 : Suppression position/process redondants

### Objectif
Alléger la home en supprimant deux blocs devenus redondants avec la nouvelle direction : l'ancien bloc position `Pas un annuaire` et le bloc sombre `Processus`.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — suppression des rendus `HowItWorks` et `DiffTable` et de leurs imports lazy.
- `src/components/home/HowItWorks.tsx` — composant supprimé car non référencé ailleurs.
- `src/components/home/DiffTable.tsx` — composant supprimé car non référencé ailleurs.
- `src/index.css` — suppression des styles exclusifs `home-position-*` / `home-decision-*` du bloc `Pas un annuaire`.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Les sections `NOTRE POSITION` et `Processus` ne sont plus rendues sur la home.
- La home enchaîne directement `PersonasSection` vers `TestimonialsSection`.
- Les styles du ticker `home-decision-ticker-*` sont conservés car ils appartiennent à la barre animée.

---

## 2026-05-17 — Sprint 18 : Diagnostic et résultat dans une seule lecture

### Objectif
Rendre la zone `Ce que ToolTrim révèle` réellement unifiée : le diagnostic, l'exemple chiffré et les tableaux avant/après doivent se lire comme une seule composition, pas comme deux sections successives.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — déplacement du résumé `9 outils, 123 €/mois → 5 outils, 48 €/mois` dans la colonne gauche, intégration du panel `Avant / Après ToolTrim` sous les lignes diagnostiques à droite, suppression du wrapper résultat pleine largeur.
- `src/index.css` — nouvelle grille diagnostic/résultat, résumé chiffré à gauche, panel avant/après compact dans le flux droit, suppression des styles de bloc résultat autonome.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- La section ne présente plus `EXEMPLE DE RÉSULTAT` comme un second bloc.
- Le CTA `Auditer ma stack` reste unique et rattaché à la colonne de décision.
- Les tableaux avant/après restent visibles, mais ne dominent plus la section.

---

## 2026-05-17 — Sprint 19 : Diagnostic home simplifié

### Objectif
Réécrire la section diagnostic/résultat pour la rendre plus calme, plus lisible et moins accusatoire, en retirant les tableaux avant/après trop complexes.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — nouveau wording `Ce que tu paies encore`, lignes diagnostiques raccourcies, suppression des tableaux `Avant / Après ToolTrim`, ajout d'une carte résultat compacte.
- `src/index.css` — fond plus doux, rows simplifiées label/exemple, carte résultat compacte, suppression des styles de panel résultat dans cette section.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Le bloc ne contient plus de tableaux avant/après.
- Les cinq signaux sont plus courts et plus faciles à scanner.
- Le résultat chiffré reste présent, mais comme exemple indicatif dans une carte légère.

---

## 2026-05-17 — Sprint 20 : Méthode orientée contexte

### Objectif
Rendre la section méthode moins générique en montrant que ToolTrim part du contexte réel avant toute recommandation.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — nouveau titre `On part de ton contexte`, ajout du sous-texte, réécriture des trois étapes et exemples.
- `src/index.css` — style du sous-texte méthode et légère remontée de visibilité des numéros `01 / 02 / 03`.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- La méthode met en avant profil, niveau, budget, TJM et usages réels.
- Les étapes évitent le vocabulaire trop générique ou technique.
- La grille existante reste inchangée visuellement.

---

## 2026-05-17 — Sprint 21 : Profils contextualisés

### Objectif
Rendre la section `Chaque profil` plus crédible et moins dashboard, en supprimant les économies fixes et en clarifiant que les recommandations changent selon le contexte.

### Fichiers modifiés
- `src/components/home/PersonasSection.tsx` — nouveau wording `Chaque profil a ses angles morts`, tabs plus courtes, suppression des montants `-€/an`, remplacement par `Budget à recalibrer` / `Abonnements évitables` et colonne `Recommandation ToolTrim`.
- `src/index.css` — nouvelle direction claire et éditoriale pour `home-profile-*`, tabs sobres, panel blanc 3 colonnes, CTA noir.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Plus de promesse d'économie moyenne non sourcée dans cette section.
- La lecture passe de `claim chiffré` à `stack typique → signaux → recommandation`.
- Le bleu dominant disparaît au profit du système noir / gris / blanc de la home.

---

## 2026-05-17 — Sprint 22 : Remplacement témoignages par cas types

### Objectif
Remplacer la section de faux témoignages par une section plus honnête et utile : des cas types repérés par ToolTrim, sans portraits, sans citations inventées et sans promesses d'économies non vérifiées.

### Fichiers modifiés
- `src/components/home/TestimonialsSection.tsx` — suppression du carousel, des portraits, des citations et des montants ; ajout de trois cartes `Designer freelance`, `Fondateur early-stage`, `Solopreneur IA`.
- `src/pages/HomePage.tsx` — commentaire de section mis à jour en `Cas types`.
- `src/index.css` — styles `home-case-*` pour une section claire, sobre, alignée avec la direction éditoriale de la home.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Aucun portrait ni initiales fictives ne sont rendus dans cette section.
- Les claims chiffrés de type `-€/an` disparaissent.
- Le bloc devient une lecture `profil → situation → stack → signal → décision`.

---

## 2026-05-17 — Sprint 23 : Guides home orientés décision

### Objectif
Transformer la section Guides de la home en contenu d'aide à la décision, plutôt qu'en simple flux de blog avec extraits SEO tronqués.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — remplacement des cartes dynamiques issues des posts par trois cartes éditoriales hardcodées pour la home : facturation, compétences IA, stack IA freelance.
- `src/index.css` — styles `home-guide-*` : cartes sans troncature, footer meta/CTA, hover sobre.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Le titre devient `Lire pour mieux décider.`.
- Chaque carte indique la décision que le guide aide à prendre.
- Les extraits tronqués et les titres SEO longs ne sont plus utilisés dans cette section.

---

## 2026-05-17 — Sprint 24 : Stacks par objectif en cartes de recommandation

### Objectif
Transformer la section `Stacks par objectif` pour qu'elle ressemble à des recommandations ToolTrim calibrées par profil, budget et outils, plutôt qu'à des cartes éditoriales avec photos génériques.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — nouveau titre `Des stacks calibrées pour ton usage`, ajout du sous-texte, suppression du rendu des photos, remplacement par un panneau de stack avec budget cible, logos/pastilles d'outils et ligne `À challenger`.
- `src/index.css` — styles `home-stack-*` pour les cartes de recommandation, panneaux de stack, logos et footer meta/CTA.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Les photos stock ne sont plus rendues dans cette section.
- Les économies fixes de type `-58€` disparaissent de la home.
- Chaque carte affiche un budget cible, des outils clés et un angle de décision.

---

## 2026-05-17 — Sprint 25 : Audit global homepage

### Objectif
Nettoyer la home après les itérations successives pour retrouver une narration cohérente : ToolTrim part du profil, du niveau, du budget, du TJM, des usages et de la stack existante, plutôt que d'empiler des listes d'outils.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — nettoyage des anciennes URLs de photos stock dans les données de stacks, mise à jour des métadonnées SEO et alignement de la FAQ sur le conteneur global.
- `src/components/home/FinalCTA.tsx` — remplacement de la promesse chiffrée `847€/an` par un CTA final plus calme et contextualisé.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- Les anciens marqueurs de comparateur générique et de promesse d'économie non sourcée sont retirés de la home.
- La FAQ utilise le même système de grille que les autres sections.
- Le CTA final revient à la promesse centrale : auditer la stack depuis le profil, le budget et les usages réels.
- La meta description de la home intègre désormais le TJM dans les critères de recommandation.

---

## 2026-05-17 — Sprint 26 : Flux visuel homepage

### Objectif
Retirer les séparateurs pleine largeur trop présents sur la homepage pour retrouver un rythme plus fluide, premium et éditorial.

### Fichiers modifiés
- `src/pages/HomePage.tsx` — ajout d'une classe racine `home-page` pour limiter les ajustements à la home.
- `src/index.css` — override scoped supprimant les `border-top` / `border-bottom` des wrappers de sections homepage, sans toucher aux bordures internes.
- `docs/CHANGELOG_AI.md` — ce fichier.
- `docs/DESIGN_SYSTEM.md` — règle de rythme homepage documentée.

### Résultat
- Les coupes horizontales entre sections sont supprimées sur la home.
- Les bordures du ticker, des cartes, des lignes de diagnostic et des panels restent intactes.
- La séparation repose davantage sur l'espacement, les fonds et la grille commune.

---

## 2026-05-17 — Sprint 27 : Carte d'audit hero

### Objectif
Rendre la carte d'audit du hero plus précise et moins dashboard, sans changer le message du hero ni le rôle de la preview.

### Fichiers modifiés
- `src/components/home/HeroSection.tsx` — footer de carte regroupé, wording budget/disclaimer simplifié.
- `src/index.css` — styles `hp-audit-*` affinés : ombre réduite, grille plus nette, labels décisionnels textuels, CTA secondaire en lien discret.
- `docs/CHANGELOG_AI.md` — ce fichier.

### Résultat
- La preview ressemble davantage à une fiche de décision ToolTrim qu'à un widget SaaS.
- Le CTA de la carte ne concurrence plus le CTA principal du hero.
- Les logos, outils, décisions, budget cible et disclaimer restent présents.

---

## 2026-05-17 — Sprint 28 : Alignement copy et conversion homepage

### Objectif
Aligner la homepage sur la promesse conversion : auditer une stack freelance existante, repérer les doublons et abonnements inutiles, puis recommander selon profil, budget, TJM et usage réel.

### Fichiers modifiés
- `src/components/Navbar.tsx` — label `Alternatives` remplacé par `Comparatifs`, CTA desktop `Auditer ma stack`, lien `Soumettre un outil` rendu plus discret.
- `src/components/home/HeroSection.tsx` — nouveau H1, nouveau sous-texte et disclaimer de preview basé sur un profil freelance type.
- `src/pages/HomePage.tsx` — copy des sections action cards, différence, diagnostic, méthode, stacks, guides, FAQ et metadata mise à jour.
- `src/components/home/PersonasSection.tsx` — suppression du profil `DSI PME` et sous-texte resserré autour des profils freelance/solo.
- `src/components/home/TestimonialsSection.tsx` — sous-texte des cas types aligné sur la logique profil.
- `src/components/home/FinalCTA.tsx` — nouveau CTA final plus direct.
- `src/index.css` — hiérarchie visuelle nav/CTA ajustée.

### Résultat
- La page utilise un ton cohérent en `tu`.
- Le CTA principal devient clairement `Auditer ma stack`.
- Les comparatifs sont nommés comme tels dans la navigation.
- La FAQ commence par indépendance, gratuité, fonctionnement, durée et fiabilité.
- Le positionnement public sort du comparateur générique pour revenir à l'audit de stack freelance.

---

## 2026-05-17 — Sprint 29 : Page stacks contextuelle

### Objectif
Transformer `/fr/stacks` en outil de sélection contextualisé plutôt qu'en liste générique : profil, sous-profil, objectif, budget, niveau, complexité, type de stack et recherche.

### Fichiers modifiés
- `src/pages/StacksPage.tsx` — hero réécrit, filtres URL-persistants, sous-profils dépendants du profil, chips de filtres actifs, grille de cards décisionnelles.
- `src/data/stacks.ts` — ajout de helpers dérivés pour `budgetRange`, `level`, `complexity`, `stackType`, `toolCount`, verdict et outils à garder/challenger.
- `src/index.css` — grille 280px / résultats, cards stack en 2 colonnes, filtres et chips actifs.
- `src/components/StackCardEditorial.tsx` — supprimé : l'ancien composant n'était plus utilisé et créait un deuxième système de cards stack.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md` — documentation alignée.

### Résultat
- `/fr/stacks` conserve les données existantes sans casser les fiches détail.
- Les filtres se partagent via query params et se combinent en logique `AND`.
- Les compteurs globaux trompeurs sont retirés.
- Les cards affichent désormais verdict, idéal si, à éviter si, budget cible, niveau, complexité et logos outils.

---

## 2026-05-17 — Sprint 30 : UX facettes stacks

### Objectif
Repenser les filtres de `/fr/stacks` comme une description de situation freelance plutôt qu'un filtrage produit.

### Fichiers modifiés
- `src/pages/StacksPage.tsx` — sidebar réorganisée en `Ton contexte`, `Ton besoin`, `Affiner`; spécialités/objectifs/types en multi-sélection; logique `AND` entre facettes et `OR` dans les facettes multiples; chips actifs supprimables; query params multi-valeurs.
- `src/index.css` — styles des groupes de facettes, options multi-sélection, états désactivés et message de spécialité dépendante.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md` — documentation du nouveau pattern.

### Résultat
- `Profil` reste single-select et réinitialise les spécialités quand il change.
- `Spécialité` n'apparaît qu'après choix d'un profil et permet plusieurs choix.
- `Objectif` et `Type de stack` permettent plusieurs choix en logique `OR`.
- Les filtres impossibles sont désactivés au lieu d'afficher des compteurs globaux trompeurs.
- L'URL peut partager une combinaison comme `?profile=designer&specialty=brand,ui-ux&objective=produce,organize&budget=30-80`.

---

## 2026-05-17 — Sprint 31 : Template détail stack décisionnel

### Objectif
Transformer `/fr/stacks/developpeur-freelance-shipper` en page de décision : pour qui, budget cible, outils essentiels, optionnels, à challenger, limites de calibration.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — hero enrichi avec profil/spécialité, budget, niveau, complexité, verdict, `Idéal si` / `À éviter si`; ajout du bloc `La décision ToolTrim`; contenu éditorial spécifique dev shipper; outils regroupés par rôle métier; section `Quand cette stack devient mal calibrée`.
- `src/index.css` — styles `sd-*` pour résumé décisionnel, rows outil avec fiche produit, calibration trop légère/trop lourde, budget note.
- `docs/CHANGELOG_AI.md`, `docs/ARCHITECTURE.md` — documentation du nouveau template.

### Résultat
- La page ne lit plus comme une simple fiche descriptive : elle expose quoi garder, quoi challenger et quoi éviter dès le haut.
- Les outils affichent logo, rôle, raison, prix/plan indicatif, décision et lien vers la fiche outil.
- Le budget est présenté comme cible de calibration, sans promesse d'économie exacte.
- Les fallbacks s'appuient sur `tools[]`, `decision`, `bestFor`, `avoidIf`, `monthlyBudget`, `stage` et `getStackDerivedFields`.

---

## 2026-05-17 — Sprint 32 : Typographie et rythme détail stack

### Objectif
Rendre `/fr/stacks/developpeur-freelance-shipper` plus contrôlé et scalable sans réécrire le contenu ni modifier la logique produit.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — micro-ajustement des CTA inline et de la métrique risque pour respecter l'échelle typographique.
- `src/index.css` — surcouche `sd-*` pour H1, sous-titre hero, H2, corps, métadonnées, largeur de shell, grille hero, rows outils, labels décisionnels et espacements sectionnels.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du scale détail stack.

### Résultat
- Le H1 plafonne à 104px avec line-height plus serré, les H2 suivent un scale commun et les textes longs reviennent sur une lecture 16px / 1.5.
- Le shell détail stack est limité à 1240px, avec une colonne résumé maîtrisée à 360px.
- Les lignes outils gagnent en scannabilité : nom 18px, raison/rôle 15px, label décisionnel 11px en pastille sobre.
- Les séparateurs pleine largeur du template sont adoucis au profit d'un rythme par espacements.

---

## 2026-05-17 — Sprint 33 : Nettoyage éditorial stack dev

### Objectif
Nettoyer la page `/fr/stacks/developpeur-freelance-shipper` sans toucher au template : ton plus naturel, moins d'anglais, suppression des tirets longs rendus et meilleure lisibilité des labels.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — H1 remplacé par `Dev freelance qui livre`, sous-titre hero simplifié, heading décisionnel réécrit, note ToolTrim renommée `Astuce` / `Réglage utile`, CTA diagnostic et stacks proches réécrits.
- `src/index.css` — puces CSS `sd-*` remplacées par des points sobres pour éviter les tirets longs rendus dans les listes.
- `docs/CHANGELOG_AI.md` — ce suivi.

### Résultat
- La page ne présente plus `shipper` dans le H1.
- Le hero ne répète plus la même idée entre sous-titre et verdict.
- La section décision devient `CE QU'ON GARDE, CE QU'ON ÉVITE` / `Simple par choix, pas par manque.`
- Les tirets longs visibles dans les blocs de cette page sont remplacés par deux-points, phrases naturelles ou puces simples.

---

## 2026-05-17 — Sprint 34 : Navigation d'ancre détail stack

### Objectif
Rendre la navigation interne de `/fr/stacks/developpeur-freelance-shipper` plus claire et plus utile sans changer le contenu ni la structure des sections.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout d'un état actif `activeSection`, scrollspy via `IntersectionObserver`, `aria-current="location"`, label accessible `Navigation de la page` et libellé discret `Sur cette page`.
- `src/index.css` — style segmenté compact, sticky sous le header, fond translucide avec blur, offset d'ancres et smooth scroll respectant `prefers-reduced-motion`.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern d'ancre.

### Résultat
- La barre reste visible au scroll sans ressembler à une seconde navigation globale.
- Le lien actif se met à jour au clic et au scroll.
- Les ancres atterrissent sous le header sticky grâce à `scroll-margin-top`.
- Sur mobile, la navigation reste horizontale avec scroll interne, sans scroll horizontal de page.

---

## 2026-05-17 — Sprint 35 : Hero détail stack, architecture décisionnelle

### Objectif
Renforcer le hero du template StackDetailPage sans réécrire la page : hiérarchie plus claire, fit/avoid moins tableau, carte droite moins administrative.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout d'une phrase contexte, remplacement du bloc `Idéal si / À éviter si` par deux cartes éditoriales, refonte de la carte `En un coup d'œil` en budget + facts grid + `À surveiller` + logos clés.
- `src/index.css` — grille hero `1fr + 380px`, gap plus ample, cartes `stack-fit-*`, budget fort, facts grid, blocs internes espacés sans séparateurs ligne par ligne.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du nouveau pattern hero quick-read.

### Résultat
- Le hero lit d'abord le contexte, puis la décision, puis l'action.
- La carte droite n'est plus une table d'administration : le budget devient l'ancre visuelle et les infos secondaires sont regroupées.
- Les logos clés passent à 6 visibles maximum avec pastilles 32px et `+N`.
- Le même template reste compatible avec les autres stacks, dont architecte d'intérieur.

---

## 2026-05-17 — Sprint 36 : Outils stack en chaîne de workflow

### Objectif
Remplacer la lecture table/cards de la section `02 — OUTILS` par une compréhension en 5 secondes : workflow d'abord, socle ensuite, inventaire complet en secondaire.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout d'un mapping de workflow par stack cible, rendu `La chaîne de travail`, blocs `Le socle à garder`, `À activer selon le projet` et inventaire complet secondaire.
- `src/index.css` — styles des nodes workflow, connecteurs, chips de socle/options et inventaire compact.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern.

### Résultat
- `/fr/stacks/architecte-interieur` lit désormais Brief → Moodboard → Plans → 3D → Rendu → Sourcing → Budget → Validation → Facturation.
- `/fr/stacks/developpeur-freelance-shipper` et `/fr/stacks/designer-freelance-solo` utilisent la même logique de chaîne contextualisée.
- Les outils Socle / Conditionnel / À challenger restent visibles, mais la liste complète n'est plus le premier contact avec la section.

---

## 2026-05-17 — Sprint 37 : Inventaire intégré dans le workflow

### Objectif
Supprimer la redondance entre workflow et inventaire complet dans `02 — OUTILS` : la chaîne devient l'interface principale et contient elle-même tous les détails via disclosure.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — remplacement des blocs séparés socle/options/inventaire par des nodes workflow expansibles avec aperçu, résumé de compte et détails par statut.
- `src/index.css` — grille workflow 3/2/1 colonnes, état ouvert, détails intégrés et rows compactes dans chaque node.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern workflow intégré.

### Résultat
- Plus de section `Inventaire complet` séparée sous le workflow.
- Chaque étape affiche le socle en aperçu et expose Conditionnel / À challenger au clic.
- Le premier node important est ouvert par défaut selon la stack.

---

## 2026-05-17 — Sprint 38 : Module outils stack non redondant

### Objectif
Finaliser `02 — OUTILS` comme un seul module workflow, sans inventaire séparé ni couches redondantes héritées des itérations précédentes.

### Fichiers modifiés
- `src/index.css` — suppression des styles morts `sd-inventory`, `sd-stack-essentials` et `sd-stack-options`.
- `docs/DESIGN_SYSTEM.md` — retrait de l'ancien pattern workflow + inventaire séparé au profit du pattern intégré.
- `docs/CHANGELOG_AI.md` — ce suivi.

### Résultat
- Le code ne garde plus de styles pour une section `Inventaire complet` séparée.
- Le pattern documenté est désormais unique : workflow nodes + détails intégrés.

---

## 2026-05-17 — Sprint 39 : Stack par étape

### Objectif
Adapter le principe `Stack by Layer` à ToolTrim sans copier StackShare : la section `02 — OUTILS` présente la stack comme un workflow de décision, pas comme une liste d'outils.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — framing `La stack par étape`, subtitle orienté workflow et aria-label du module ajusté.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern ToolTrim `stack by workflow`.

### Résultat
- Le module reste unique : nodes workflow + détails intégrés.
- Aucun inventaire séparé, table ou liste complète redondante n'est rendu sous la grille.

---

## 2026-05-17 — Sprint 40 : Reframing Stack by Workflow

### Objectif
Aligner le wording de `02 — OUTILS` sur le modèle mental `Stack by Workflow` : la section explique comment un freelance travaille, pas seulement quels outils sont groupés.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — titre `La stack par workflow`, sous-titre `On ne choisit pas des outils un par un...`, label accessible du module ajusté.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du framing.

### Résultat
- Le module reste unique : nodes workflow + disclosure intégré.
- Aucun inventaire séparé, table ou matrice décisionnelle n'est rendu dans `02 — OUTILS`.

---

## 2026-05-18 — Sprint 41 : Stack detail structurée par workflow

### Objectif
Finaliser les pages détail stack autour de la lecture `profil → workflow → décisions`, avec `02 — OUTILS` comme module unique et non redondant.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — objectifs courts par étape pour architecte intérieur, dev freelance et designer solo ; ajout du signal discret `À surveiller` sur les nodes trop chargés en conditionnel/challenge.
- `src/index.css` — style du marqueur workflow `À surveiller`.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern final.

### Résultat
- La section outils reste une seule grille `Stack by Workflow`, avec détails accessibles dans chaque node.
- Les outils restent tous accessibles via disclosure, sans inventaire complet séparé ni table-first layout.
- Le poids d'une étape est lisible via le résumé de compte et le marqueur `À surveiller` quand il apporte une vraie information.

---

## 2026-05-18 — Sprint 42 : Stack detail orientée workflow-first

### Objectif
Recentrer la page détail dev freelance sur la lecture `profil → workflow → décisions`, pour éviter le framing générique “base recommandée” et clarifier que la stack sert une chaîne de travail.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — copie hero, metadata SEO, overview, budget et sous-titre `02 — OUTILS` spécifiques à `developpeur-freelance-shipper`.
- `src/data/stacks.ts`, `vite.config.ts` — alignement de la description statique/pré-rendue pour éviter l'ancien framing “base recommandée” et “stack divisée par usages”.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation de la règle d'information ownership.

### Résultat
- Le hero explique d'abord le workflow dev : coder, montrer, documenter, encaisser.
- La meta description ne dit plus “stack divisée par usages, risques et alternatives”.
- `02 — OUTILS` reste le seul module d'outils, avec nodes workflow et détails intégrés.

---

## 2026-05-18 — Sprint 43 : Stack Map Sana-inspired

### Objectif
Remplacer les nodes workflow trop interactifs par une carte de stack plus calme : familles de travail à gauche, grille de logos à droite, statuts discrets et disclosure seulement quand une famille dépasse 6 outils.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout des familles `Stack Map` par stack cible et remplacement du rendu `02 — OUTILS` par des blocs de workflow.
- `src/index.css` — styles des blocs `sd-stack-map`, grille logo + label, statut discret et comportement responsive.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern Stack Map.

### Résultat
- `02 — OUTILS` affiche `La carte de la stack.`
- Les outils restent tous accessibles dans les familles de workflow, sans inventaire séparé ni table.
- Les statuts restent `Socle`, `Conditionnel`, `À challenger`, lisibles sans code couleur.

---

## 2026-05-18 — Sprint 44 : Vue d'ensemble simplifiée

### Objectif
Réduire `01 — VUE D'ENSEMBLE` à son rôle principal : qualifier rapidement si la stack correspond à la façon de travailler de l'utilisateur.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — suppression du rendu des chips workflow et de la note ToolTrim dans l'overview ; labels de qualification standardisés.
- `src/index.css` — ajout d'une ligne workflow légère et réduction de l'espacement avant les trois blocs.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du rôle limité de l'overview.

### Résultat
- Plus de bloc `Note ToolTrim` dans `Vue d'ensemble`.
- Plus de chips workflow redondants avant `La carte de la stack`.
- Les trois blocs restent centrés sur `Pour qui`, `Ce que ça évite`, `Quand passer plus lourd`.

---

## 2026-05-18 — Sprint 45 : Budget en module de décision

### Objectif
Transformer `03 — BUDGET` en aide à la décision plutôt qu'en tableau de prix : expliquer quoi payer, ce qui peut rester gratuit, ce qui fait grimper la facture et quand auditer.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — remplacement des rows budget par trois blocs de décision, chips d'outils et bande de seuils.
- `src/index.css` — styles du module budget, seuils compacts et chips logo.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation de la propriété d'information du budget.

### Résultat
- Le budget répond à `Combien payer, et pour quoi ?`.
- La table `Budget minimal / recommandé / à surveiller` n'est plus le contenu principal.
- Le CTA `Auditer ma stack` apparaît après les seuils pour guider l'action.

---

## 2026-05-18 — Sprint 46 : Vue d'ensemble comme qualification

### Objectif
Réécrire `01 — VUE D'ENSEMBLE` pour les pages stack clés afin qu'elle réponde à `Est-ce que cette stack correspond à ma façon de travailler ?`, sans répéter le hero ni la carte des outils.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — titres, intros et blocs de qualification dédiés pour dev freelance, sites IA & automation, designer freelance solo et architecte intérieur.
- `src/index.css` — allègement des blocs overview et suppression du style de ligne workflow devenue inutile.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du rôle qualification de l'overview.

### Résultat
- Les blocs `POUR QUI`, `CE QUE ÇA ÉVITE`, `QUAND PASSER PLUS LOURD` deviennent la structure standard.
- Les listes de capacités et les détails de workflow restent hors de l'overview.
- Le slug demandé `sites-ia-automation` est résolu vers la stack source `createur-sites-ia-automation`.

---

## 2026-05-18 — Sprint 47 : Hero stack decision map

### Objectif
Faire du hero la vraie carte de décision de la fiche stack : cible, promesse, couverture, condition d'évitement, budget, niveau, complexité, vigilance et outils clés visibles immédiatement.

### Fichiers modifiés
- `src/pages/StackDetailPage.tsx` — ajout du helper hero decision map par stack clé, suppression du rendu de `Vue d'ensemble`, navigation d'ancre démarrant à `Outils`, panel `En un coup d'œil` enrichi avec le workflow.
- `src/index.css` — cartes hero en grille de qualification, bloc workflow dans le snapshot et retrait de l'ancre `apercu`.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du nouveau rôle du hero et de la suppression de l'overview redondante.

### Résultat
- Les pages stack se comprennent dès le hero, sans attendre une section overview.
- `Outils` devient la première ancre de page.
- `Vue d'ensemble` n'est plus rendue comme section autonome sur le template stack detail.

---

## 2026-05-18 — Sprint 48 : Comparatifs orientés décision

### Objectif
Reprendre les pages comparatif avec la même logique que les fiches stack : verdict visible tôt, table resserrée, cas d'usage concrets et points de vigilance spécifiques.

### Fichiers modifiés
- `src/pages/ComparePage.tsx` — hero signalétique, panel décision rapide, verdict ToolTrim renforcé, table limitée aux critères utiles, remplacement des blocs redondants par `Cas d'usage` et `Points de vigilance`.
- `src/pages/ComparesIndexPage.tsx` — cartes enrichies avec question centrale et signal `Meilleur pour`.
- `src/index.css` — styles `cp-decision-panel`, `cp-usecase-*`, `cp-watchout-*`, `cix-card-question` et `cix-card-signal`.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du nouveau flux décisionnel.

### Résultat
- Le comparatif répond plus vite à `quel outil choisir ?`.
- La table n'est plus l'inventaire principal, mais un module de vrais écarts.
- Les anciens blocs `Ce que fait chaque outil`, `Avantages et limites`, `Critères de décision` et `Profils` ne sont plus rendus comme couches séparées.

---

## 2026-05-18 — Sprint 49 : Comparatifs alignés système Stack

### Objectif
Aligner les pages comparatif avec la logique des fiches stack : hero en fiche signalétique, navigation sticky bottom, sections numérotées et information non redondante.

### Fichiers modifiés
- `src/pages/ComparePage.tsx` — hero sans panneau droit, fact sheet comparatif, `CompareStickyNav`, sections numérotées et libellés clarifiés.
- `src/index.css` — styles du hero fact sheet et de la sticky nav comparatif en capsule basse.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation de la structure comparatif stack-like.

### Résultat
- Le hero répond immédiatement à `de quoi parle ce comparatif et quel choix dois-je faire ?`.
- La navigation de page reprend l'esprit des fiches stack, cachée sur mobile pour préserver la lecture.
- Les sections suivent le flux : verdict, comparer, cas d'usage, attention, alternatives, FAQ.

---

## 2026-05-18 — Sprint 50 : Profondeur décisionnelle des comparatifs

### Objectif
Enrichir les pages comparatif avec un modèle éditorial ToolTrim capable d'expliquer non seulement `qui gagne`, mais dans quel contexte, à quel coût réel et à partir de quel seuil l'autre outil devient plus pertinent.

### Fichiers modifiés
- `src/pages/ComparePage.tsx` — ajout des champs `finalRecommendation`, `decisiveCriteria`, `tippingPoint`, `costReality` et `tooltrimRisks`, avec fallback pour les comparatifs non éditorialisés.
- `src/pages/ComparesIndexPage.tsx` — ajout du signal de risque principal sur les cartes comparatif.
- `src/index.css` — styles des critères décisifs, seuil de bascule, coût réel et points d'attention enrichis.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du modèle décisionnel enrichi.

### Résultat
- La page compare d'abord les vrais écarts avant de montrer le tableau.
- Le seuil de bascule devient une section dédiée.
- Le coût réel distingue prix affiché, moment où payer et coût caché.
- Les points d'attention décrivent erreur, conséquence et recommandation ToolTrim.

---

## 2026-05-18 — Sprint 51 : Comparatifs en battle utile

### Objectif
Transformer les pages comparatif en battles utiles : deux outils visibles face-à-face, verdict ToolTrim au centre, signaux d'adéquation qualitatifs et scores par usage sans notation opaque.

### Fichiers modifiés
- `src/pages/ComparePage.tsx` — hero battle face-à-face, fact sheet recentrée sur le choix, navigation sticky `Scores`, section `Scores par usage` et suppression du bloc cas d'usage redondant.
- `src/index.css` — styles `cp-battle-*` et `cp-score-*`, fact sheet hero simplifiée en grille compacte.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du pattern battle utile et des scores qualitatifs.

### Résultat
- Le comparatif démarre par `quel outil est juste pour quel usage ?`, pas par une table.
- Les scores restent éditoriaux : `Avantage`, `Suffisant`, `Dépend`.
- Le flux suit : Verdict, Scores, Comparer, Seuil, Coût, Erreurs, Alternatives, FAQ.

---

## 2026-05-18 — Sprint 52 : Premiers comparatifs battle data

### Objectif
Brancher les premiers fichiers de données comparatif enrichies dans le rendu `ComparePage`, sans casser les fallbacks existants.

### Fichiers modifiés
- `src/data/comparison-battles/*.json` — ajout des fiches enrichies `chatgpt-vs-claude`, `notion-vs-airtable`, `figma-vs-canva`, `make-vs-zapier` et `webflow-vs-framer`.
- `src/data/comparisonBattles.ts` — registre typé des fiches battle.
- `src/pages/ComparePage.tsx` — adaptateur JSON vers le modèle éditorial ToolTrim existant.
- `src/data/comparisons.ts` — ajout de `make-vs-zapier` et `webflow-vs-framer` dans les comparatifs accessibles.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du branchement des données battle.

### Résultat
- Les cinq premiers comparatifs utilisent maintenant leurs données de décision : choix rapide, scores par usage, table des écarts, seuil de bascule, coût réel, erreurs fréquentes et FAQ.
- Les autres comparatifs gardent le fallback éditorial généré depuis les données outils.

---

## 2026-05-19 — Sprint 53 : Modèle comparatif scalable inspiré G2

### Objectif
Transformer les pages Comparatif en pages scalables et utiles : plus de fond décisionnel, plus de structure, moins de texte SEO générique. Inspiré de la structure G2 (At a glance, ratings, pricing, features, reviews, tipping point) mais avec l'angle ToolTrim : pas "A gagne contre B" mais "A est le bon choix dans ce contexte, B dans cet autre".

### Principe ToolTrim vs G2
- **G2** = marketplace d'avis et ratings, score objectif, comparaison exhaustive
- **ToolTrim** = aide à la décision contextuelle pour freelances et petites équipes — chaque section répond à une question précise

### Fichiers modifiés
- `src/pages/ComparePage.tsx` — suppression du `cp-battle-stage` dans le hero (redondant avec la fact sheet), ajout de la section `#apercu` (At a glance), réordonnancement des sections (coût avant features, seuil après features), renommage des IDs (`#scores` → `#criteres`, `#comparaison` → `#features`), mise à jour de la sticky nav avec les nouveaux labels.
- `src/index.css` — ajout des styles `.cp-aglance-*` pour la section At a glance, grille 3 colonnes avec séparateurs signalétiques.
- `docs/CHANGELOG_AI.md`, `docs/DESIGN_SYSTEM.md` — documentation du modèle scalable.

### Architecture de sections cible
1. Hero — table signalétique 6 faits (sans battle stage)
2. En un coup d'œil (#apercu) — grille At a glance
3. Verdict ToolTrim (#verdict) — Le choix rapide
4. Critères décisionnels (#criteres) — Les critères qui changent le choix
5. Coût réel (#cout) — Ce que tu paies vraiment
6. Features décisives (#features) — Ce qui change vraiment la décision (table filtrée)
7. Seuil de bascule (#seuil) — Quand passer de A à B
8. Points d'attention (#vigilance) — Erreurs de choix fréquentes
9. Alternatives (#alternatives) — conditionnel
10. FAQ (#faq) — conditionnel

### Sticky nav
Labels : Coup d'œil, Verdict, Critères, Coût, Features, Seuil, Attention, Alternatives, FAQ

### Fallbacks
- At a glance : toujours rendu depuis les données existantes
- Features : conditionnel si `decisionTableRows.length > 0`
- FAQ : conditionnel si `content.faq.length > 0`
- Sections absentes = non rendues, jamais de titre vide

### Résultat
- Le hero répond en 5 secondes sans double contenu
- La section At a glance oriente avant que l'utilisateur lise le verdict
- Coût réel précède les features pour ancrer la réalité budgétaire
- Le seuil de bascule clôt la partie décisionnelle avant les erreurs
- Build : ✅ 0 erreur, 156 warnings pré-existants

---

## 2026-07-15 — Explorer : exploration contextuelle transversale

### Objectif
Ouvrir une découverte associative inspirée de Pinterest depuis toute surface portant un outil précis, sans présenter les résultats comme des recommandations personnalisées.

### Fichiers modifiés
- `src/pages/ExplorerPage.tsx` — page dédiée, source sticky, angles, grille, recentrage, historique et ajout sans perte de contexte.
- `src/lib/toolExploration.ts` — modèle discriminé, classement partagé, attribution à l’outil source exact et génération centralisée des URL.
- `src/pages/CartPage.tsx` — entrées objectif/fiche de stack et redirection transparente des anciennes URL `?idees=`.
- `src/pages/ToolsPage.tsx`, `src/pages/CategoryPage.tsx`, `src/pages/SearchPage.tsx`, `src/components/ToolCardEditorial.tsx` — action Compass attachée aux cartes outil.
- `src/components/tool/StickyDecisionCard.tsx` — entrée depuis les cartes de décision desktop et mobile des fiches catalogue.
- `src/hooks/useStackPins.ts` — ajout avec classement automatique explicite et fallback `À ranger`.
- `src/components/stack/StackToolInspector.tsx` — entrée « Explorer autour de cet outil » depuis une fiche de Ma stack.
- `src/index.css` — bandeau source sticky, quatre angles toujours visibles, cartes compactes et transitions accessibles.
- `src/lib/toolExploration.test.ts`, `scripts/validate-ma-stack-e2e.mjs` — attribution multi-source, états stack, URL, navigation, ajout, migration et responsive.

### Résultat
- La page `/fr/explorer` conserve dans son URL la source, la destination éventuelle et l’angle actif.
- Le bandeau montre en permanence la source, l’origine du parcours et la règle de rangement des ajouts.
- Chaque relation nomme l’outil qui a produit le signal, y compris depuis un objectif multi-outils.
- Un clic principal change seulement la source ; le bouton `+` change seulement Ma stack et confirme l’état sur place.
- Sans destination, le rangement automatique indique l’objectif réellement choisi et conserve les cas faibles dans `À ranger`.
- Depuis un objectif, le bandeau parle désormais de découverte dans un ton simple et humain, et les filtres deviennent des thématiques métier (`Interfaces`, `Image & identité`, `Vidéo & mouvement`, `3D & rendu` pour Design).
- Les angles `Alternatives`, `Extensions` et `Usages proches` apparaissent uniquement lorsqu’un outil précis devient la source ; les cartes d’un objectif emploient le libellé plus naturel `À découvrir avec …`.
- Lorsqu’un outil devient la source, Explorer l’ouvre désormais dans un hero zoomé inspiré de Pinterest : grand aperçu canonique, identité, description, catégorie et accès à la fiche complète avant la grille associée.
- Les filtres utilisent directement la capsule flottante déjà présente sur les fiches outils : elle reste visible dès l’ouverture puis pendant le scroll, sans répéter la navigation dans le hero ni perdre la position de lecture.
- Le hero d’un objectif adopte une structure plus proche de Pinterest : flèche seule, titre central `Plus d’outils`, objectif en contexte discret et destination d’ajout compacte à droite.
- La source outil devient une carte verticale centrée d’environ une demi-largeur sur desktop : image OG complète au bon ratio, puis identité et contenu sous l’image ; elle reprend toute la largeur sur tablette et mobile.
- La page d’une source outil adopte finalement la composition Pinterest complète : carte source collée à gauche sur deux colonnes, résultats associés immédiatement à droite, puis remplissage dense des emplacements libres sous la carte.
- Le remplissage masonry n’utilise plus un nombre fixe de rangées : un `ResizeObserver` mesure la hauteur réelle de la source et des résultats, calcule leur span sur une trame de 8 px et supprime les trous lorsque le contenu ou le zoom change.
- `Voir plus` occupe les deux colonnes restantes afin de fermer la dernière cellule vide possible en fin de composition.
- Explorer affiche désormais 20 outils dès l’ouverture, puis charge 12 idées supplémentaires à chaque clic sur `Voir plus`, pour créer un véritable espace de découverte sans charger tout le catalogue d’un coup sur mobile.
- `Voir plus` devient un véritable CTA compact : pilule sombre, icône `+` et nombre exact d’outils chargés au prochain clic, sans imiter une carte de résultat vide.
- Le bandeau de la source outil n’est plus un simple indicateur beige : il devient un bouton d’ajout réel vers l’objectif courant ou Ma stack, fusionne les affectations existantes et confirme immédiatement l’état `Déjà dans …`.
- La navigation distingue désormais explicitement un changement de source d’un filtre : toute nouvelle source Explorer revient en haut après rendu, tandis que les angles, `Voir plus` et les ajouts conservent la position de lecture.
- Le retour devient contextuel sur plusieurs niveaux : navigateur, flèche du hero et bouton du sticky remontent tous d’un seul outil, avec un libellé qui nomme la source précédente ; la position de lecture et le nombre de résultats déjà chargés sont restaurés, tandis qu’une navigation vers un nouvel outil commence toujours en haut.
- Le hero d’un objectif formule désormais directement l’action humaine — `Ajouter des outils pour créer des visuels` — et supprime la pilule de destination non interactive qui ressemblait à tort à un bouton.
- La découverte charge désormais automatiquement les outils par lots de 12 à l’approche du bas de la grille ; quatre cartes skeleton annoncent le chargement sans déplacer le contexte, avec une version statique sous `prefers-reduced-motion`.
- Les cartes de découverte sont recentrées sur la navigation télescopique : identité, catégorie et description expliquent l’outil, tandis que toute la surface éditoriale approfondit l’exploration. Le bloc `Pourquoi ici` et le CTA `Voir la fiche` disparaissent ; seul `Ajouter` reste séparé comme action utilitaire. Le skeleton reprend cette même hiérarchie simplifiée.
- Le filtre flottant sombre est remplacé par une barre de tags inspirée de YouTube : intégrée au flux, sticky sous le header, active en contraste fort et scrollable horizontalement sur mobile. Elle ne mélange plus le tri avec l’action de retour et ne recouvre plus les cartes.
- Le séparateur inférieur de la barre de tags est retiré et un espacement dédié la détache de la grille : les cartes ne viennent plus heurter visuellement la zone sticky lors de son activation.
- La barre détecte maintenant son débordement réel : contrôles précédent/suivant affichés uniquement lorsque nécessaires, swipe horizontal conservé et tag actif automatiquement recentré après un changement de filtre. Les contrôles disparaissent aux extrémités et respectent `prefers-reduced-motion`.
- Le tag relationnel `Usages proches` devient `Outils complémentaires` afin de distinguer immédiatement les outils utilisés autour de la source des `Alternatives`, qui peuvent la remplacer. La valeur d’URL `angle=adjacent` reste inchangée.
## 2026-07-16 — Fiches outils : nettoyage structurel du template

### Objectif
Rendre les fiches outils plus rapides à parcourir, réduire la hauteur du premier écran et remettre la carte de décision dans le système de design commun.

### Fichiers modifiés
- `src/pages/ToolDetailPage.tsx` — hero factuel sans répétition du verdict et variante compacte image/contenu.
- `src/components/tool/StickyDecisionCard.tsx` — suppression des styles JSX inline au profit de classes `td-*` maintenables.
- `src/index.css` — hero split-view desktop, rythme vertical resserré, grille de décision à deux colonnes et système complet de styles pour la sidebar.

### Résultat
- La couverture ne monopolise plus le premier écran sur desktop.
- Le prix reste dans le hero ; le verdict demeure dans les surfaces décisionnelles dédiées.
- Le parcours suit six chapitres explicites : Analyse, Prix, Alternatives, Détails, Avis et FAQ.
- L'ancienne reprise silencieuse de l'analyse devient un chapitre `Détails` adressable depuis la navigation flottante.
- Le descriptif long n'est plus répété dans l'ouverture ; le résumé structuré est relégué à la fin du chapitre Détails.
- La section Avis explique le verdict sans répéter le score numérique déjà présent dans la carte de décision.
- Les derniers styles JSX propres au template (verdict, analyse longue et guides liés) sont migrés vers les classes `td-*`.
- Les introductions SEO redondantes de Prix, Alternatives, Détails et FAQ sont retirées du rendu visible ; les composants métier portent directement l'information.
- Le placeholder d'avis utilisateurs, le footer de fraîcheur dupliqué et les tags/faits répétés de la sidebar sont supprimés.
- Les traits systématiques entre chapitres et autour du verdict détaillé sont remplacés par l'espacement et la hiérarchie typographique.
- La vue d'ensemble quitte les styles de l'inspecteur Ma stack et adopte une grille éditoriale 2×2 compacte, avec listes et tags proportionnés.
- Le pricing devient une seule surface comparative : plans côte à côte, avertissement sans encadré supplémentaire et provenance tarifaire discrète.
- Le bloc IA passe en deux colonnes et la fiche technique est conservée uniquement pour les données structurées, sans faux chapitre visible ni grand vide avant Avis.
- Un résumé d'orientation apparaît désormais immédiatement sous le hero : profils adaptés, signal solo/équipe et six fonctions principales.
- Les anciennes sections longues `Pour qui` et `Ce que couvre` sont supprimées du chapitre Détails afin que cette information importante soit unique et visible dès l'ouverture.
- L'ancienne vue `En un coup d'œil` devient `Les points qui comptent` et se concentre sur les usages, forces et limites plutôt que de répéter les fonctions.
- L'analyse longue quitte le chapitre Détails et devient une véritable introduction éditoriale juste après la fiche d'ouverture.
- Cette introduction adopte une composition titre/contenu en deux colonnes sur desktop, puis une lecture verticale sur mobile ; la première idée porte le cadrage, les paragraphes suivants apportent contexte et limites.
- `Les points qui comptent` suit désormais une séquence explicite : usages concrets pleine largeur, puis bénéfices et limites face à face.
- Les usages deviennent quatre unités courtes sur deux colonnes ; `Pourquoi le choisir` et `Limites à connaître` utilisent deux surfaces équilibrées sans laisser de bloc orphelin ni de grand vide.
- Les usages concrets distinguent désormais le livrable du bénéfice attendu : un intitulé court et scannable, suivi d'une précision opérationnelle plus discrète.
- Les cas Framer sont reformulés en français et en anglais autour de quatre productions identifiables (portfolio, landing page, site marketing et microsite), tout en conservant la compatibilité avec les anciennes chaînes libres du catalogue.
- `Usages concrets` et `Forces et limites` deviennent deux sections éditoriales autonomes : la première décrit ce que l'on peut produire, la seconde aide à évaluer le choix de l'outil.
- Le choix par profil quitte le chapitre Alternatives et rejoint directement la séquence de décision `Quand ça a du sens`, avant les seuils de rentabilité.
- L'ancien tableau profil/recommandation devient une rangée compacte de recommandations par profil, sans styles inline, puis s'empile proprement sur mobile.
- Toute la séquence de décision devient une surface visuelle continue : signaux d'adéquation illustrés, profils identifiables par icône et seuil de rentabilité clairement titré.
- Les séparateurs internes du seuil de rentabilité sont supprimés ; des repères circulaires `+` et `−` suffisent à distinguer les critères sans quadriller les cartes.
- Le faux intertitre flottant `Détails / Bien choisir…` disparaît : les sous-blocs portent désormais eux-mêmes leur contexte.
- L'analyse IA devient une surface éditoriale autonome avec titre, position de l'IA, deux axes de lecture et outils associés réunis dans un même ensemble.
- Le comparatif forces/limites devient explicitement `Avantages et inconvénients` : titre de section éditorial, phrase de cadrage et deux en-têtes de cartes typographiquement distincts avec repères `+` et `−`.
- Le rythme vertical de la fiche repose désormais sur deux valeurs uniques : un écart entre chapitres et un écart entre sous-sections.
- Les doubles espacements issus de `padding` symétriques, puis de couples `margin + padding`, sont supprimés ; la colonne principale devient un élément `<main>` explicite.
- Le tableau horizontal des alternatives devient une grille de cartes : outil actuel en référence, quatre alternatives, données comparables regroupées et navigation directe vers chaque fiche.
- La comparaison n'utilise plus de styles inline ni de classes Tailwind de mise en page ; elle s'adapte en une colonne sur mobile sans défilement horizontal.
- La fiche applique une règle de profondeur unique : aucune grande surface ne contient désormais une seconde grille de cards lorsque l'espace et la typographie suffisent.
- Les usages concrets redeviennent une liste ouverte, la séquence de décision perd son grand fond englobant et les deux axes IA sont intégrés directement dans leur surface parent.
- La capsule de navigation flottante est retirée des fiches outils : elle recouvrait le contenu et ses ancres ne reflétaient plus la structure éditoriale actuelle.
- Les routes profondes Prix, Alternatives, Avis et FAQ conservent leur défilement automatique, y compris lors d'une navigation SPA déjà montée.
- Les cartes de comparaison utilisent désormais les images OG des outils comme couvertures éditoriales.
- L'outil actuel ouvre la comparaison dans une carte horizontale image/contenu ; les alternatives adoptent une couverture 1,9:1 et une légère animation d'image au survol.
- Les cartes `À garder / À challenger` et `Rentable / Trop cher` sont fusionnées en deux colonnes décisionnelles : adéquation fonctionnelle en premier, seuil économique dans la continuité.
- L'introduction éditoriale regroupe désormais son eyebrow et son titre dans un même `<header>` aligné en haut ; le texte long ne peut plus repousser artificiellement le titre au milieu de la section.
- Lorsqu'une introduction éditoriale existe, les usages concrets rejoignent directement sa colonne de texte ; ils ne repartent plus sur une nouvelle section pleine largeur.
- Les fiches sans introduction longue conservent automatiquement le bloc d'usages autonome afin de ne perdre aucune information.
- Le bloc `Le bon choix selon votre profil` est supprimé : ses recommandations répétaient les critères `À garder / À challenger` et les alternatives déjà détaillées plus bas.
- La comparaison des alternatives devient un rail compact de cinq cartes homogènes ; l'outil actuel ne monopolise plus une rangée complète.
- Le rail affiche quatre à cinq outils selon la largeur disponible et active un défilement horizontal avec snap lorsque nécessaire.
- Le bouton secondaire `Comparer les alternatives` est retiré de la carte de décision : il doublonnait la navigation éditoriale sans apporter de destination fiable.
- La restauration globale du scroll distingue désormais un rafraîchissement complet d'un vrai Retour/Avance navigateur : le reload repart en haut, tandis que l'historique SPA conserve sa position.
- `history.scrollRestoration` passe en mode manuel pour empêcher la restauration native de concurrencer celle de l'application. Test automatisé local : `5860 px` avant reload, `0 px` après.
- La carte sticky et sa version mobile partagent exactement les mêmes styles.
- Vérification mobile complète sur la fiche Framer : OK.
- Build production : PASS.
## 2026-07-16 — Carrousel d’alternatives allégé

- Les cartes d’alternatives sont recentrées sur le positionnement, le score, le prix et la présence d’un plan gratuit.
- Suppression des blocs « remplaçable » et « verdict », trop répétitifs dans ce contexte de comparaison rapide.
- Ajout d’un vrai carrousel accessible : précédent/suivant, pagination, scroll snap et navigation clavier.
- Retrait du libellé de commande et du compteur ambigu : les flèches restent seules, alignées à droite.
- La section tarifaire se termine désormais après les plans : retrait de l’avertissement, des métadonnées de vérification et du lien externe redondants.
- Retrait sous le carrousel de la note méthodologique et du simple compteur d’alternatives gratuites, sans valeur décisionnelle.

## 2026-07-16 — Passe SEO/GEO des fiches outil

- Centralisation du prix mensuel sur `pricing_v5.compare_price_monthly_eur`, avec `defaultMonthlyPrice` uniquement en fallback, pour aligner UI, FAQ, rentabilité, métadonnées, noscript et JSON-LD.
- Correction de la fiche Framer : prix d’entrée 5 €, ajout du plan Mini dans les textes tarifaires FR/EN.
- Spécialisation des sous-pages `/prix`, `/alternatives`, `/avis` et `/faq` : H1 et contenu propres à chaque intention, sans répéter toute la fiche canonique.
- Ajout d’un maillage interne non sticky entre la vue d’ensemble et les quatre sous-pages, avec état actif et breadcrumbs cohérents.
- Suppression du double titre FAQ et arrêt du scroll automatique des anciennes deep-links.
- Ajout d’une preuve tarifaire compacte (source officielle + date de vérification) et de `WebPage.dateModified` dans le pré-rendu.
- Suppression du faux `AggregateRating` : le score ToolTrim est désormais exposé uniquement comme un `Review` éditorial attribué.
- Alignement des titres client et pré-rendus, des offres freemium et des données structurées sur les mêmes faits.
- Normalisation des slashes finaux afin que `/prix` et `/prix/` conservent la même intention, le même H1 et les mêmes métadonnées après hydratation.

## 2026-07-16 — Alignement de l’ouverture des fiches outil

- Le fil d’Ariane quitte la seule colonne de contenu et prend place au-dessus de la grille principale.
- La carte hero et la carte de verdict partagent désormais la même ligne de départ sur desktop.
- Les espacements avant et après le fil d’Ariane sont harmonisés sur desktop et mobile.
- La navigation des sous-pages gagne en taille, en espacement et en contraste ; l’onglet actif est matérialisé par un trait dédié plutôt que par un simple soulignement de texte.
- Sur mobile, les onglets restent sur une ligne et défilent horizontalement sans comprimer leurs libellés.

## 2026-07-16 — Fondation du nouveau système de cards outils

- Les cards catalogue adoptent une anatomie média inspirée des interfaces de contenu : miniature pour reconnaître, logo pour identifier, texte court pour décider et actions séparées.
- Le prix et le statut `ToolTrim Pick` deviennent des informations superposables à la miniature, sans masquer le visuel.
- Le nom et l’image ouvrent la fiche ; les actions Explorer et Ajouter à la stack ne sont plus imbriquées dans le lien principal.
- La description est visible sur deux lignes et ne dépend plus d’un hover inaccessible sur mobile.
- Les cards compactes du constructeur de stack restent une variante autonome afin de préserver leurs interactions de sélection et de déplacement.
- La hiérarchie typographique reprend une logique de carte média : nom dense sur deux lignes maximum, catégorie secondaire puis description courte alignée avec le texte plutôt qu’avec le logo.

## 2026-07-22 — Piles de logos produits unifiées

- Création du composant partagé `ToolLogoPile` pour remplacer les rangées de logos encadrés indépendamment.
- Les logos deviennent des avatars circulaires chevauchés avec contour de séparation, survol léger et compteur `+n` final.
- Migration des cards de stacks, des cards de guides et des rails stacks/guides de la homepage.
- Les piles interactives de l’éditeur de stack restent distinctes car elles proposent un popover et des actions supplémentaires.

## 2026-07-22 — Cohérence des petites surfaces publiques

- Les cartes compactes, résultats de recherche, guides liés, stacks liées et variantes de stacks partagent désormais le rayon informatif, une bordure douce et un survol local sans ombre ni déplacement vertical.
- Les cartes de stacks abandonnent leur animation SaaS en élévation au profit d'une interaction éditoriale plus calme.
- Les profils de stacks sont regroupés dans un panneau neutre sans double coque extérieure.
- L'index des catégories quitte ses anciennes cartes bleutées Tailwind et adopte une variante dédiée alignée sur les cartes de recherche : icône 36px, hiérarchie typographique compacte et métadonnées neutres.

## 2026-07-20 — Dark launch du catalogue canonique Supabase

- Déploiement additif rév. 4.12 commité sur Supabase après preflight en lecture seule et restauration-test d'un backup PostgreSQL 17.
- Catalogue porté à 1 126 outils, dont 593 imports legacy complets ; projection publique bilingue à 2 252 lignes.
- Schémas internes protégés de `anon` et `authenticated`, projection publique accessible via un propriétaire `NOLOGIN` sans `BYPASSRLS` et une vue `security_barrier`.
- Wix reste en recherche : 4 observations contextualisées, une attestation humaine active et aucun prix approuvé ; le resolver publie `needs_review` avec montant nul.
- Aucun consommateur Fiche/Ma Stack/Explorer/build n'est basculé pendant le dark launch ; aucune projection diagnostic n'est créée.
- Les 61 outils dont la catégorie legacy n'existe pas encore dans `public.categories` conservent la valeur brute dans `legacy_payload` et attendent un mapping séparé.
- Validation : 164/164 tests RESEARCH, parité `legacy_is_free` 589/537, accès effectifs sous `anon`/`authenticated` et bundle SQL verrouillé par hashes.
- Exposition du seul schéma `catalog_api` dans la Data API, avec `catalog_private` toujours absent ; ajout d'un gate REST en lecture seule contrôlant cardinalités, contrat Wix legacy et isolation privée.
- Shadow read complet entre `public.tools` et la projection : correction de 182 fallbacks de verdict anglais portant un littéral JSON `null`, puis zéro divergence sur 40 champs et 2 252 lignes.
- Pagination du fetch Supabase du build SEO : les 1 126 outils sont désormais lus malgré le plafond de 1 000 lignes par requête.
- Activation couplée Fiche + SSR/SEO sur `catalog_api`, avec fallback automatique et rollback unique via `VITE_CATALOG_PROJECTION_FICHE=false` ; Ma Stack, Explorer et Comparateur restent inchangés.
- Validation de 97 deltas d'alternatives intentionnels : cibles canoniques et publiées uniquement, sans slug orphelin.
- Canari pré-commit reproductible : 10 fiches représentatives contrôlées en FR/EN et navigation SPA Figma → Canva, soit 21/21 contrôles verts sans erreur d'hydratation ni ressource locale en échec.
- Wix devient le premier pilote réellement canonique : quatre observations tarifaires officielles approuvées (16,80 €, 30 €, 40,80 €, 178,80 €), plan gratuit, engagement annuel payé d'avance, TVA et unité par site restitués sur la fiche et sa sous-page Prix.
- La transaction de bascule Wix est rollback-only par défaut, idempotente et verrouillée ; elle publie les contenus FR/EN seulement après une parité champ par champ, sans basculer les 1 125 autres outils.
- Canari final étendu à 22/22 avec contrôle SSR et rendu de `/fr/tool/wix/prix`.
- Les cartes tarifaires canoniques peuvent désormais restituer une correspondance synthétique par plan (public cible et trois différences clés), séparée des observations de prix et reliée à une source officielle. Wix inaugure ce format sur ses cinq offres.

## 2026-07-23 — Sidebar du shell et préférences d’affichage

- Le shell desktop sépare désormais la navigation et l'espace de travail en deux boîtes autonomes, reliées par une gouttière neutre plutôt que par une bordure verticale.
- Le logo ToolTrim est intégré à la sidebar : pictogramme en mode compact, signature complète en mode déployé.
- Le header de recherche est intégré à la boîte de contenu afin que toute la partie droite forme une seule surface cohérente.
- La sidebar desktop possède désormais une version compacte iconographique et une version déployée avec libellés, mémorisées localement.
- Les états actifs utilisent une surface neutre et une hiérarchie typographique plus fine, sans pavé noir décoratif.
- Une zone de préférences dédiée est placée en bas : changement de langue, thème clair/sombre et réduction de la navigation.
- Le changement de langue conserve la page, les paramètres et l’ancre en cours.
- Le thème suit d’abord la préférence enregistrée, puis celle du système, et applique un `color-scheme` cohérent au document.
- Les variantes ont été vérifiées visuellement sur l’index des guides, en clair et en sombre, ainsi que par tests E2E de persistance.

## 2026-07-27 — Rythme vertical de la homepage

- Les sections du catalogue de la homepage partagent désormais une classe structurelle et un espacement vertical unique.
- Suppression des marges inline répétées qui ajoutaient un vide artificiel lorsque la section « Outils en vedette » n'était pas rendue.
- Le premier bloc commence plus près du hero ; les blocs suivants conservent une séparation régulière après leur pagination.
- Le padding final du catalogue n'est plus doublé par celui de la dernière section.

## 2026-07-27 — Finition visuelle de la sidebar

- Les deux surfaces du shell adoptent un rayon extérieur plus contenu de 20 px et une gouttière légèrement plus fine.
- Le fond du shell gagne en contraste tandis que la sidebar conserve une teinte presque blanche distincte de l'espace de travail.
- Une bordure optique très légère précise les contours sans transformer les surfaces en cards.
- Les icônes et libellés inactifs utilisent une tonalité secondaire ; l'état actif reste neutre, sans aplat noir ni accent bleu.
- Le pictogramme compact ToolTrim est neutralisé afin de ne pas concurrencer les visuels éditoriaux.

## 2026-07-27 — Toolbar catalogue flottante

- L’aplat noir pleine largeur des filtres sticky est remplacé par une surface translucide contenue dans la colonne.
- Le fond de secours reste suffisamment opaque pour préserver le contraste avant même l’application du flou d’arrière-plan.
- Une bordure optique et une ombre douce détachent les filtres des résultats sans recréer une deuxième barre de navigation.
- Les rayons, marges et décalages sont adaptés au mobile afin de conserver le même comportement flottant.
- La page Stacks adopte le même état sticky que les catalogues Outils, Guides et Comparatifs.
- La toolbar sticky remplace entièrement le header global pendant le scroll et conserve sa recherche contextuelle : une seule barre fonctionnelle reste visible.
- L'état sticky forme un bandeau pleine largeur, collé en haut du workspace, sans rayon ni coque de card supplémentaire ; le verre reste limité au fond du bandeau.
- Les popovers de filtre Outils, Stacks et Comparatifs partagent désormais une largeur de 280 px, le même rythme de 42 px, les mêmes rayons, ombres et états de focus neutres.
- Les différences de sélection restent explicites : cases à cocher pour les catégories multiples, coche terminale pour les choix uniques.
- Les cinq catalogues Outils, Catégorie, Guides, Comparatifs et Stacks utilisent désormais le même hook d’observation et les mêmes classes structurelles `tt-sticky-toolbar`.
- Suppression des états sticky visuels propres aux pages : le fond glass, l’ancrage, la pleine largeur et le remplacement du header proviennent d’une seule règle partagée.

## 2026-07-27 — Réparation du garde-fou design tokens

- Remplacement des rayons CSS littéraux ajoutés depuis la dernière baseline par les tokens `--radius-*` correspondants.
- Remplacement des nouvelles couleurs grises en dur par `--color-muted`.
- Réalignement de la baseline sur la dette réellement présente dans le commit distant : 64 couleurs CSS en dur, aucun rayon CSS littéral et 214 styles inline TSX.
- Validation complète de la CI locale : garde-fous design et diagnostic, TypeScript, tests Ma Stack, build avec prerender et hygiène du diff.

## 2026-07-27 — Nettoyage du template des fiches Stack

- Le parcours éditorial des fiches Stack suit désormais un fil plus court : promesse, outils, budget, limites, alternatives proches et FAQ.
- Le hero conserve uniquement quatre repères utiles — profil, budget, nombre d'outils et workflow — afin d'éviter l'effet tableau de bord.
- La section Budget est ramenée à trois seuils lisibles et une règle de décision, sans principes ni avertissements répétés.
- Les anciens blocs Risques et Calibrage sont fusionnés en trois points de vigilance directement actionnables.
- Suppression du panneau latéral d'outil devenu inaccessible et de ses composants associés.
- Les espacements, surfaces, cartes, FAQ et fiches proches sont alignés sur le rythme éditorial actuel des pages produit et comparatifs.
- Le template utilise désormais la même grille article + sidebar que les fiches produit ; la carte de décision reste sticky et remplace la navigation flottante de bas de page.
- Une passe anti-redondance attribue désormais un rôle clair à chaque zone : promesse dans le hero, décision dans la sidebar, composition dans les outils, coût dans le budget et risques spécifiques dans les limites.

## 2026-07-28 — Présence visuelle des cartes Comparatifs

- Les cartes de l’index Comparatifs séparent désormais clairement l’identité du duel et les deux critères de décision.
- Le header utilise une surface secondaire, un badge de catégorie contrasté et des logos mieux cadrés.
- Les cartes ne sont plus étirées artificiellement par leur ligne de grille ; leur hauteur suit le contenu réel.
- Une ombre légère et un déplacement discret renforcent l’état interactif sans introduire de couleur d’accent.
- Le badge de catégorie flottant en bas est supprimé au profit d’une information intégrée à la hiérarchie du titre.
- La seconde passe retire les libellés « Choisir » et les noms d’outils répétés dans chaque colonne : le header porte l’identité du duel, les cellules ne conservent que le critère discriminant.
- La grille desktop affiche quatre cartes par ligne ; les critères sont empilés dans chaque carte pour préserver la lisibilité, avec deux colonnes sur tablette et une sur mobile.
- Les critères descriptifs sont finalement retirés de l’index : les cartes servent uniquement à identifier et ouvrir un duel, tandis que l’analyse reste dans la page Comparatif.
- Le registre des comparatifs accepte désormais une accroche éditoriale FR/EN optionnelle ; Trello vs Linear inaugure ce format avec une synthèse courte sur leurs logiques respectives.
- Toutes les cards affichent désormais cette synthèse : une accroche rédigée lorsqu’elle existe, sinon une composition courte issue du positionnement éditorial FR/EN de chaque outil.

# 2026-07-28 — Architecture typographique de la page d'accueil

- Alignement du hero, des titres de sections et des titres de cartes sur l’échelle éditoriale utilisée par les Guides.
- Unification des graisses : hero `480`, sections et cartes `500`, corps `400`.
- Remplacement des espacements locaux par les tokens globaux entre sections et entre en-têtes et contenus.
- Suppression du style inline du conteneur du hero au profit du système CSS `hv2-*`.
- Formalisation d’une grille spatiale inspirée d’OpenAI : gouttières `32px`, écart en-tête/contenu `32px`, grille `24px` et respiration inter-section `120px`, avec réductions dédiées tablette et mobile.
- Recalage typographique sur les valeurs calculées de la référence : titres de section fluides `20–22px`, titres de cartes `17–18px`, métadonnées `14px`, graisse `500` et interlignages respectifs `1.252`, `1.31` et `1.4`.
- Refonte des articles de l’accueil sur le modèle éditorial de la référence : grande miniature `16:10`, titre et métadonnées sous l’image, sans bordure, fond, pile de logos ni extrait concurrent.
# 2026-07-28 — Ligne éditoriale par univers sur l’accueil

- Remplacement des anciens panneaux de catégories compacts par une seule rangée de trois modules éditoriaux.
- Chaque module associe une miniature produit, un outil mis en avant, trois outils secondaires et un accès à la catégorie.
- La nouvelle composition casse la répétition des carrousels tout en conservant la grille, les tokens typographiques et les comportements responsive de ToolTrim.
- Transformation des stacks recommandées en collections visuelles : cinq couvertures sur desktop, titre et nombre d’outils ouverts sous l’image, rail horizontal tactile sur tablette et mobile.

# 2026-07-28 — Recherche de l’index Guides

- L’icône de recherche est désormais un vrai bouton : elle ouvre le champ, lui donne immédiatement le focus et permet de saisir une requête.
- La croix efface la recherche sans perdre le focus ; la touche Échap efface puis referme le champ.

# 2026-07-28 — Navigation arborescente du catalogue Outils

- La barre des univers devient une navigation à deux niveaux : sélectionner un univers remplace la racine par ses usages les plus représentés.
- Le second niveau accepte plusieurs usages simultanément et conserve un bouton de retour explicite vers tous les univers.
- Les sous-tags sont dérivés des besoins fonctionnels réels des outils de l’univers, puis ordonnés par représentativité.
- Les variations de graisse sont réservées à l’état actif ; une réserve typographique invisible empêche désormais les libellés voisins de se déplacer.
- Les listes trop longues deviennent des rails horizontaux : fondus latéraux, flèches contextuelles et défilement fluide n’apparaissent que lorsqu’un contenu reste hors champ.

# 2026-08-16 — Guide d’audit de stack SaaS

- Publication d’un guide opérationnel pour auditer une stack en 45 minutes sans déclencher de migration improvisée.
- La méthode distingue inventaire, rôles, sources de vérité, usage réel, dépendances et coût de sortie avant toute décision.
- Ajout d’une matrice claire « garder / challenger / remplacer / supprimer », d’un exemple pédagogique explicitement non tarifaire et de garde-fous sur les données, paiements et accès partagés.
- Ajout des métadonnées SEO, des FAQ structurées, des liens vers Ma Stack et Comparatifs, ainsi que de trois visuels éditoriaux existants avec textes alternatifs.
- Synchronisation des sources `src` et `public`, régénération de l’index d’accueil, prerender Article + FAQ et validation complète du build de production.

# 2026-08-17 — Nettoyage des comparatifs au prerender

- Alignement des références Adobe Firefly et ConvertKit sur leurs slugs canoniques actuels (`firefly` et `kit`).
- Retrait de Canva vs Photoshop Elements du registre publié, Photoshop Elements n’ayant plus de fiche catalogue exploitable.
- Suppression des quatre avertissements de comparatifs introuvables pendant le build, sans modifier le fallback temporaire de la projection Supabase.

# 2026-08-17 — Fallback hybride des fiches catalogue

- Le prerender conserve désormais chaque fiche bilingue disponible dans la projection publique Supabase au lieu d'abandonner toute la projection lorsque sa couverture est partielle.
- Les outils encore absents de la projection utilisent individuellement la source JSON historique, sans interrompre ni dégrader les fiches déjà canoniques.
- Une vraie erreur réseau, HTTP ou une perte d'outil dans les deux sources reste bloquante et déclenche le fallback global de sécurité.
- Le journal de build résume explicitement le nombre de fiches projetées et de fallbacks JSON, sans stack trace trompeuse pour une migration progressive attendue.

# 2026-08-17 — Réparation du garde-fou des design tokens

- Remplacement des couleurs locales des illustrations Stories, familles de stacks et tutoriels vidéo par des tokens sémantiques nommés.
- Alignement des quinze rayons littéraux ajoutés récemment sur l’échelle canonique `--radius-*`.
- La dette CSS mesurée redescend de 64 à 52 couleurs en dur et reste à zéro rayon littéral, sans relever la tolérance du CI.
## 2026-08-18 - Recherche globale exploratoire

- Transformation de la palette de recherche en hub d'exploration plein écran.
- Ajout des vues Tendances, Catégories, Plateformes, Fonctionne avec, Collections et Articles.
- Conservation de la recherche transversale outils, catégories et guides avec navigation clavier.
- Ajout d'une adaptation mobile avec navigation horizontale et grilles responsives.
- Recalibrage du panneau desktop à 1040 x 680 px maximum, avec recherche, navigation, cartes, logos et espacements plus fins.
- Allègement des bordures et des effets afin de rapprocher la densité visuelle d'un outil de navigation compact.
- Validation par le build production complet.
- **Recherche globale compacte** : le panneau desktop est désormais plafonné à environ un quart de la surface de la fenêtre, avec une colonne de navigation et des grilles recalibrées pour ce format.
- **Recherche globale sans défilement** : le panneau desktop retrouve une surface intermédiaire de `920 × 660 px` afin d'afficher les grilles d'exploration sans scroll interne.
# 2026-08-18 - Recherche globale, finition typographique

- Réduction de l'échelle typographique de la fenêtre de recherche pour retrouver une lecture plus utilitaire et plus fine.
- Graisses, interlettrage, hauteurs de ligne et niveaux de gris harmonisés entre navigation, titres, tuiles, collections et résultats.
## 2026-08-18 · Recherche globale, couvertures éditoriales

- Remplacement du pictogramme générique des articles par leur image de couverture dans la recherche globale.
- Conservation d'un repli iconographique lorsque la couverture est absente.
- Recomposition des cartes avec une hiérarchie média, titre, puis métadonnées cohérente avec l'accueil.

## 2026-08-24 · Fiche outil, lecture et barre de décision

- Recomposition du bloc éditorial en deux colonnes internes : analyse et usages à gauche, audience et faits vérifiés à droite.
- Suppression du bandeau de contexte redondant afin de conserver une seule source visuelle pour « Pour qui » et les fonctionnalités.
- Suppression du header compact dupliqué : le hero visuel devient lui-même compact et sticky après son passage à l’écran.
- Conservation dans cet état réduit de l’image, du nom et de l’accès au site ou à l’offre, sans masquer ni déplacer la sidebar de décision.
- Maintien de la colonne de décision à droite, alignée en haut et indépendante du hero qui reste strictement dans le contenu éditorial gauche.
- Transition progressive de l’image, de la hauteur et des contenus vers l’état compact, sans déplacement de la sidebar.
- État compact complété par la catégorie et le prix, rayons harmonisés sur les panneaux ToolTrim et CTA renommé « Visiter le site » pour refléter sa destination réelle.
- Bandeau compact allégé à 62 px, avec visuel, typographie, CTA, rayon et ombre recalibrés pour accompagner la lecture sans recouvrir visuellement le contenu.

## 2026-08-24 · Préférence de devise EUR / USD

- Ajout d’une préférence de devise indépendante de la langue : un passage FR/EN ne modifie jamais silencieusement les prix.
- Sélecteur EUR/USD disponible dans les préférences de la navigation et dans la barre mobile, avec mémorisation locale pour les visites suivantes.
- Conversion des prix normalisés des fiches outils, des faits clés et des plans tarifaires EUR/USD ; conservation de la devise native lorsqu’elle n’est pas convertible de façon fiable.
- Taux de référence BCE daté du 21 août 2026, présenté comme conversion indicative dans la section tarifaire ; les données structurées SEO restent en EUR.
- Correction de la hiérarchie tarifaire : un prix natif USD collecté est désormais affiché tel quel ; le prix EUR normalisé n’est reconverti que lorsqu’aucune observation USD fiable n’est disponible.
- Priorité aux plans canoniques, puis au registre `pricing_truth`, puis au montant explicitement libellé dans le contenu tarifaire ; le marqueur `≈` et la note BCE n’apparaissent que pour un montant réellement converti.
- Le hero compact sticky masque directement le contenu défilant avec un fondu alpha progressif sur 64 px : aucune couleur blanche n’est peinte et textes, icônes et surfaces s’éteignent ensemble, sans chevauchement, surbrillance, filet ni aplat visible.
- 2026-08-24 — Page outil : le grand titre et son état sticky partagent désormais la même grille d’identité (logo, nom/catégorie, CTA), afin de conserver les axes et la hiérarchie pendant la transition.
- 2026-08-24 — Galerie hero : les médias sortent de la carte d’identité et adoptent le ratio OG 1200:630 sans fond ni cadre englobant, pour supprimer l’effet de boîte imbriquée.
- 2026-08-24 — Sticky hero : suppression du spacer qui conservait artificiellement la hauteur de la galerie ; sa hauteur et sa marge se replient ensemble, tandis qu’un décalage égal à la barre compacte synchronise l’arrivée du contenu juste sous le sticky.
- 2026-08-24 — Identité hero : le bloc nom/catégorie prend exactement la hauteur du logo, avec justification verticale haut/bas et titre recalibré pour conserver des proportions cohérentes dans les états large et sticky.
- 2026-08-25 — Hero outil : alignement du gabarit d’identité sur les mesures Toolfolio (logo 56 px, titre 30 px, catégorie 16 px, CTA 40 px, retrait 20 px), conservées à l’identique dans le sticky au lieu d’une miniaturisation.
- 2026-08-25 — Hero outil : suppression de la catégorie sous le nom ; titre et CTA reprennent les métriques typographiques Toolfolio (Inter 30/36 en 300, interlettrage -0,75 px ; CTA Inter 14/20 en 400).
- 2026-08-25 — Hero outil : la description est alignée sur l’axe du titre (décalage logo + gouttière de 72 px) et ramenée à Inter 16/24 pour rester secondaire.
- 2026-08-25 — Hero outil : réduction de l’espace vertical entre l’identité et la description de 24 à 12 px.
- 2026-08-25 — Hero outil : nom et description sont réunis dans le même bloc de 56 px, sur deux lignes contiguës 36/20, alignées sur la hauteur du logo et conservées dans le sticky.
- 2026-08-25 — Galerie Bodymovin : ajout de trois captures fonctionnelles officielles aescripts (sélection de composition, rendu et récupération du player), enregistrées localement pour garantir leur disponibilité et éviter le hotlinking.

## 2026-08-25 · Ma stack, navigation de bibliothèque

- Remplacement du vocabulaire « tableaux » par « collections » dans le résumé de la stack.
- Recomposition des filtres comme une navigation soulignée, sans capsules concurrentes ni bordure de séparation sous le menu.
- Déplacement de l’accès à l’organisation à droite de la navigation, sous le libellé explicite « Organiser mes outils » avec pictogramme de réglage.
- Transformation du bouton rond ambigu en CTA « Explorer les outils », avec une affordance et une destination compréhensibles sans infobulle.

## 2026-08-25 · Compte facultatif et synchronisation Ma Stack

- Ajout d’un CTA secondaire « Synchroniser » dans Ma Stack, sans mur de connexion pendant l’exploration.
- Ajout d’une modale de compte avec Google OAuth, magic link email, état synchronisé, déconnexion et parcours de suppression confirmé en deux étapes.
- Mise en place d’un snapshot personnel versionné : fusion initiale du local et du distant, conservation du cache navigateur et sauvegarde automatique après modification.
- Ajout des tables Supabase `profiles` et `stack_snapshots`, de leurs droits authentifiés et de politiques RLS par propriétaire.
- Ajout des tests de fusion et réouverture automatique de la modale au retour de l’authentification.

## 2026-08-27 · Système d’icônes Iconoir

- Remplacement transversal de `lucide-react` par `iconoir-react` sur le shell V2, Explorer, Ma Stack, les fiches outils et les composants partagés.
- Ajout d’une couche centralisée `src/lib/icons.tsx` qui conserve les tailles, refs, attributs ARIA et contrats existants tout en définissant les équivalents Iconoir choisis par ToolTrim.
- Suppression de Lucide des dépendances et synchronisation des lockfiles npm et Bun.
- Validation TypeScript, contrôle des imports résiduels, `git diff --check` et build production complet avec fallback JSON pendant la restriction de quota Supabase.

## 2026-09-01 · Page dédiée de soumission d’un outil

- Création d’une route bilingue `/submit`, distincte de Contact, avec une explication claire de l’analyse effectuée avant toute décision de publication.
- Tunnel en trois étapes : informations sur l’outil, installation et vérification du badge ToolTrim, puis récapitulatif et validation finale.
- Vérification serveur du badge sur une page HTTPS publique du domaine présenté, avec blocage des destinations privées et jeton signé temporaire obligatoire pour l’envoi final.
- Proposition d’un contact direct lorsqu’un éditeur souhaite convenir d’une autre solution que le badge.
- Ajout d’un badge neutre « Choisir, pas empiler » utilisant le pictogramme officiel ToolTrim, sans revendiquer une sélection avant analyse.
- Déclinaison Light/Dark au format 216 × 54, avec snippet HTML prêt à copier, attribut `alt` personnalisé au nom de l’outil et suivi des clics par paramètres UTM.
- Renforcement de l’API avec validation des champs et URL, limites de longueur et échappement HTML des emails reçus.

## 2026-09-06 · Minification du CSS inline des pages prérendues

- Minification du CSS injecté dans chaque page prérendue via esbuild, appliquée au CSS critique et aux utilitaires Tailwind extraits par page.
- Motif : les 13 545 pages recopiaient à l'identique les commentaires et l'indentation du bloc de tokens de design, sans effet sur le rendu.
- Repli sur le CSS brut en cas d'échec de la passe, afin qu'une erreur de minification ne fasse jamais tomber le build.
- Intégrité vérifiée sur une fiche produite : 126 variables `:root` et 49 variables `.dark` conservées, `@font-face`, `url()` et `content:` intacts.

## 2026-09-06 · Sprite d'icônes partagé

- Extraction des tracés d'icônes vers un sprite unique référencé par `<use>`, au lieu de les recopier dans chacune des 13 545 pages prérendues.
- Poids du build : 1,5 à 1,3 Go. Page moyenne : 108,4 à 94,0 Ko. Part SVG : 25,0 à 10,0 Ko par page, soit 324 à 133 Mo sur l'ensemble.
- Le sprite porte une empreinte de contenu dans son nom et atterrit dans `/assets`, déjà servi en `immutable` : une page neuve ne peut pas référencer une icône absente d'une copie mise en cache.
- Les attributs `fill`, `stroke-width` et la couleur restent sur le `<svg>` appelant plutôt que sur le `<symbol>` : ce sont des propriétés héritées, elles traversent la référence, et les y laisser préserve les surcharges existantes de `HomePageV2` et `ToolGallery`.
- La correspondance vers Iconoir sort du bundle client et vit dans `scripts/icon-sprite-map.mjs` ; le générateur échoue si elle diverge de `src/lib/icons.tsx`, une icône manquante ne se verrait sinon qu'en production.
- Support des références externes dans `<use>` vérifié sur Safari et Chromium avant adoption, y compris l'héritage de la couleur et de l'épaisseur de trait.
- Vérifié sur le build : hydratation sans avertissement, navigation SPA, et aucune référence vide sur les pages contrôlées.

## 2026-09-06 · Allègement de l'enveloppe des icônes

- Retrait de `xmlns` et de `color="currentColor"` sur le `<svg>` des icônes : l'analyseur HTML place déjà l'élément dans le bon espace de noms, et `color: currentColor` résout vers la valeur héritée, donc vers le comportement qu'on a sans l'attribut.
- Page moyenne : 94,0 à 91,6 Ko. Part SVG : 10,0 à 7,6 Ko par page, soit 133 à 101 Mo sur l'ensemble. Build à 1 297 Mo.
- Espace de noms vérifié sur le build : les `<svg>` sont bien en `http://www.w3.org/2000/svg` sans l'attribut, et aucune référence vide sur les pages contrôlées.

## 2026-09-07 — Guides local-first pendant les indisponibilités Supabase

- Les listes de guides affichent désormais le bundle éditorial local dès son chargement, sans attendre la requête Supabase lancée en arrière-plan.
- Les ouvertures d'articles côté client suivent le même principe : contenu local immédiat, puis remplacement silencieux si une version distante est disponible.
- Un cache local par langue évite de recharger le même bundle lors des navigations suivantes dans la session.
- Un test mobile bloque Supabase pendant dix secondes et vérifie que la liste puis l'article restent accessibles en moins de cinq secondes.

## 2026-09-08 — Assainissement des surfaces de découverte SEO

- Remplacement dans la navigation globale des liens à paramètres vers des destinations canoniques existantes : catégories, stacks et pages Explorer autour d'un outil.
- Suppression de l'auto-canonicalisation de l'ancienne route Explorer `?type=outil&source=…` ; les pages indexables utilisent désormais `/explorer/around/:slug`.
- Correction des deux liens éditoriaux Adobe Podcast AI qui exposaient encore cette ancienne forme paramétrée.
- Génération déterministe de `llms.txt` et `llms-full.txt` depuis le catalogue canonique courant, avec 1 170 outils et des URLs bilingues cohérentes.
- Ajout de contrôles de régression sur les anciennes routes éditoriales et sur la cohérence des fichiers LLM.

## 2026-09-08 — Liens internes directs vers les pages méthodologiques

- Remplacement des liens sitewide `/methodology` par leur destination canonique `/transparency`, sans supprimer les redirections nécessaires aux anciennes URLs déjà connues de Google.
- Correction du lien français vers le guide Claude vs ChatGPT afin qu'il pointe directement vers le slug français canonique.
- Retrait des anciennes landings `/audit-saas-gratuit` et `/free-saas-audit` des deux générateurs de sitemap et du prérendu ; leurs redirections permanentes vers `/ma-stack` restent actives pour l'historique.
- Ajout de tests empêchant la réintroduction de ces alias redirigés dans le footer, les pages clés et les contenus éditoriaux.

## 2026-09-08 — Canonicalisation des liens éditoriaux résiduels

- Localisation directe des liens d'outils encore écrits sous la forme historique `/tool/:slug` dans les guides français et anglais.
- Remplacement des anciens slugs de catégories `creation`, `ai-general` et `automation` par leurs slugs canoniques actuels.
- Remplacement des anciens slugs outils `anthropic` et `descript` par `claude` et `descript-ai` dans le maillage éditorial.
- Correction des liens de catégories de l'accueil et retrait de l'alias `anthropic` des catégories et stacks qui continuaient à l'exposer dans le HTML prérendu.
- Ajout d'un contrôle de régression dédié à ces trois familles d'alias.

# 2026-09-08 — Canonicalisation des URLs de tracking

- Suppression des règles `robots.txt` qui bloquaient les paramètres `utm_source`, `utm_medium` et `utm_campaign` avant la lecture du canonical.
- Conservation du blocage des routes API uniquement.
- Retrait du sélecteur public et de son écran de résultats du bundle applicatif.
- Redirection permanente des anciennes architectures `/selector/*` et `/diagnostic/*` vers la page localisée Ma Stack.
- Remplacement des liens vers le sélecteur dans l'accueil, les composants éditoriaux et les guides FR/EN ; le code actuel ne génère plus ces anciennes URLs.
- Ajout de contrôles de régression sur les redirections, les surfaces de découverte et les variantes de tracking.

# 2026-09-08 — Résidus actifs de l'export GSC

- Croisement des 1 000 exemples de pages avec redirection fournis par GSC avec le sitemap et le HTML prérendu actuels.
- Correction du hreflang anglais du guide Adobe Podcast, qui pointait encore vers le slug français redirigé.
- Suppression du lien éditorial vers la fiche inexistante `/tool/claap` ; la mention du produit reste en texte simple.
- Contrôles de régression ajoutés pour ces deux sources actives.

# 2026-09-08 — Liens outils corrompus transformés en 404

- Validation centralisée des liens externes avant rendu des CTA, liens officiels et données structurées des fiches outils.
- Les valeurs catalogue corrompues ou relatives ne peuvent plus devenir des liens internes tels que `/rapports).` ou `/grammaire et clarté.`.
- Ajout de tests couvrant les URL HTTP(S), le texte parasite, les chemins relatifs et les protocoles dangereux.

# 2026-09-09 — Alias Anthropic encore exposé par Explorer

- Ajout de `anthropic` à la liste client des slugs dépréciés, déjà appliquée au sitemap et au prérendu.
- Suppression à la source des liens Explorer `/around/anthropic` qui continuaient à être générés depuis les recommandations associées.
- Nettoyage de l'ancienne exception sitemap du sélecteur retiré.
- Ajout d'un contrôle de régression sur le filtre du catalogue consommé par les surfaces clientes.

# 2026-09-09 — Cibles éditoriales absentes

- Localisation des anciens liens `/guide/*` présents dans les articles FR et EN.
- Remplacement des liens vers les stacks inexistantes par l'index des stacks et du slug `convertkit` par la fiche canonique `kit`.
- Correction de l'alternate du guide sur la stack SaaS minimaliste et classement du guide Agents IA comme contenu français sans équivalent anglais.
- Redirection directe du lien Zapier/Make/N8N vers le comparatif canonique.
- Ajout de contrôles empêchant le retour des liens de guides non localisés et des cibles catalogue absentes.
- Application du même filtre HTTP(S) aux sources tarifaires, qui pouvaient encore transformer du texte catalogue parasite en lien relatif.

# 2026-09-09 — Texte d’ancrage des cartes outils

- Ajout du nom visible aux liens couvrant les cartes outils éditoriales et compactes, tout en conservant leur `aria-label`.
- Le rendu reste inchangé grâce au texte réservé aux technologies d’assistance, mais les crawlers disposent désormais d’un véritable texte d’ancrage HTML.
- Validation sur les 11 418 pages générées : aucun lien vers une fiche `/fr/tool/*` ou `/en/tool/*` ne reste sans texte d’ancrage.

# 2026-09-10 — Finition visuelle de la page de soumission

- Renforcement du contraste des textes en mode clair avec `#1D1D1F`, tout en réservant `#86868B` aux nuances sémantiques des grandes accroches.
- Réécriture et découpage bicolore des titres français et anglais pour mieux distinguer promesse, cible, prise en charge et urgence.
- Mise en bleu ToolTrim des liens secondaires utiles, sans concurrencer les appels à l’action principaux.
- Harmonisation des boutons de la page avec la forme pilule du système de design ToolTrim.

# 2026-09-10 — Palette de lecture globale

- Adoption de `#1D1D1F` comme couleur de texte à fort contraste sur toutes les surfaces claires, y compris les anciens rôles muted et les pages de comparaison forcées en mode clair.
- Conservation du bleu ToolTrim pour les liens et états interactifs déjà prévus par le système, sans colorer les CTA principaux ni la navigation entière.
- Promotion de `#86868B` en nuance sémantique réutilisable pour la seconde idée de certaines grandes accroches via `.tt-title-muted`.

# 2026-09-11 — Preuve éditoriale de la page de soumission

- Mise à jour de la preuve de traction de ToolTrim de DR 28 à DR 31.
- Remplacement de Loyzia par la fiche anglophone Screen Studio dans l’aperçu, avec une proposition immédiatement lisible pour les créateurs SaaS et un lien vers la fiche publiée.

# 2026-09-11 — Pricing et scoring v2 de la page de soumission

- Recentrage des deux formules sur leur vraie différence commerciale : publication garantie sous cinq jours pour l’offre à 29 $, sélection éditoriale standard avec badge pour l’option gratuite.
- Ajout après les offres d’une explication accessible du nouveau score ToolTrim, avec CommuteBar comme exemple anglophone déjà noté selon ce contrat.
- Mention de la note expliquée dans la promesse, les livrables et la FAQ, en supprimant le vocabulaire technique et en rappelant que le paiement ne peut jamais influencer le résultat.

# 2026-09-11 — Emails du parcours de soumission

- Localisation de l’email de confirmation selon la langue du parcours, y compris les liens, l’objet et les prochaines étapes.
- Distinction claire entre publication prioritaire sous cinq jours et sélection éditoriale standard avec badge.
- Distinction immédiate des suivis internes avec les libellés `PAYANT 29 $` et `GRATUIT + BADGE` dans l’objet et dans un bandeau en tête du message, ainsi que l’étape et le nom de l’outil.
- Conservation d’un seul email automatique côté déposant après validation complète du formulaire ; les échanges éditoriaux suivants restent manuels.
- Remplacement des statuts administratifs par `Création de la fiche lancée` et `Demande enregistrée`, puis ajout dans la version gratuite de trois angles de sélection et d’un passage discret vers l’offre prioritaire à 29 $.

# 2026-09-11 — Durcissement de la validation du badge

- Confirmation sur les trois soumissions gratuites du jour que le badge avait disparu après le contrôle initial.
- Nouvelle vérification distante du badge au moment de l’envoi final du formulaire, en complément du jeton temporaire.
- Validation plus stricte : l’image officielle doit se trouver dans le lien ToolTrim, sur les domaines attendus, et ne pas être masquée par un style inline évident.

# 2026-09-11 — Densité de la fiche outil et repère du rail compact

- Réduction de la gouttière gauche des fiches outils sur grand écran afin de rapprocher le contenu du rail sans modifier les autres gabarits.
- Ajout d’un repère actif sobre dans la navigation compacte et de `aria-current="page"` sur la destination courante.
- Conservation du périmètre actuel du rail : aucune destination supplémentaire ne vient concurrencer le fil d’Ariane ou la colonne de décision.
# 2026-09-11 — Refonte responsive des fiches outils

- Le rail principal passe automatiquement en mode compact jusqu’à 1180 px afin de préserver la largeur utile sur tablette et petit ordinateur.
- Le rail de décision latéral est réservé aux grands écrans (à partir de 1351 px) ; en dessous, le verdict et les actions rejoignent le flux de lecture.
- Sur mobile, la décision précède la navigation locale, les actions secondaires sont condensées et les outils similaires sont retirés de ce bloc initial pour alléger le premier écran.

## 2026-09-11 — Hiérarchie produit des fiches responsive

- Le verdict mobile/tablette est séparé des actions et placé sous l’identité ; la visite du site reste l’action principale du hero.
- Les onglets précèdent les visuels, désormais réservés à la présentation.
- Explorer, partager et signaler sont regroupés en fin de lecture sur petit écran ; le rail desktop conserve ses actions.
- L’enregistrement dans la stack devient un bouton marque-page de 44 px à côté de la visite du site, sans doublon dans le rail.
- Validation : build complet et budgets PASS ; rendu et ouverture du menu vérifiés à 390, 768 et 1440 px.

## 2026-09-11 — Charte Submit appliquée aux fiches outils

- Surfaces neutres, rayons partagés, suppression des ombres du hero et du dégradé du verdict.
- CTA principal sombre en pilule, enregistrement compact conservé, liens éditoriaux bleus.
- Titres éditoriaux en police de marque et accroches bicolores FR/EN ; textes de lecture foncés conservés.

- Correction du bandeau au défilement : nom et actions seuls en mode compact, suppression du masque dégradé qui brouillait la galerie.

## 2026-09-11 — Composition éditoriale des fiches

- Identité ouverte sans cadre, CTA sous la promesse ; description pleine largeur sur mobile.
- Verdict accompagné de la conclusion éditoriale disponible dans la langue de la fiche.
- Navigation délimitée et accroche de présentation centrée sur les usages.

## 2026-09-11 — Audit typographique par section

- Échelle de lecture harmonisée : titres équilibrés, largeur de prose limitée à 65ch, sous-titres fonctionnels et labels plus lisibles.
- FAQ alignée sur les chapitres, police UI unique et questions/réponses 16px ; accordéons natifs conservés.
- Focus clavier explicite et interlignage des actions finales corrigé.
- Build complet et budgets PASS ; FAQ interactive FR/EN contrôlée à 390, 768 et 1440 px sans débordement horizontal.
- Détail des constats et décisions : `docs/TOOL_DETAIL_TYPOGRAPHY_AUDIT.md`.

## 2026-09-12 — Contraste et cohérence des blocs de décision

- Suppression définitive de l’ombre du bandeau compact et ajout d’une bordure nette.
- L’état enregistré du marque-page reste secondaire et n’est plus rendu comme un disque noir.
- Les cartes Avantages/Inconvénients et À garder/À challenger utilisent des surfaces pleines, sans dégradé, avec le même contraste de lecture.
- Rythme et largeur des paragraphes de présentation resserrés pour rendre les niveaux éditoriaux plus lisibles.
## 2026-09-23 — Comparatifs : simplification structurelle et composants partagés

- Largeur alignée sur le contenu 1280 px des autres pages et logos du hero agrandis ; le badge artificiel de Claude est remplacé par son logo de marque.
- Navigation spécifique remplacée par la capsule `SectionPillNav` partagée avec les fiches et les stacks.
- Suppression des raccourcis, liens d’offres, protocole de test et footer de fiches détaillées signalés comme sans valeur.
- Cartes d’avis recomposées en lignes image/texte avec toutes les limites visibles ; section de changement restructurée en trois décisions.
- Alternatives rendues avec `ToolCardEditorial`, le composant catalogue commun.
- Vérification rendue FR ChatGPT/Claude, EN Hive/Asana et mobile 390 px sans débordement.
## 2026-09-23 — Template stacks : composition et contenu visibles

- Template partagé FR/EN : héros avec logos liés aux outils, rôles et raisons visibles une seule fois, avis éditorial dans le flux, adéquation au profil, budget cible, risques, besoins et signaux de maturité existants.
- Suppression des regroupements heuristiques qui dupliquaient des outils, des justifications masquées et des seuils budgétaires identiques pour tous les métiers. Statuts uniquement lorsqu'ils sont explicites dans les données.
- Navigation SectionPillNav commune ; décalage mobile au-dessus de la navigation principale. FAQ structurée alignée avec les réponses réellement affichées, y compris les variantes éditoriales.
- Données du catalogue conservées ; les montants existants ne sont pas une nouvelle vérification tarifaire.
- Validation : build production PASS ; 424 pages FR/EN contrôlées (tous les outils dans l'ordre source, un H1, sections présentes). Rendu navigateur consultant FR, développeur EN à 390 px, architecte FR ; sommaire et FAQ testés. Le contrôle TypeScript global remonte encore des erreurs hors de StackDetailPage.
## 2026-09-23 — Stacks : retrait de la capsule flottante

- Retrait de SectionPillNav du template stack après retour utilisateur : cette ancienne navigation recouvrait le contenu et avait été réintroduite par erreur.
# Aircall : revue affiliation et médias, 2026-09-26

- Contenu FR/EN, CTA affilié fourni et redirection Aircall vérifiée.
- Source tarifaire : https://aircall.io/pricing/ ; USD, paiement annuel, minimum 3 licences clairement indiqué. Pas de conversion EUR implicite.
- Logo officiel : https://aircall.io/apple-touch-icon.png ; OG et deux visuels produit repris du site https://aircall.io/ (CDN Storyblok, fichiers og-image-en_1200x630.png, hero-ws.png et hero-01-resolved.png).
- Suppression du gain de temps non sourcé. Aucun changement de note ni publication automatique.
# Amplemarket : contenu, affiliation et notation, 2026-09-26

- Nouveau lien fourni : https://grow.amplemarket.com/e261f8d417a0-affiliate ; redirection 200 vers la landing officielle avec suivi PartnerStack vérifiée.
- Revue FR/EN : Startup 600 USD/mois pour deux utilisateurs, engagement annuel, essai annoncé sans durée inventée. Source : https://www.amplemarket.com/pricing.
- Note ToolTrim v2 documentaire 3,4/5 : axes 3/3/4/4/3, preuves FR/EN ; aucun test de campagne ni rendement promis. Sources complémentaires : https://www.amplemarket.com/data-enrichment et https://knowledge.amplemarket.com/articles/5152680997-roles-permissions.
- Logo, OG et trois visuels officiels téléchargés depuis les références du HTML https://www.amplemarket.com/ : am-webclip-256.png, am-opengraph-v2.jpg, am_duo_copilot.avif, am-pillars-engagement.avif, am-pillars-deliver.avif. Aucune capture créée.
- Contrôle éditorial complémentaire content-quality-auditor : moteur standalone sans scorer ; NOT_SCORED, score_confidence not_scored (schema 3.0, runbook 3.0.0, catalogue 19.2.0). Ce contrôle distinct ne constitue pas une certification de publication. Analyse produit fondée sur sources publiques, pas sur expérience terrain.
# Apollo.io : revue affiliée FR/EN, 2026-09-26

- Lien utilisateur conservé et testé : https://get.apollo.io/i3ymfre21zro, redirection 200 vers inscription avec suivi PartnerStack.
- Plan gratuit et prix annuels 49/79/119 USD par utilisateur, minimum 3 sièges pour Organization. Sources : https://www.apollo.io/pricing et https://www.apollo.io/insights/more-information-on-what-they-are-paying-for-in-apollo-plan-detailsusage-walkthrough. Le tableau dynamique ne se chargeait pas dans le navigateur ; montants recoupés dans les publications officielles récentes et la version indexée de la page tarifs.
- Note documentaire v2 3,6/5, axes 4/3/4/4/3 et preuves FR/EN ; aucun test terrain revendiqué. Exports : https://knowledge.apollo.io/hc/en-us/articles/4409237712141-Export-Contacts-to-a-CSV.
- Logo apple-touch, OG /og-images/home.jpg et trois images officielles issues du HTML https://www.apollo.io/ : homepage-static-for-video.0h98v3yl13hkl.png, source-of-truth.0c.nui1qdm-rq.png, ai-busywork.0ws5ft2is7ov-.png. Aucune capture créée.
- Retrait des gains de temps non sourcés et du remplacement forfaitaire de cinq outils. Affiliation indépendante de la note.
# Brand24 : revue affiliée et notation, 2026-09-26

- Lien https://try.brand24.com/2jbwm4slry45 testé : redirection 200 vers Brand24 avec suivi partenaire.
- Tarifs FR/EN corrigés depuis https://brand24.com/prices/ : Individual 249 USD mensuels / 199 USD équivalent mensuel annuel ; actualisation toutes les 12 heures. Team horaire ; temps réel à partir de Pro. Essai 14 jours sans carte confirmé.
- Note documentaire v2 3,6/5 : axes 3/4/4/4/3, preuves FR/EN. Sources complémentaires : https://brand24.com/tour/ et https://help.brand24.com/en/articles/5336569-excel-report. Pas de test terrain revendiqué.
- Logo et OG officiels ; galerie issue du tour produit : Header-tour.png, Sekcja-1-jpg.jpg et Sekcja-2-jpg.jpg depuis https://brand24.com/app/uploads/. Aucune capture créée.
- Correction du cluster email-outreach vers brand-monitoring et questions de contexte associées ; recommandations automatiques désactivées en l’absence de contexte. Suppression du gain de temps non étayé.
## 2026-09-26 : Deel, révision affiliée FR/EN

- Services et prix USD par personne distingués, démo et non essai gratuit. Note documentaire v2 : 3,4/5. Retire conversion EUR, gains horaires et garanties non démontrés.
- Sources : https://www.deel.com/pricing/ et https://www.deel.com/partners/affiliates/ . Lien partenaire conservé, CTA démo.
- Logo officiel `/icon.png`, OG `General_Purple_f6b2f3f9bd.png`, illustrations `card_universal_benefit_1_41de0ffdb8.png`, `card_universal_benefit_3_0590855b14.png`, `feature_card_3col_headcount_approvals_d1d4b1b286.png` sur website-media.deel.com. Pas de capture ToolTrim.
## 2026-09-26 : Leadpages, révision affiliée FR/EN

- Lien partenaire exact vérifié dans le navigateur. Nouvelle gamme Grow/Optimize/Scale distinguée de HTML Pub. Source https://leadpages.com/pricing : EUR localisés 115/229/399 mensuels, équivalents annuels affichés 91,67/183,33/319,17. Aucune conversion maison, taxes inconnues. Essai 7 jours avec carte ; FAQ contradictoire sur fin d’essai, donc conditions de paiement à vérifier, aucune promesse d’absence de prélèvement.
- Note documentaire 3,6/5, gains horaires retirés. Export CSV sourcé sur https://leadpages.com/product/form-collection ; export complet du site non établi. Fonctions : https://leadpages.com/product/ai-page-builder. Pas de promesse de conversion ni de test terrain.
- Logo officiel /apple-icon.png. OG repris de la miniature officielle YouTube rQzOrBETqPU, vidéo validée via oEmbed (Leadpages). OG du site écarté car pictogramme HTML Pub. Trois modèles officiels SAAS Launch, Virtual Summit, Real Estate Agent téléchargés depuis les URL signées du catalogue de https://leadpages.com/ et conservés localement. Aucune capture fabriquée.
- Guide content-writer appliqué en fallback aux conventions projet : narrative_canon_id/version et claims_projection_offset inconnus, dependency_status approved-fallback. Révision pour faits périmés, trafic inconnu. Plafond de build global non modifié.
## 2026-09-27 — Footer : badge Twelve Tools

- Ajout du badge officiel Twelve Tools dans le rail « Repéré sur », avec lien externe sécurisé et chargement différé.
- Vérification du rendu dans les thèmes clair et sombre ; build production validé.
## 2026-09-27 : navigation des résultats vers les fiches

- Contournement reloadDocument retiré. Route /fr/tool/tapstitch existante, aucun alias ou redirect serveur spécifique trouvé. Défaut confirmé : fichiers /assets/tool-catalog/*.json stables déclarés immutable un an et lus avec force-cache. Revalidation HTTP désormais obligatoire, exception de cache serveur limitée au catalogue.
- Retrait du renvoi silencieux vers /tools lorsque les données manquent : message local avec réessai, URL conservée. Corrige aussi le retour vers une fiche SSR après navigation vers une autre fiche (restauration de la bonne identité).
- Tests de non-régression : navigation Gamma > Tapstitch > Gamma et revalidation du catalogue en mode production. Le retour exact à l’accueil rapporté n’a pas été reproduit ; distinguer le défaut démontré du symptôme signalé.
## 2026-09-27 : trois comparatifs affiliés FR/EN

- GetResponse/Brevo, EngageBay/HubSpot et FlexClip/Canva : critères éditoriaux, tarifs contextualisés, essai, FAQ, visuels officiels existants et CTA.
- Registre partagé : liens entrants depuis les six fiches, index et routes pré-rendues. Prix non vérifiés laissés explicites ; pas de conversion implicite ni verdict acheté.
- Sources et limites : research/affiliate-comparisons-2026-09-27.md. Travail local, non publié.
- Routes FR/EN et douze liens entrants vérifiés ; contrôle mobile non validé à cause du navigateur. TypeScript global bloqué hors périmètre. Budget fichiers ajusté à 13290 pour 13277 mesurés, tailles inchangées.

## 2026-09-27 : comparatifs affiliés, lot 1

- PDF Agile/Acrobat Pro, Piktochart/Canva et Pixlr/Photopea en FR/EN. Prix et périodes distingués, critères par usage, protocole de test et FAQ.
- Médias officiels existants, liens affiliés fournis, liens entrants via le registre des comparatifs. Aucun changement de notation.
- Sources et limites consignées dans research/creative-comparisons-2026-09-27.md.
- Six rendus locaux et douze liens entrants vérifiés. Génération complète réussie ; plafond HTML ajusté de 752 à 753 MiB pour 752,2 MiB mesurés après ajout des six routes. Autres limites inchangées.

## 2026-09-27 : pages connexes affiliées, lot 2

- B12/Wix FR/EN : décision par usage, coût contextualisé et visuel officiel. Tarifs Wix ambigus non repris.
- Guides FR/EN : première vidéo produit (FlexClip, Movavi) et première newsletter (Brevo, GetResponse, Kit). Méthodes concrètes, FAQ, sources et CTA partenaires.
- Index accueil/guides et liens croisés régénérés ; aucun lien vers une fiche Movavi absente du catalogue actif. Sources : research/affiliate-guides-batch2-2026-09-27.md.
- CTA éditoriaux existants conservés dans le CSS compilé via une seule classe autorisée ; contraste dans le contenu et retour à la ligne sur petits écrans. FAQ visibles alignées sur les données structurées.
- Ajout de six routes : 13294 fichiers mesurés, plafond ciblé porté à 13310. Limites de taille inchangées.
- Build final PASS : 13295 fichiers, 851,9 MiB ; SEO généré, six rendus locaux, CTA et liens entrants validés. TypeScript global reste bloqué par des erreurs antérieures hors périmètre ; aucun diagnostic dans les nouveaux modules. Vérification mobile non effectuée.

## 2026-09-27 : export LLM des prix et pages éditoriales

- Suppression du champ mensuel EUR non attesté : les prix éditoriaux conservent leur devise et leur période, sans zéro par défaut ni mensualisation des licences à vie. Aucune description française présentée comme anglaise en l'absence de traduction.
- Ajout de llms-editorial.txt avec titres, résumés et URL localisées des guides et comparatifs indexables. Génération après le sitemap et le prerender, contrôle des URL canoniques et du noindex, ressources identiques dans public et dist.
- Le format tableau du catalogue outils est conservé ; llms.txt référence le nouvel index éditorial. Tests de non-régression sur les prix, les routes et les fichiers livrés. Aucun changement de politique robots ou d'interface.
- Validation : 12 tests réussis, build production et budgets PASS, 11 624 URL validées dans le sitemap. Export de 1 190 outils et 250 pages éditoriales (84 guides, 166 comparatifs localisés). Deux pages du guide stack rédaction n'ont pas de résumé source ; leur titre et leur URL restent exportés sans résumé inventé. Non publié.
## 2026-09-28 : catalogue Maxon, fiches et médias officiels

- 151 fiches Maxon ajoutées et 9 fiches existantes reprises, avec suites, produits, Maxon App, intégrations, effets Red Giant et Universe. PluralEyes signalé comme produit historique arrêté.
- Descriptions françaises et anglaises, prix des suites en EUR avec engagement annuel explicite, accès des plugins indiqué comme inclus dans une suite sans faux prix individuel.
- Sources officielles et inventaire des médias conservés dans `research/maxon-2026-09-28/`. Contrôle HTTP des 387 médias officiels, avec nouvelle vérification séquentielle des échecs transitoires.
- Correction des titres SEO, FAQ et étiquettes de prix des produits inclus, en bêta ou arrêtés ; limitation des suggestions d'alternatives non comparables et des longues listes de plugins sur les fiches enfants.
- Les suites à paiement annuel affichent le total annuel dans les cartes, les FAQ, les titres SEO et les offres structurées, sans assimiler une équivalence mensuelle à un paiement mensuel.
- Build production PASS : 13 134 URL uniques dans le sitemap, audit Explorer PASS, budget de sortie réétalonné sur 14 828 fichiers mesurés. TypeScript et rendu local FR/EN vérifiés. Aucun push demandé à ce stade.
## 2026-09-29 : précisions PDF Agile

- Complète la fiche FR/EN avec la disponibilité Windows/macOS, les prérequis officiels et les fonctions de comparaison, protection et annotation.
- Sépare les fonctions annoncées de leur efficacité non testée, notamment masquage d'informations et portée juridique des signatures. Prix et lien affilié conservés. Sources dans `research/pdf-agile-2026-09-27.md`.

## 2026-09-28 : fiche GeoRankers

- Nouvelle fiche FR/EN, sources, limites des captures IA, prix mensuels et équivalents trimestriels documentés dans `research/georankers-2026-09-28.md`.
- Deux vues produit, logo et OG officiels ; intégrations marquées comme à venir distinguées des fonctions disponibles.
- Lien direct sans affiliation et en nofollow vérifié dans le HTML généré. TypeScript, prérendu, SEO et audit final des budgets PASS ; plafond réétalonné à 14 870 pour 14 863 fichiers mesurés. Non publié.

## 2026-09-28 : fiche Seam UI

- Nouvelle fiche FR/EN : génération d'images et vidéos IA en lots avec clés API personnelles, source et limites documentées dans `research/seamui-2026-09-28.md`.
- Licence à vie Indie 99 USD, Business 199 USD et Scale 249 USD séparée des frais de modèles facturés par les fournisseurs. Aucune mensualité ou économie de temps inventée.
- Logo, OG et vue produit officiels vérifiés ; une seule vue produit distincte exploitable. Site officiel sans affiliation et en nofollow. Budget de sortie réétalonné à 14 860 fichiers après mesure de 14 852 fichiers. Non publié.

## 2026-09-28 : fiche My Best Resume

- Nouvelle fiche FR/EN pour My Best Resume, issue des pages officielles produit, tarifs, FAQ et confidentialité. Guide rédactionnel appliqué en mode nouvelle fiche, avec limites et absence de test pratique explicites.
- Achat unique du premier CV à 1,99 USD distingué de l'abonnement Career Momentum facultatif à 8,88 USD/mois. Pas de conversion implicite ni de prix mensuel inventé pour le CV.
- Logo, visuel OG et trois aperçus officiels vérifiés. Sortie vers le site officiel en nofollow selon la politique commune, sans lien affilié.
- Libellé générique des achats uniques corrigé : ne plus qualifier de « licence à vie » un document acheté à l'unité.
- Sources et périmètre de la revue : `research/mybestresume-2026-09-28.md`. TypeScript, build production, SEO et budgets PASS ; sorties officielles vérifiées en `nofollow noopener noreferrer` dans le HTML généré. Non publié.
- Contrôle ATS clarifié après nouvelle lecture de la page officielle : inspection du texte et de signaux de structure, sans simulation d'un ATS employeur ni score de passage universel.
## 2026-09-29 : code promotionnel PDF Agile

- Code transmis par le partenaire mis en évidence près du CTA de la fiche FR/EN. Vérification directe au panier officiel : `AWINAGILE10%` est accepté sur la licence à vie, avec 11,90 USD déduits du prix affiché de 119 USD et un total de 107,10 USD avant taxes éventuelles au 29/09/2026.
- Aucun cumul de 70 % ni exclusivité non vérifiée affichés. La remise séquentielle de 60 % puis 10 % n'équivaut pas à 70 %.
- Le CTA de la fiche conserve le lien affilié existant et pointe vers l'offre PDF Agile. Aucune commande effectuée ; durée de validité du code non connue.
- Présentation simplifiée après revue : badge `-10 % AWINAGILE10%` accolé au nom de l'outil, sans paragraphe promotionnel sous le CTA. Le contrôle du prix final reste consigné dans `research/pdf-agile-2026-09-27.md`.
- Ajustement visuel : pastille alignée à droite de la zone titre sur la fiche et conservée dans l'en-tête sticky ; retour à la ligne possible sur petit écran.
- Contraste renforcé de la pastille de réduction : fond texte sombre, libellé et code blancs, séparateur interne et dimensions lisibles aussi dans l'en-tête sticky.
- Revue visuelle après retour utilisateur : abandon du fond sombre trop proche du CTA au profit d'une surface crème chaude, d'un contour discret et d'une hiérarchie typographique remise/code.
- Palette finale demandée : bleu ToolTrim via `--primary` pour le fond léger, le contour et la remise ; code foncé, CTA toujours noir.
- 2026-09-30 : fiche Drone Ops Mission créée en français et en anglais, à partir du site officiel. Tarifs Découverte/Pro distingués, limites de l'aide GO/NOGO explicitées et cinq visuels officiels référencés (logo, carte, météo, vue 3D et assistant).
- 2026-09-30 : lien officiel Drone Ops Mission autorisé en dofollow sur la fiche, sans modifier la règle `sponsored` des liens affiliés.
- 2026-09-30 : les justificatifs des cinq axes de notation conservent le constat visible et déplacent la source datée dans un picto d'information près du titre. La source et la date tarifaires passent dans le même dispositif près du titre Prix, accessible au survol, au clavier et au toucher.
## 2026-09-30 : sources du verdict regroupées

- Un seul picto information à côté de « Pourquoi ce verdict », avec sources et dates dédupliquées. Les cinq critères conservent uniquement leur explication.
- Le picto des tarifs est conservé. Aucun changement des notes, des sources originales ni des liens sortants.
- En-têtes affinés après contrôle desktop et mobile : picto tarif placé à la suite du titre, picto de verdict rapproché de la note, sources ouvertes sous le titre avec l'espace nécessaire avant les critères.
- Panneaux de sources restructurés : intitulé explicite, une ligne par source, séparateur et date présentée à part. Contraste et dimensions renforcés pour rester lisibles.
- Infobulle des tarifs repositionnée sous son titre, avec panneau élargi, contour renforcé et date plus lisible.
- 2026-09-30 : reformulation FR/EN des cinq justifications de note Drone Ops Mission. Les fonctions sont décrites d'après les informations éditeur, sans présenter l'absence de test ToolTrim comme un défaut ; seule la distinction entre aide GO/NOGO et autorisation de vol est conservée comme limite utile.
- 2026-09-30 : note « Utilisation » de Drone Ops Mission relevée de 3/5 à 4/5 ; le justificatif explicite le parcours en trois étapes et le briefing Pro.
- 2026-09-30 : note « Réversibilité » relevée de 3/5 à 4/5 ; le critère tient compte des exports CSV/PDF sans exiger un export complet du compte pour cet outil.
- 2026-09-30 : fichiers publics `llms-full.txt` et index dérivés régénérés depuis le catalogue courant après synchronisation de `main`.
## 2026-10-02 — Consentement Google Analytics

- Suppression du chargement automatique de GA4 au chargement de la page.
- Ajout d’un consentement analytics refusé par défaut : aucun cookie `_ga` avant acceptation explicite.
- Ajout du Google Consent Mode v2 (analytics/ad storage denied par défaut) et chargement dynamique de GA4 après acceptation.
- Mise à jour de la politique de confidentialité et validation par `npm run build`.


## 2026-10-05 — Focus Mon Stack, passe MVP

- Relations avec les outils sélectionnés placées avant les informations générales. Les identifiants d’usages connus communs sont affichés, y compris entre territoires ; les proximités de classement restent générales et les tags inconnus ne génèrent pas de relation.
- Une référence d’alternative reste distinguée d’un usage partagé. Aucun verdict de doublon ou d’équivalence ajouté.
- Usages identifiés comme informations catalogue ; tarifs réduits au repère court existant, détails accessibles par la fiche. Routes, sélection, actions et stockage conservés.
- Vérifications de cette passe consignées dans MON_STACK_V2.md.


## 2026-10-06 — Mon Stack : Focus ancré et barre de domaines

- Filtres de domaines peuplés avec compteurs et pictogrammes Stack/Map à droite, d’après les références utilisateur ; même filtre dans les deux vues.
- Focus rattaché à la rangée sélectionnée ; lecture des correspondances par usage, distinction des voisins généraux et des alternatives référencées ; liens précis repérables dans la Map.
- 29 tests ciblés et build production PASS ; validation navigateur desktop. Vérification mobile finale limitée par les timeouts de viewport. Bilan et limites dans MON_STACK_V2.md. Non publié.


### 6 octobre 2026 — Liste, Carte et Focus contextualisé

Liste en lignes (outil, usage, tarif), Carte en blocs de domaines et usages ; libellés visibles à côté des pictogrammes. Focus structuré en identité, message sur la place dans la stack, outils associés en lignes et actions séparées. Les proximités générales ne suggèrent pas une substitution. Aucun enrichissement catalogue. Validation : 74 tests Ma Stack réussis ; contrôle desktop Liste/Carte et Focus Red Giant, capture /private/tmp/stack-product-focus.png. Mobile final non vérifié. Changements locaux, sans publication.


### Composition de la sélection — 6 octobre 2026

Carte desktop : Focus dans un grid item latéral sticky, indépendant des groupes. Sélection sombre, liens précis/références soulignés et outils sans lien atténués. Groupes de hauteur naturelle. Liste desktop en colonnes nom/usage/tarif. Focus sans phrase générique ni compteur de groupe ; Audacity se limite aux usages et actions. Sous 900 px, le panneau revient dans le flux avant la carte. 74 tests PASS et compilation SSR PASS ; contrôle visuel desktop Audacity réalisé. Mobile non validé visuellement. Aucun enrichissement catalogue ni publication.

Validation finale de la composition : build production complet PASS (/private/tmp/stack-composition-final-build.log), 74 tests PASS ; vues globale/sélection et Figma/Miro contrôlées en desktop. Capture finale /private/tmp/stack-composition-audacity.png.


### Mes outils — hiérarchie et vocabulaire (6 octobre 2026)

Titre Mes outils, vues Liste / Par usage. Les deux vues partagent les domaines fonctionnels ; la Liste expose les colonnes Outil, Usage, Tarif catalogue. Colonne de détail réservée sur desktop pour conserver les positions à l’ouverture/fermeture ; panneau identique dans les deux vues. Suppression de l’atténuation générale et des bordures décoratives de groupes. Actions Voir la fiche complète / Retirer de mes outils. 74 tests PASS. Contrôle desktop : position du premier groupe inchangée à la fermeture (x 124, largeur 281.5 px). Mobile et suite e2e complète non exécutés. Aucun enrichissement ni publication.

Validation finale Mes outils : build production PASS, puis compilation cliente finale PASS après correction des colonnes et des libellés d’affichage. 74 tests ciblés PASS ; e2e non exécutés. Captures desktop /private/tmp/mes-outils-liste.png et /private/tmp/mes-outils-make.png. Les usages déjà exprimés dans le sous-titre ne sont plus répétés dans le panneau. Mobile non validé.

### Correction design system — 6 octobre 2026

Relecture DESIGN_SYSTEM.md : remplacement des tailles typographiques et espacements locaux par tokens, boutons tt-button-primary / tt-button-secondary, sélection sur surface douce, suppression de l’ombre du switch et du fond contrasté du détail. Audit ciblé du bloc Ma Stack : zéro font-size px, spacing px ou couleur hex. Compilation cliente PASS et contrôle desktop Audacity effectué (/private/tmp/mes-outils-design-system.png). Le validateur global échoue sur les régressions de couleurs/rayons de la feuille globale ; baseline inchangée. Mobile non validé. Aucun déploiement.

### Vues distinctes et titres communs — 6 octobre 2026

Liste : inventaire continu alphabétique, sans sections par domaine, colonnes Outil/Usage/Tarif catalogue. Par usage : regroupements de domaines et sous-usages. Tous les H2 réutilisent tt-section-title ; suppression des styles locaux de titres (capitales, tracking, couleur). Compilation cliente PASS ; navigateur desktop : 1 section et 25 outils dans Liste, 16 groupes par usage, même classe de titre dans les deux vues. Captures /private/tmp/stack-liste-distincte.png et /private/tmp/stack-usages-distincts.png. Aucun déploiement.


### Fiche de contexte : fonction et chevauchements — 6 octobre 2026

La description précède les relations : première phrase complète de longDescription si <=400 caractères, sinon shortDescription, avec fallback explicite. Développement de VFX et rigging à l’affichage. Un seul bloc Chevauchements possibles : une ligne par outil, raison (usage précis commun ou alternative catalogue), limite locale. Les simples voisins de domaine ne sont pas présentés comme chevauchements. Suppression de la liste de tags et de la mise en garde isolée ; tarif compact après les relations. Tokens et CTA global secondaire conservés. Compilation cliente PASS ; navigateur desktop Houdini vérifié (Cinema 4D / alternative, After Effects / effets visuels), navigation vers Cinema 4D vérifiée. Capture /private/tmp/fiche-houdini-clarifiee.png. Mobile et e2e complets non exécutés ; aucune publication ni enrichissement catalogue.

### Allègement du panneau sticky — 6 octobre 2026

Description courte prioritaire si complète, <=240 caractères et sans montant monétaire ; repli conservé vers la description longue. Rapprochements en lignes logo/nom/raison, suppression des cartes imbriquées et réserves répétitives. Actions sur une rangée : CTA global secondaire et retrait par icône avec aria-label/title. Hauteur du panneau limitée au viewport desktop avec défilement interne si nécessaire. Tokens existants réutilisés. Compilation cliente et diff-check PASS ; rendu Figma desktop : hauteur 457 px, bas à 780 dans viewport 844, toutes les actions visibles. Capture /private/tmp/figma-sticky-allege.png. Mobile non contrôlé dans cette passe ; aucune publication.

### En-tête de fiche — 6 octobre 2026

Passe limitée à l’identité : grille logo/texte/fermeture, surtitre et titre sans marges héritées avec écart space-2xs (4 px), fermeture circulaire discrète et cible 44 px. Compilation cliente PASS, diff-check PASS, rendu Figma vérifié à la largeur courante du navigateur. Capture /private/tmp/entete-figma.png. Aucune publication.

### En-tête Ma Stack — logo 52 px (6 octobre 2026)

- Logo du panneau porté de 40 à 52 px avec la taille existante ToolLogo ; colonne adaptée, écart surtitre/titre conservé à 4 px.
- Validation : compilation client Vite réussie, contrôle visuel Figma et dimensions rendues (52 / 166 / 44 px). Capture : `/private/tmp/figma-header-logo52.png`.

### Relations Ma Stack — 6 octobre 2026

- Lignes de chevauchement : padding intérieur sur les quatre côtés, détails secondaires avec token kicker, flèche centrée et discrète.
- Survol avec surface secondaire à 50 %, transition de couleur, focus clavier explicite.
- Compilation client Vite réussie. Rendu au repos vérifié sur Figma ; survol non capturé. Capture : `/private/tmp/figma-overlaps-refined.png`.

### Tarif du panneau Ma Stack — 6 octobre 2026

- Tarif remonté sous l’identité, avant la description, libellé « Tarif public ». Métadonnée et montant séparés visuellement, retour à la ligne possible.
- Suppression des anciennes règles de placement du tarif en bas de panneau.
- Compilation client Vite réussie ; rendu vérifié sur Figma et Adobe Acrobat Pro. Capture : `/private/tmp/acrobat-price-header.png`.

### Cartes et vue télescopique Ma Stack — 6 octobre 2026

- Vue Cartes : cartes d’outils, usage principal et prix court ; suppression du tableau.
- Vue Par usage : navigation à gauche, bulles proportionnelles aux effectifs à droite, exploration usage → outils → panneau existant. Géométrie déterministe, sélection clavier et retour aux usages.
- Composant StackUsageExplorer ; filtres et données de classification existants, aucun enrichissement.
- 74 tests Ma Stack réussis, compilation client réussie, contrôle navigateur sur les 25 outils et parcours 3D → Houdini. Suite e2e adaptée mais non exécutée ; rendu mobile non vérifié.
- Build production complet (prerender et budgets) PASS : `/private/tmp/stack-cards-full-build.log`. Les 16 bulles du stack de contrôle sont circulaires et sans collision graphique. Contrôle TypeScript sans diagnostic remonté par la commande `tsc --noEmit`.
- Dernière correction CSS : identité des cartes alignée en haut même sans prix. Compilation client finale PASS (`/private/tmp/stack-cards-final-client.log`). Captures finales : `/private/tmp/stack-cards.png`, `/private/tmp/stack-telescope-usages.png`.

### Navigation par usage compacte — 6 octobre 2026

- Navigation hiérarchique : domaines → usages du domaine → outils de l’usage. La colonne n’empile plus tous les groupes du stack.
- Fil d’Ariane cliquable ; sélection d’un outil synchronisée avec son domaine et son usage, remontée de niveau ferme le panneau.
- Lignes de navigation resserrées (environ 36 px hors retours à la ligne), compteurs alignés, titre et total de la visualisation sur une seule ligne.
- 74 tests Ma Stack PASS, compilation client PASS. Contrôle navigateur Créer → 3D → Créer → Tous les usages et Calendly. Capture : `/private/tmp/stack-navigation-compacte.png`. Suite e2e adaptée à la profondeur supplémentaire ; non exécutée.
- Build production complet PASS (`/private/tmp/stack-navigation-full-build.log`). Mesure navigateur : six lignes de domaines à 36 px, colonne totale 253 px.

### Télescope — fil d’Ariane intégré, 6 octobre 2026

- Chemin déplacé dans la barre supérieure du télescope, sur une ligne avec défilement horizontal pour les chemins longs. Suppression du titre de niveau répété.
- Format paysage : zone de bulles 4/3, champ intérieur carré pour conserver des cercles. Mesure desktop : module 732 × 595 px (ratio 1,23, proche de la référence), barre 46 px.
- Compilation client Vite PASS et contrôle visuel Créer. Capture : `/private/tmp/telescope-fil-ariane-integre.png`. Pas de publication.

## 2026-10-06 — Télescope : logos et micro mouvements

- Bulles de domaines et d’usages : aperçu de trois logos maximum issus des outils du groupe, nom et nombre total conservés ; logo 40 px pour un outil seul, composant ToolLogo partagé.
- Flottement discret de 2 px, cycles de 9 à 13 secondes décalés ; pause du télescope au survol et au focus, animation désactivée avec prefers-reduced-motion.
- Correction de l’état sélectionné qui était appliqué aux groupes sans outil sélectionné. Proportions et fil d’Ariane intégrés conservés.
- Validation : compilation client Vite PASS, diff sans erreur ; contrôle local des domaines, usages et outils, transformations animées observées dans le navigateur. Capture : /private/tmp/telescope-logos-organique.png. Aucun déploiement.

## 2026-10-06 — Télescope : entrer et ressortir des bulles

- Navigation domaine → usage → outils avec zoom centré sur la bulle choisie ; retour par flèche et fil d’Ariane, dézoom vers la position du parent.
- Cercle parent visible aux niveaux internes ; placement contenu dans ce cercle et dimensions du module constantes. Logos et micro mouvements conservés.
- Vélocité ajustée : sortie 160 ms, révélation 230 ms avec arrivée souple ; flottement sur 7 à 10 secondes. Navigation immédiate en mouvement réduit ; clics concurrents bloqués pendant la transition.
- Validation : build production complet PASS avant les derniers ajustements de placement/vélocité, compilation client finale PASS ; 74 tests Ma Stack PASS ; entrées et retours vérifiés dans le navigateur local. Capture : /private/tmp/telescope-zoom.png. Aucun déploiement.

## 2026-10-06 — Télescope : volume radial des bulles

- À la demande explicite de l’utilisateur et d’après sa référence : dégradé radial diffus neutre, éclairage intérieur et contour fin. Exception au fond sans dégradé limitée aux bulles du télescope.
- Contour très légèrement organique, associé au flottement existant ; pause au survol/focus, mouvement réduit respecté. Le hover conserve le dégradé.
- Petites bulles : logo compact et compteur conservé dans la navigation et le libellé accessible pour éviter un débordement du contenu.
- Validation : compilation client Vite PASS et contrôle visuel local ; capture /private/tmp/telescope-volume-radial.png. Aucun déploiement.

## 2026-10-06 — Télescope : contenu centré dans les bulles

- Logos, nom et compteur rassemblés dans un bloc central avec marges intérieures ; suppression des décalages verticaux individuels des logos.
- Adaptation au diamètre réel par container queries : logos 28/22 px, libellés compacts sous 110 px, compteurs des petites bulles disponibles dans la liste et le nom accessible ; un logo aperçu sous 90 px.
- Validation : compilation client Vite PASS, diff sans erreur ; contrôle visuel et mesure des sept bulles racines (76–252 px), aucun logo ou texte hors de leur boîte. Capture : /private/tmp/telescope-contenu-centre.png. Aucun déploiement.

## 2026-10-06 — Télescope : supprimer les étapes sans choix

- Un domaine comportant un seul usage ouvre directement ses outils ; le fil d’Ariane conserve le contexte sans proposer ce niveau intermédiaire. La flèche revient directement aux domaines.
- Une bulle contenant un seul outil ouvre directement son contexte. Les niveaux comportant plusieurs usages conservent leur navigation.
- Validation : compilation client Vite PASS, diff sans erreur ; parcours IA → ChatGPT/Claude et retour direct vérifiés, puis ouverture directe de Coupler Io depuis Autres usages. Capture : /private/tmp/telescope-acces-direct.png. Aucun déploiement.

## 2026-10-06 — Télescope : barre de navigation fonctionnelle

- Bouton Retour explicite avec chevron et surface neutre ; état désactivé au niveau général et pendant les transitions.
- Chemin central navigable, niveau courant distingué, compteur séparé à droite. Barre compacte intégrée au module.
- Retour depuis une fiche : ferme son contexte en conservant le niveau ; retour suivant : remonte au dernier niveau utile, y compris les domaines à usage unique.
- Validation : compilation client Vite PASS, diff sans erreur ; parcours IA → Claude → Retour aux outils → Retour général vérifié localement. Capture : /private/tmp/telescope-barre-navigation.png. Aucun déploiement.

## 2026-10-06 — Télescope : arbre de navigation contextuel

- Colonne gauche persistante : vue générale, domaines, usages du domaine ouvert, outils de l’usage ouvert. Les autres domaines restent accessibles directement.
- Hiérarchie par indentation, filets et chevrons ; parents ouverts en gras et position actuelle marquée par une surface neutre et aria-current. Comptages et logos partagés conservés.
- Branche active seule dépliée pour limiter la hauteur ; accès directs aux groupes uniques conservés. Actions désactivées pendant le zoom.
- Validation : compilation client Vite PASS, diff sans erreur ; parcours Créer → 3D, outils visibles, changement direct vers IA et retour général vérifiés dans l’aperçu local. Capture : /private/tmp/telescope-navigation-arbre.png. Aucun déploiement.

## 2026-10-06 — Télescope : tarifs publics contextuels

- Compteur de la barre remplacé par Tarifs publics : panneau compact utilisant le Popover partagé, regroupé par domaine à la racine et limité aux outils du niveau exploré.
- Logo, nom, gratuit/freemium/tarif et conditions natives connues ; Non renseigné en l’absence de tarif exploitable. Aucune conversion ou somme ; données catalogue existantes uniquement.
- Les lignes ouvrent le contexte outil ; fermeture sur changement de niveau et avec Échap. Le bouton disparaît pendant la consultation d’un outil, dont le tarif est déjà dans la fiche.
- Validation : compilation client Vite PASS, diff sans erreur ; aperçu racine, tarifs Make/Zapier au niveau Automatisation, fermeture clavier et ouverture de Make depuis le panneau vérifiés localement. Capture : /private/tmp/telescope-tarifs-publics.png. Aucun déploiement.

## 2026-10-06 — Télescope : titre du niveau hors des bulles

- Cercle englobant supprimé ; titre du domaine ou de l’usage visible dans la zone d’exploration, sous la navigation.
- Espace réservé au titre dans la surface existante ; proportions du module et bulles des outils conservées.
- Validation : compilation client Vite PASS, diff sans erreur ; contrôle visuel Assistants généralistes avec ChatGPT/Claude, capture /private/tmp/telescope-titre-visible.png. Aucun déploiement.

## 2026-10-06 — Télescope : onglets de domaines reliés au parcours

- Les onglets supérieurs ouvrent le même niveau que les bulles : domaines à plusieurs usages, accès direct aux outils pour un usage unique, fiche directe pour un outil unique.
- Arbre complet conservé ; Retour et fil d’Ariane permettent de retrouver tous les usages. L’onglet actif suit aussi la navigation interne. Un nouveau clic sur le même domaine remonte depuis son usage.
- Demandes mises en attente pendant le zoom ; vue Cartes toujours filtrée et domaine conservé lors du passage au télescope.
- Validation : compilation client Vite PASS, 74 tests Ma Stack PASS, diff sans erreur. Identité du contenu Automatiser par onglet/bulle vérifiée, retour général, Créer → 3D → onglet Créer et filtre Cartes vérifiés localement. Aucun déploiement.

## 2026-10-06 — Télescope : liens du fil d’Ariane explicites

- Tous les niveaux parents sont des boutons navigables, y compris les domaines à usage unique ; seul le niveau courant reste du texte.
- Soulignement discret et curseur pointeur rendent l’action visible. Navigation temporairement désactivée pendant le zoom.
- Validation : compilation client Vite PASS et parcours 3D → Créer par le fil d’Ariane vérifié localement. Aucun déploiement.

## 2026-10-06 — Télescope : estimation du budget dans les bulles

- Montants mensuels estimés directement dans les bulles des domaines, usages et outils ; total du niveau dans la barre du télescope. Aucune section supplémentaire sur la page.
- Détail dans le panneau existant : équivalent annuel, sous-totaux, tarifs natifs et couverture. Astérisque pour les totaux partiels ; tiret pour un tarif inexploitable. Montants des offres payantes d’entrée, chaque outil compté une seule fois.
- Devises sources séparées ; aucun champ de prix converti utilisé. Tarifs sur devis, à la consommation, ambigus ou sans période exclus. Un niveau gratuit ne rend pas une offre freemium gratuite dans l’estimation.
- Validation : compilation client Vite PASS, TypeScript PASS, 78 tests Ma Stack PASS. Estimation globale et navigation par catégorie vérifiées dans l’aperçu local ; aucune publication.
- Affichage simplifié après retour visuel : une devise par ligne dans les bulles, sans addition ni retour à la ligne au milieu d’un montant. Contrôle visuel global et panneau du budget vérifiés ; capture /private/tmp/telescope-budget-simple.png.

## 2026-10-06 — Télescope : un total approximatif par bulle

- À la demande explicite de l’utilisateur, conversion indicative dans la devise sélectionnée du site et affichage d’un total unique arrondi, précédé de ≈. Le total global et l’équivalent annuel utilisent le même calcul.
- Réutilisation des taux datés du site (2026-08-27), sans modification globale des taux ; hypothèse $ = USD explicitée dans le panneau. Tarifs originaux conservés dans le détail, prix inconnus exclus et total partiel marqué.
- Validation : compilation client Vite et TypeScript PASS, 79 tests Ma Stack PASS. Totaux globaux et par domaine contrôlés dans l’aperçu local. Capture /private/tmp/telescope-budget-total.png. Aucun déploiement.

## 2026-10-06 — Télescope : retrait de la légende sous les bulles

- Suppression de la ligne de légende et de son style dédié à la demande de l’utilisateur. Conditions et couverture restent dans le panneau Budget estimé.
- Validation : compilation client Vite PASS et contrôle local de l’absence de la légende. Aucun déploiement.

## 2026-10-06 — Télescope : aperçu et accès direct aux outils

- Pile compacte sur les bulles : logo partagé, nom et description catalogue limitée à deux lignes ; liste défilante pour les domaines comprenant plusieurs outils.
- Survol avec délai de 180 ms et délai de fermeture permettant de rejoindre la pile ; clic sur une ligne ouvre directement le contexte outil. Clic sur la bulle conserve le zoom et action Explorer disponible dans la pile.
- Flèche bas ouvre la pile et place le focus ; Échap ferme. Le toucher ouvre la pile pour rendre l’accès disponible sans survol.
- Validation : compilation client Vite et TypeScript PASS, diff sans erreur. Parcours clavier vue générale → aperçu Automate → Zapier vérifié dans le navigateur en anglais, avec focus dans la fiche. Capture /private/tmp/telescope-pile-outils.png. Comportement tactile non vérifié sur appareil. Aucun déploiement.

## 2026-10-06 — Ma Stack : cartes compactes alignées sur ToolTrim

- Reprise de la hiérarchie des cartes compactes : logo, nom et usage regroupés ; tarif placé sous le texte et aligné à gauche, suppression de l’espace vide et du tarif flottant à droite.
- Surface fonctionnelle douce, typographie et espacements du design system, flèche discrète et survol neutre. Sélection et focus conservés.
- Validation : compilation client Vite PASS, diff sans erreur et grille anglaise contrôlée dans l’aperçu local. Capture /private/tmp/stack-cards-compactes.png. Aucun déploiement.

## 2026-10-06 — Publication Ma Stack / télescope

- Périmètre : cartes compactes, fiche intégrée, navigation hiérarchique du télescope, aperçus des outils et budgets indicatifs par groupe. Les fichiers de migration catalogue et les copies de travail sont exclus.
- Validation finale : build production complet PASS, TypeScript PASS, 79 tests Ma Stack PASS et 15 tests navigateur Chromium PASS (FR/EN, 390/820/1440 px, stack de 60 outils à 320 px, ajout/retrait/annulation et persistance).
- Tests navigateur adaptés au parcours actuel et à la fin des transitions avant activation clavier.
## 2026-10-08 · Footer statutaire
- Badges visibles et homogènes, un seul lien méthodologie (/methodology redirige vers /transparency).
- Mentions légales : SAS, hébergeur Vercel.
- « Gérer les cookies » (retrait du consentement), bascule FR/EN, ligne de preuve avec nombre d'outils calculé au build (`__CATALOG_TOOLS__`).
- Footer sur grille 12 colonnes, carte « Ma stack » via `src/lib/stackSnapshot.ts` (écrit par CartPage), sélecteur de langue FR | EN.
- Accueil, lots 2 et 3 sans ajout : échelle typo unique, rythme 72/48, rayons, recherche sous le hero, outils non répétés, libellés, accessibilité (0 violation axe), animations sur transform, 69 règles CSS mortes retirées. « La pile » retirée à la demande de Michael.
- Accueil : recherche du site réparée (sigles courts, mots vides, accents, catégories), lot de finitions en tokens, typographie française (displayText), équilibre optique des logos, besoins avec exposant et tags de catégories voisines, « Lequel garder ? » à la place de « Compatible avec », en-têtes de section alignés à gauche, carrousels jusqu'au bord.

### 2026-10-09 — Compatibilité du compilateur API Vercel

Le déploiement de `9c05265` signale TS2550 sur `Object.hasOwn`, malgré le typecheck API local ES2023. Reproduction avec les bibliothèques ES2020 : même erreur. Le contrôle de propriété propre utilise désormais `Object.prototype.hasOwnProperty.call`, avec le même refus des réponses Redis sans champ propre `result`. Vérification ES2020 PASS et 178 tests API avec Redis réel PASS. Le contrôle ES2020 est ajouté à la CI pour couvrir cet écart.

## 2026-10-09 — Galerie produit sourcée pour Newbi

- Ajout de trois visuels produit publiés sur le site officiel Newbi : tableau de bord, éditeur de facture et aperçu de facture.
- Galerie affichée sur la fiche en l'absence de médias catalogue, avec textes alternatifs FR/EN et conservation du ratio complet des captures.
- Sources vérifiées sur newbi.fr ; aucun visuel fabriqué ou capture ToolTrim ajoutée.

## 2026-10-16 : synchronisation GitHub et fiches locales

- Synchronisation de main avec GitHub d4fd0a8ec4 : accueil actuel « Explorer par besoin », catégories voisines, comparatifs et derniers correctifs recherche/soumission.
- Configuration du fetch corrigée pour actualiser origin/main depuis GitHub ; l’ancien réglage ne suivait qu’une branche de travail historique.
- Réintégration des fiches FR/EN ViralSnap et Sprokl dans le catalogue récent, en nofollow.
- Sovkern reste en relecture privée : brouillon local dans .private-previews/sovkern, exclu du catalogue, de l’accueil, des fichiers LLM et des envois Git/Vercel ordinaires. La mise en avant à l’accueil attend la validation éditoriale.
- Les anciennes modifications locales des pages soumission, catégories et de leur CSS sont conservées dans le stash « local work before GitHub main sync 2026-10-15 » ; les versions récentes de GitHub sont utilisées.
- Validation : TypeScript et 23 tests des liens/recherche PASS ; accueil, recherche vers Sovkern et trois fiches contrôlés dans le navigateur ; build production, sitemap, routes, fichiers LLM et budgets PASS (697,7 Mio HTML pour 716 Mio autorisés). Aucun push.

## 2026-10-17 : revue des alternatives de conformité autour de Sovkern

- Revue FR/EN de Vanta, Drata, OneTrust, Didomi et Axeptio : positionnement, prix officiels, notation à cinq critères et alternatives existantes.
- Suppression des estimations de coût Drata non officielles ; distinction Foundation + options / Advanced ; exports Vanta, Drata, OneTrust et Didomi documentés avec leurs limites.
- Axeptio : prix EUR/USD natifs, total annuel distinct des mensualités ; affichages contradictoires d'Extra Small signalés, sans conversion ni quota arbitrairement retenu.
- Séparation des plateformes GRC/confidentialité et des CMP ; aucune route ni lien public vers Sovkern. Sources et décisions : research/reviews/sovkern-neighborhood.json.
- Contrôles de régression ajoutés pour les devis sans montant, les périodes tarifaires et la confidentialité de Sovkern. Publication non demandée : aucun push.
- Correction de la divergence entre note de fiche et note de carte : l'index léger transporte les cinq axes éditoriaux et leur date, sans les textes de preuve. Conservation lors du chargement des résumés. Test reproduit en échec puis passé après correction.
- Validation : 408 tests PASS, TypeScript app PASS, build complet PASS avec contrôles SEO/routage/LLM/Explorer et budgets.
- Cinq routes contrôlées en navigateur ; aperçu Vercel protégé disponible. Création du lien anonyme pour le lot élargi bloquée par le contrôle d'autorisation : accord utilisateur requis, aucune protection désactivée.

## 2026-10-21 — Contrat de profil privé du compte

- API GET/PUT de profil privée : nom facultatif validé, e-mail vérifié et capacité back-office issue exclusivement de l'allowlist serveur. Aucun champ d'identité ou de rôle éditable.
- Hook lié au propriétaire et à la génération de requête, token frais par opération et délai borné ; sortie/changement de compte efface le profil, réponse tardive ignorée, sauvegarde en erreur jamais annoncée réussie.
- RPC service-only dans les tables existantes, verrou propriétaire/session/barrière de suppression ; rollback révoque les appels et conserve noms, identités et stacks. Migration locale `20261021073601_account_profile_settings.sql` générée par CLI.
- Validation ciblée : 102 tests API, 90 tests client/hook/Auth, TypeScript app/API et lint ciblé ; SQL embarqué PostgreSQL 18. Contrôle PostgreSQL 17 par le contrôleur. Aucun changement UI ni opération distante.


## 2026-10-23 — Préparation de recette des comptes

Référence d’architecture alignée sur le compte requis avant le premier ajout, Google/GitHub/e-mail et paramètres. Exemple de configuration avec flags explicites désactivés. Après accord du propriétaire, quatre migrations appliquées au projet Supabase existant, sauvegarde préalable et permissions des sept RPC vérifiées. Recette locale : 50 parcours navigateur, TypeScript complet et SQL/rollback réussis. Déploiement Preview en cours ; OAuth et SMTP réels ne sont pas encore validés.


### Correctif détecté en Preview : imports Node ESM

La première invocation distante des API comptes échouait avant le handler (`ERR_MODULE_NOT_FOUND` sur `_account-auth`). Les imports relatifs des API et de leurs dépendances partagées utilisent maintenant `.js`, conformément aux fonctions existantes. Un test compile ces trois entrées sans bundler puis les importe avec Node natif ; il reproduit l’échec avant correction et passe après. Il est inclus dans la vérification préproduction et sa CI.


### Activation GitHub et reconstruction de configuration

Connexion GitHub réelle confirmée par le propriétaire ; import serveur du nom et de l’avatar vérifié sans exposer les données personnelles. Flag GitHub activé uniquement pour la branche Preview. Ajout d’un signal explicite `TOOLTRIM_FORCE_BUILD=1` au filtre de build pour les reconstructions après changement de configuration seul ; test de régression skip/rebuild. Google reste désactivé.

## 2026-10-16 : publication de Chronokura

- Publication autorisée du brouillon privé Chronokura, en français et en anglais, avec lien officiel dofollow.
- Prix conservé en achat unique de 19,99 €, sans équivalent mensuel ; sources et visuels officiels conservés.
- Publication limitée à Chronokura, depuis origin/main ; autres travaux locaux et Sovkern exclus.
- Validation : 397 tests PASS, TypeScript app PASS, build complet et contrôles SEO/routage/budgets PASS ; recherche et rendu contrôlés dans le navigateur.


## 2026-10-16 — R3/R7 : catalogue public sans lecture Supabase par défaut

- Décision approuvée : servir le JSON versionné sans nouvelle base payante. Gate `VITE_CATALOG_READ_SOURCE=supabase` pour un éventuel retour distant après rebuild ; SDK importé seulement derrière le gate. Build, backoffice, migrations et soumissions conservés.
- Catégories, résumés, fiches, comparatifs et guides locaux ; bundles liés à la fiche courante lors des navigations. Source active documentée dans ARCHITECTURE et statut de la cible Supabase clarifié.
- 34 captures avant/après : 88 Fetch Supabase → zéro requête Supabase, zéro catalogue complet, zéro erreur applicative, choix Ma Stack conservés. JS d'entrée 821 334 → 639 565 octets (−22,13 % sur ce fichier). Index et données catalogue inchangés ; aucune accélération déduite des essais concurrents.
- Validation : 462 tests applicatifs, TypeScript, build/SEO/routage/budgets PASS ; 57 hydratations, huit recherche/source locale et 15 routages PASS. Parité de 18 pages FR/EN (texte/meta/JSON-LD), données et sitemap. Relecture indépendante sans défaut bloquant.
- Régression navigateur ajoutée à la CI : session expirée fictive et vraie navigation SPA sans Supabase. Consentement des recettes normalisé et appels analytics bloqués.
- Validé localement ; publication et recette production à effectuer. Aucun projet distant, clé, email ou paiement modifié.


## 2026-10-17 — R7 : transport compact de l'index navigateur sans perte

- Plugin Vite existant : clés mutualisées au build et restitution du même tableau d'objets. Tous les champs, valeurs nulles/absentes, relations, prix et traductions conservés ; JSON source, SSR et dev inchangés. Tables de transport limitées à l'appel de reconstruction.
- Module réel : 1 421 919 → 1 161 324 octets (−18,33 %) ; gzip9 326 124 → 304 054 (−6,77 %), Brotli5 266 296 → 253 313 (−4,88 %). Micromesure Chromium séparée : aucune hausse du coût d'import observée ; aucun gain de vitesse globale du site annoncé.
- Validation : 463 tests app, 198 Ma Stack (couverture recoupée), 39 contrats SEO, types app/node/API, build et budgets PASS. 13 184 HTML identiques après seuls noms de modules JS normalisés ; trois sources catalogue et sitemap identiques.
- 105 scénarios navigateur PASS : 44 recherche/stack/découverte/routage, quatre Explorer et 57 hydratations. 34 captures : zéro requête Supabase, zéro catalogue complet, zéro erreur applicative ou sélection altérée ; détails toujours en shards.
- Tests Ma Stack alignés sur la publication locale et les interactions actuelles Annuler/Voir ; assertions de stockage et destination conservées. Analytics des recettes isolés. Relecture indépendante sans défaut bloquant.
- Validé localement, publication et recette CDN à effectuer. Ni nouvelle base, dépendance, source éditoriale, fournisseur ni modification de service distant.
## 2026-10-17 : alternatives conformite actualisees

- Vanta, Drata, OneTrust, Didomi et Axeptio : contenus FR/EN, prix officiels, alternatives et notes revus. Sovkern reste hors catalogue public.
- Notes des cartes alignees sur les cinq axes des fiches. Lecture locale par defaut et transport compact de main conserves.

## 2026-10-17 : publication publique de Sovkern

- Publication explicitement demandee de la fiche FR/EN validee en prive : note 3,8/5, prix, alternatives, fonctionnalites et trois visuels officiels conserves.
- Lien officiel do-follow. Integration au catalogue, a la recherche, aux routes prerender, au sitemap et aux fichiers LLM via les generateurs existants. Aucun encart dedie ajoute a l'accueil.

## 2026-10-19 : Kit et parcours de conversion associe

- Fiche Kit FR/EN et pages Prix/Avis/Alternatives : benefices concrets, essai 14 jours sans carte, distinction Free/Creator/Pro, note documentee 4/5, prix annuels USD sans conversion et promotion distincte du renouvellement. Lien affilie conserve.
- Deux visuels produit officiels supplementaires et video officielle Kit de 1 min 27 : lecteur Wistia charge au clic, sans telechargement ni lecture automatique au chargement. Metadonnees VideoObject adaptees au fournisseur. Brevo, MailerLite, Beehiiv et Substack : positionnement et liens canoniques vers Kit ; anciens quotas, prix convertis et gains de temps non sources retires dans ce perimetre.
- Comparatifs Mailchimp–Kit et Kit–GetResponse : guides FR/EN par scenario, etapes de test, sources et liens affilies via le template existant. Aucune promesse de hausse mesuree de conversion, aucun push inclus.

## 2026-10-19 : publication des fiches locales restantes

- Comparaison integrale du catalogue local avec GitHub : seules ViralSnap et Sprokl manquaient au catalogue public. Ajout des deux fiches FR/EN deja redigees, avec liens officiels nofollow et prix natifs documentes.
- Regeneration de l'index de recherche, des routes, du sitemap et des fichiers LLM. Aucun ancien changement d'interface ni chantier catalogue non publie ajoute au lot.

## 2026-10-25 · Réduction des requêtes CDN évitables

- Cache navigateur de 24 h pour les polices et les répertoires de médias publics non versionnés ; conservation des règles existantes pour les assets hashés, les données catalogue et les pages.
- ToolLogo : le secours après 4 secondes vérifie désormais la position réelle avant de forcer un chargement. Les logos hors écran restent différés ; le secours fonctionne au défilement, au redimensionnement et sans IntersectionObserver.
- Régression reproduite avant correction puis 3 tests ciblés PASS. Chrome, composant réel avec observateur normal : 1 requête avant / 0 après pour un logo à 8 000 px après 5 secondes. Chargement au défilement également vérifié avec observateur silencieux ou absent. Les 8 contrôles de correspondance des routes de cache passent.
- Certains fichiers macOS « dataless » bloquent les validations dans le répertoire de travail. Vérification sur une copie temporaire de HEAD avec les corrections : 409 tests, TypeScript app et build production complet PASS, contrôles SEO/routage et budgets inclus. Accueil, catalogue mobile et fiche Notion contrôlés dans Chrome : aucune erreur JS ni débordement horizontal, aucun logo hors écran forcé en eager. Les autres travaux locaux sont conservés ; aucune économie globale chiffrée sans métriques Vercel.
- Validation de publication après report sur origin/main actualisé : 906 tests, TypeScript app et build production complet PASS, contrôles SEO/routage et budgets inclus ; les trois routes Chrome passent également. Seul le correctif CDN, ses tests et cette entrée sont inclus dans le commit de publication.

## 2026-10-25 · Trois choix explicites pour les doublons Ma Stack

- Les deux outils et « Garder les deux » forment trois tuiles de même hauteur sur une ligne, y compris sur téléphone. Le choix commun quitte les liens secondaires ; les noms restent complets, sans boutons imbriqués ni séparateurs « ou ».
- Titre court et contexte d'usage neutre. Palette bleu / pêche retenue par Michael après comparaison de trois accords complémentaires ; duo de logos inclinés et étincelle Iconoir pour une touche visuelle légère, sans fond noir.
- Les actions existantes et leur persistance sont conservées. Test de régression du groupe et de l'ordre des trois actions ; contrôles Chrome FR/EN à 320, 390 et 1440 px, sans chevauchement ni débordement, avec conservation des deux outils ou retrait du premier/second selon le choix.
- Validation finale après intégration des changements récents de main : 915 tests, TypeScript app, contrôle des tokens et build production complet PASS, audits SEO/routage et budgets inclus ; 7 scénarios Chrome FR/EN passent à 320/390/1440 px, avec persistance des trois décisions et absence de chevauchement.
- Report final sur l'avancée concurrente de main (hauteur des lignes de revue et parcours de déconnexion) : 915 tests, TypeScript app, compilation CSS complète et les 7 scénarios Chrome passent à nouveau. Le build production complet ci-dessus a été exécuté avant ce dernier report d'une règle de hauteur indépendante ; les deux changements CSS sont conservés.
## 2026-11-06 · Édition directe des fiches dans le back-office

- Entrée directe sur la fiche réelle, lien profond FR/EN et formulaire historique secondaire. Les brouillons restent en mémoire pour le même compte lors d’une expiration de session ; un autre compte ou une déconnexion explicite efface cette récupération.
- Sauvegarde automatique après une seconde d’inactivité, une requête par fiche, accusés limités au contenu transmis et conservation des saisies plus récentes. Erreurs, conflit et refus d’accès explicités ; retour aux fiches après sauvegarde et revue globale avant publication avec révision conditionnelle.
- Paramètres avancés montés à leur première ouverture, puis conservés. Avec 1 357 outils, le rendu initial passe de 9 906 à 1 696 options dans le test représentatif. Aucun contenu n’est modifié à l’ouverture.
- Revue de récupération : reconnexion du même compte relançant la sauvegarde interrompue, retour à une liste utilisable si la lecture échoue après publication, et conservation des filtres/pages en annulant la revue globale. Régressions ciblées et contrôle TypeScript app vérifiés.
- Validation : 81 tests ciblés, 11 parcours Chromium FR/EN à 390/1440 px, TypeScript app/node/API. Build complet et contrôle de saisie avec vocabulaire complet dans un navigateur laissés à la validation d’intégration ; aucune publication réelle, aucun push ni déploiement.

## 2026-11-16 — Retrait de l’ancien audit de stack

Le back-office n’affiche plus le diagnostic historique. Ses anciens liens ouvrent la vue d’ensemble. Les liens publics historiques redirigent vers Ma Stack. Les écrans, le moteur de l’ancien audit, les fonctions Supabase dédiées et leurs scripts de déploiement ou de recette ont été retirés du dépôt. Les migrations historiques sont conservées. Le retrait en production reste à faire. Après la mise en ligne du back-office, supprimer les cinq fonctions encore déployées sur le projet ToolTrim : `backoffice-diagnostic`, `generate-report`, `seed-diagnostic`, `send-backoffice-alerts` et `process-diagnostic-email-jobs`. Le webhook historique était déjà absent de l’inventaire distant.
