# ToolTrim : to-do

Liste vivante des chantiers et des constats en attente. Mise à jour à chaque
session : on ajoute ce qu'on repère, on coche ce qui est fait (avec la date et
le commit), on ne supprime pas l'historique récent.

Légende : **[décision]** = attend un arbitrage de Michael.

## En cours

- [ ] **[décision]** Trim dans le duel de Ma stack : le geste (ligne de coupe, outil qui tombe, souffle du gain) demande ~800 ms, mais la décision est validée en 180 ms depuis `cc0780e3` (27/10, fluidité, test « settles a pair within 200 ms »). Options : garder 180 ms et jouer le trim après coup sur le budget, ou rallonger à ~800 ms (30/10/2026).
- [x] Design system : 10 cas du site absents de la planche ajoutés au chapitre « À passer en design » de la planche, avec capture (`design-system/cases/`), statut et question à trancher (30/10/2026). Les décisions se prennent dans la planche.
- [x] Design system lot 1 (30/10/2026) : tokens du site en alias des `--tt-*`, typographie trois rôles, appels qui mènent avec étoile filante.
- [x] Design system lot 2 (30/10/2026) : rayons (cartes 16, tuiles 24), focus bleu unique, trait bleu des onglets, puces avec coche, interrupteurs à ressort, liens au trait qui se dessine, départ de Ma stack en encre. Restent : champs, cartes de verdict.
- [ ] P1 E2E `card-system.spec.ts` : 3 tests échouent déjà sur `main` sans le design system (carte média introuvable, capture compacte, bouton « Ouvrir Travailler avec l'IA » absent), vérifié le 30/10/2026 dans un worktree propre. Après le design system, la capture compacte devra être régénérée.
- [ ] P2 E2E `stack-decision-fluidity.spec.ts` : instable sur serveur de dev (1 échec sur 36, cas différent à chaque passe : boutons pas encore désactivés juste après le clic), 30/10/2026.
- [x] Design system lot 3, premier passage (30/10/2026) : « … est de retour. On ne juge pas. » à l'annulation d'un retrait, le compteur de personnes répond « Il faut bien quelqu'un pour payer. » à la limite, souffle du gain derrière le budget allégé.
- [x] Design system lot 3, suite (30/10/2026) : les verbes dans la recherche (« Dans ma stack », « Peut remplacer X », seulement quand c'est sûr), ligne de coupe sous le budget allégé, copie du lien qui se change en coche, gris restants de Ma stack à l'encre, champ du prénom au filet et halo bleus.
- [x] Cas du chapitre « À passer en design » tranchés (30/10/2026) : jauge de coupe sous le budget de Ma stack, carte choisie du duel entourée de bleu (180 ms conservés), « Passer » en bouton gris, Soumettre et Contact au vouvoiement, exception écrite pour le consentement.
- [x] Champs du site (`.tt-form-input`, prénom de Ma stack, recherche) au filet et halo bleu de la planche ; texte indicatif en gris (30/10/2026).
- [ ] P2 Design system : Ma stack garde un bouton principal bleu (« C'est parti ») ; la planche dit encre. À aligner avec le lot 2.
- [x] Ma stack sur le système, du fil d'Ariane au pied de page (30/10/2026) : « Vos usages » en organisme `.tt-usage`, budget, inventaire, découverte et pied de page branchés sur les atomes.
- [ ] P2 (en cours) Design system : remplacer à terme le « pont d'atomes » de Ma stack (règles `!important` en fin de `index.css`) par un markup en classes `.tt-*` et supprimer les couches historiques `mf-*` / `ms-*` / `mu-*` devenues inutiles.
  - [x] 31/10/2026 : en-tête de page, budget, répartition, inventaire, découverte, fil d'Ariane et pied de page écrits en classes `.tt-*` ; 510 règles mortes de plus retirées de `index.css`. Barre de l'inventaire faite le 31/10 (`.tt-toolbar`, `.tt-fchip`, `.tt-select`, `.tt-iconswitch`, aussi dans la planche). Tableau `.tt-board` (décision et usages à gauche, budget à droite, répartition dessous, comme la planche) et premier outil `.tt-starter` faits le 31/10 ; toute la grille `.mf-grid` retirée. Restent : cartes média `ToolCardEditorial`, intérieur historique de la carte de décision (`mf-now`) et de « Vos usages » (`mu-*`).
- [ ] P2 E2E `stack-budget.spec.ts` (FR) : le prix de Claude s'affiche « 17,17 €/mois », le test attend « 17 €/mois ». Vient des prix exacts (`c8335c7e`) ou d'une conversion : vérifier la règle de devise (31/10/2026).
- [ ] P2 E2E `responsive-shell.spec.ts` « Explorer et Ma stack » : la graine écrit encore `tooltrim-ma-stack-mvp-v2`, la page s'ouvre vide ; réécrire sur le magasin personnel (31/10/2026).
- [x] Revue design complète de Ma stack (31/10/2026, design-superpowers, 1280/390, clair/sombre) : corrigés les deux contrastes sous AA (pastille doublons 3,6:1, « Prix renseigné » 4,2:1 → tokens `--tt-overlap-strong`, `--tt-on-color`, `--tt-gain-ink` à 55 %), la décision repliée sur mobile (accordéon retiré, chevrons morts du budget et de la répartition aussi), titres de niveau 2 du budget et de la répartition, barres à 600 ms (`--tt-dur-reveal`), rythme de page unique 40 px (`.tt-page`, `--tt-page-gap`), pied de décision aligné sur mobile.
- [ ] **[décision]** Revue Ma stack n° 5 : « 111 €/mois » apparaît 4 fois (en-tête, budget, aperçu de la décision, inventaire), « renseigné » 3 fois, « Ma stack / Mes outils / Ma stack ». Proposition : en-tête = nombre d'outils seulement, aperçu « Budget estimé » seulement pendant un survol de choix.
- [ ] P2 Revue Ma stack n° 6-7 : réécrire en `.tt-*` l'intérieur de la carte de décision (types prix, formule, sièges, absents de la planche : les y passer d'abord) et de « Vos usages » ; restent 62 classes héritées et 40 `!important`.
- [ ] P3 Revue Ma stack : `--tt-title-l` et `--tt-title-m` identiques (fusionner ou distinguer) ; « Ajouter un outil » à aligner sur la ligne du titre ; vide réservé sous l'échelle d'usage ; deux « Plus tard » à deux places ; le select « Trier » à étendre à toute la pilule.
- [x] ~~P1 Design system, « Vos usages » (31/10/2026) : repasse d'ergonomie dans la planche, pas de style : positionnement, affordance, parcours (« il y a une réelle erreur de parcours »). Les atomes ne bougent pas. Seul module de la planche non validé en l'état ; le site n'en change pas le dessin d'ici là.
- [x] « Vos usages » en partie de cartes, validé et appliqué (31/10/2026) : organisme `.tt-play` du système, composant `StackUsagePlay`, planche (chapitre dédié et gabarit Ma stack). Ancien module `StackUsageReview` retiré. Reste : réécrire les tests E2E de `account-experience.spec.ts` qui visaient l'ancien module (`.mu-card`, `.mu-history`, radios), lancés seulement avec le banc comptes. Ancienne proposition : : une question à la fois, trois réponses (Tous les jours, De temps en temps, Il prend la poussière), piles, rejeu, pause qui ne perd rien. Format validé par Michael : reste un petit module (carte du tableau, environ 400 px).
- [ ] P2 Nettoyage après l'intégration de la partie de cartes (accord de Michael le 31/10/2026 sur 3 niveaux) : le site stocke 5 niveaux d'usage. Correspondance retenue : Tous les jours = 5, De temps en temps = 3, Il prend la poussière = 1, sans perdre les réponses existantes. Ensuite, retirer ce qui n'aura plus d'usage : libellés et icônes des 5 niveaux (`LEVELS` dans `StackUsageReview.tsx`), répliques par niveau, calculs et tests qui lisent 2 et 4, styles `mu-*` de l'ancien module.
- [ ] **[décision]** Propositions dans la planche (04/11/2026, appliquées au site) : la question de formule en rangées de choix `.tt-choice`, la carte Décision au repos (« Rien à trancher », carnet des choix, « Ajouter un outil ») au lieu de disparaître. Accueil de l'en-tête pour tous (« Bonjour 👋 » sans compte), et il compte à part les décisions et les cartes de Vos usages. En-tête complet à revoir (« On reverra le hero »).
- [x] ~~Repasse typo Ma stack (04/11/2026)~~ : remplacée par la refonte du process design du 06/11 (Storybook, `src/ds`). On ne pose plus d'étiquette `planche-validee-*`.
- [ ] P1 Design system, refonte du process (06/11/2026, spec `docs/superpowers/specs/2026-11-06-design-process-design.md`, plan `docs/superpowers/plans/2026-11-06-design-process-plan.md`). Socle en place (Storybook, jetons `src/ds/tokens.css`, CSS Modules, Stylelint, invariants, a11y, captures en CI). Pilote : carte Budget validée par Michael et intégrée à Ma stack, état « économie » et jetons `--tt-space-*` et `--tt-logo-tile` validés le 06/11. Restent :
  - **[décision]** `--tt-gain-ink` (jeton validé) donne moins de 4,5:1 en texte sur la tuile claire : le vert ne peut pas porter de texte. La ligne d'économie l'utilise seulement pour la flèche (4,18:1).
  - Michael : créer le projet Vercel `tooltrim-design` (réglages dans la tâche A8 du plan).
  - [x] Répartition migrée et validée (06/11/2026) : `src/ds/Split`, détail outil par outil dans des domaines qui s'ouvrent, part ouverte qui se détache de l'anneau sur une carte large. Michael : « c'est une box répartition, c'est tout » ; la jauge Gardé / À examiner n'y est plus. Elle reste dans le système (`src/ds/CutGauge`, étiquette `a-valider`) pour la carte Décision.
  - [x] Tableau (06/11/2026, « fais ce que tu as à faire ») : dès 1 400 px, Budget, Vos usages et Décision côte à côte, puis la Répartition sur toute la largeur (version anneau). En dessous, disposition inchangée : à 1 280 px, Vos usages (pas encore migré) casse sur 280 px de large. Le Budget gagne un palier très étroit (4 logos puis « +N »), stories `NarrowCard` à valider. Disposition à reprendre avec la migration du tableau.
  - [x] Grands chiffres en Uncut Sans (06/11/2026, validé) : `displayFigure` (`src/ds/figure.ts`) remplace l'espace fine U+202F par U+2009 dans les seuls chiffres d'affichage sur une ligne (total du Budget, en-tête et cœur de l'anneau de la Répartition).
  - [x] Bleu de marque en sombre (06/11/2026, validé) : jeton `--tt-brand-mark`, identique au bleu en clair, plus clair en sombre (6,09:1 sur la tuile, contre 2,8:1). Il sert aux traits : ciseaux, anneau de focus, onglet actif, ligne choisie. `--tt-brand` ne change pas.
  - [x] Carte Décision migrée à l'identique (06/11/2026, nettoyage) : `src/ds` Decision, Choice, Seats, InvoiceEntry, DecisionRest ; 468 règles mortes retirées (`mf-*`, `mu-*`, `.tt-decision*`, `.tt-choice*`), inventaire par analyse CSS (postcss) et recherche de chaque classe dans le code. Stories `a-valider` (pas encore vues par Michael). Restent dans le cas rare d'une question sans formule ni montant : des rangées `Choice` remplacent les anciens boutons.
  - [x] Vos usages migrée à l'identique (09/11/2026, nettoyage) : `src/ds/UsagePlay` avec ses tests. Corrigé : réponses empilées et piles en lignes sur carte étroite (cassait sous 330 px), question limitée à deux lignes, « De passage 0 » (était « DE PASSAGE0 »). 85 règles `tt-play*` / `tt-usage*` retirées, nouveaux jetons de contour (`--tt-hairline*`, `--tt-card-lift`). Stories `a-valider`.
  - Instabilité notée : `stack-decision-fluidity` « pair choice 0 at 1440 » a échoué une fois sous la charge de cinq fichiers e2e en parallèle, puis 36/36 en relance (`--repeat-each=3`).
  - [x] Tableau migré (09/11/2026, nettoyage) : `src/ds/Board` reçoit ses cartes par emplacement (budget, action, usages, répartition) et choisit sa grille selon sa propre largeur (requêtes de conteneur, plus de `:has()`) ; trois colonnes dès 1 080 px de tableau (≈ 1 400 px d'écran). Carte de démarrage en `src/ds/Starter`. 95 règles retirées (`.mf`, `.tt-board`, `.tt-slot`, `.tt-starter`, `.tt-seat(s)`). Stories `a-valider`.
  - Instabilité notée : `entry-server.accounts.test` a échoué une fois pendant que les e2e tournaient en parallèle, puis 1 022/1 022 deux fois de suite.
  - [x] `scripts/compare-modules.mjs` retiré (09/11/2026) : il comparait le site à l'ancienne planche par des classes qui n'existent plus. Restent à retirer avec la planche : `planche`, `planche:check`.
  - [x] Inventaire migré (09/11/2026, nettoyage) : `src/ds` ToolCard, ToolGroup(s), SectionHead, Section, Toolbar (filtres, tri, affichage, Modifier). Corrigé : sur une liste étroite, le nom était écrasé (« Fig… ») ou perdu ; il garde sa ligne. Étiquettes de statut en encre sur fond teinté (contraste). Code mort retiré de `CartPage` (filtre par domaine animé, compteurs et imports inutilisés). 34 règles retirées. Repères de test stables : `data-tool-id`, `data-amount`, `data-status-tag`, `data-name`, `data-remove`. Le test `pricing-audit` « recorded saving » passe de nouveau. Stories `a-valider`.
  - [x] Découverte migrée (09/11/2026, nettoyage) : `src/ds/MediaCard`, `Section`, `SectionFoot` ; classes des atomes exposées par `src/ds/atoms.ts` pour les liens du routeur. Corrigé : le bouton « + » d'ajout passait sous la capture sur deux cartes sur trois ; un nom long à côté de la catégorie passe à la ligne. 36 règles et 3 sections vides retirées. Stories `a-valider`.
  - [x] Couche molécules et passe typo (09/11/2026, « on doit aller plus loin côté molécule ») : `Button`, `IconButton`, `TextButton` / `linkClass`, `Amount`, `Tag`, `Chip`, chacune avec ses stories (étiquette `a-valider`). Tous les modules s'en servent ; supprimés : 4 liens dupliqués, 3 pastilles au contour, 6 montants écrits à la main, 2 étiquettes, le bouton bascule de la barre, le `Button` de `StackKit` sur Ma stack, les atomes bouton / lien / chiffre / unité. Écarts harmonisés : la taille d'équipe passe en puce (police d'étiquette 14, contour fin, encre une fois choisie) comme les filtres ; l'unité suit son montant du même écart partout ; « Changer » de la formule reste souligné (lien dans une phrase). Audit typographique `npm run audit:typo-ds` sur chaque story, ajouté à la CI : 0 écart sur 61 stories.
  - [x] En-tête de page migré (09/11/2026, nettoyage) : `src/ds/PageHead` (salut, surtitre, titre, chiffres, phrase, faits en étiquettes, action rare), stories « Ma stack / En-tête de page ». `StackPersonalWelcome` calcule les textes et rend le module ; l'action « Explorer autour de ma stack » est un lien au style du bouton (`buttonAttrs`). Règles `.tt-pagehead*` retirées.
  - [ ] P2 E2E périmés vus le 09/11 (hors du lot molécules) : `responsive-shell.spec.ts` « Explorer et Ma stack » (×3) et `ma-stack.spec.ts` amorcent une stack au format version 2 : la page montre l'accueil « Bonjour. » au lieu de la stack ; `card-system.spec.ts` (×4, écrit le 07/09 : bouton « Ouvrir Travailler avec l'IA » de l'ancienne Ma stack, carte Framer de /fr/tools) ; `router-migration.spec.ts` (×12) attend le champ de recherche sur une stack vide, qui montre désormais l'accueil « Bonjour. » ; `stack-usage.spec.ts` vise `.mf-fit` (ancien module, la classe n'existe plus) et `ma-stack.spec.ts` (8 tests du MVP) attend un titre « Ma stack » sur une stack vide, la page affiche « Mes outils ». Les réécrire sur les crochets `data-*`.
  - [x] Typographie « délicate » validée et appliquée (09/11/2026, « c'est trop gras, je veux retrouver de la vraie finesse ») : graisses fines par rôle, Inter partout dans l'interface, interlettrage par rôle. Références visuelles recalculées. L'en-tête de page (« Bonjour », pastilles) garde l'ancienne typo jusqu'à sa migration.
  - [x] Recherche d'ajout migrée (09/11/2026) : `src/ds/ToolSearch` (`SearchField`, rangées de résultats, bouton rond `ink` / `done`), stories « Ma stack / Ajouter un outil » ; 28 règles `ms-search*`, `ms-results`, `ms-icon-action` retirées.
  - [x] Fiche outil migrée (09/11/2026) : panneau `src/ds/Drawer` (Radix Dialog, à droite ou en bas, mode en place pour Storybook), pièces `src/ds/ToolSheet` (en-tête, carte du coût, rangées de réglage et de dépliage, sections, rangées d'outils, pied, éditeur de prix), molécules `Switch`, `Segmented`, `Stepper`, `Field`, mouvement `Collapse` / `ValueChange` (`src/ds/Motion`). Les offres de l'éditeur reprennent la rangée Choix de la question de formule. Retirés : la feuille shadcn de Ma stack, 237 règles `ms-tool-sheet`, `ms-ts-*`, `ms-ce-*`, `ms-switch`, `tt-seg`, `tt-collapse`, `tt-value`, et les composants morts `StackFreemiumPlans`, `StackBudgetBreakdown` et leurs anciennes briques de mouvement.
  - [x] États de Ma stack migrés (09/11/2026) : `src/ds/Notice` (`Notice` tuile ou ligne, `NoticeText`, `NoticeRows`, `StatusMark`, `StatusLine`) pour le compte, la sauvegarde, le stockage et les outils indisponibles ; `src/ds/PageLoading` pour l'arrivée ; `src/ds/Toast` pour la bienvenue ; `DecisionLog` pour le carnet des décisions. 56 règles mortes retirées.
  - [ ] P1 Base saine de Ma stack, dernier morceau : l'accueil d'une stack vide (`StackOnboarding` et `StackStarter`, « Bonjour. », prénom, premiers outils ; `ms-page--start`, classes `so-*`). C'est un parcours entier : brief à valider avant de le reconstruire. `AccountStackStatus` (classes `ac-*`, partagé avec l'espace compte) reste dans l'avis de compte jusqu'à la migration de l'espace compte. Coque commune (barre latérale, fil d'Ariane, pied de page) : plus tard, à part.
  - [x] Travail atomique préparé (09/11/2026) : pages Fondations (Typographie, Couleurs avec contrastes, Espacements, Surfaces, Icônes, États, Mouvement), atomes `tile`, `raised`, `focus`, jetons focus, appui, indisponible, icônes ; 15 anneaux de focus, 30 tailles d'icônes, 5 surfaces de carte ramenés aux jetons. Reste : la story « Page Ma stack ».
  - [ ] **[décision]** Repasse d'identité, contrastes vus sur la page Couleurs : en clair sur la tuile, `--tt-area-2` (ambre) 1,99:1, `--tt-area-4` 2,50:1, `--tt-area-5` 2,52:1, `--tt-area-other` 2,99:1, `--tt-live` 2,42:1, sous les 3:1 demandés à un repère graphique (pastilles de domaine, anneau).
  - [ ] Michael : valider les molécules dans Storybook (Molécules / Boutons, Montant, Étiquette, Puces) avant la repasse d'identité.
  - [x] Bande vide sous les captures de « À découvrir » corrigée (09/11/2026) : atome `src/ds/Cover` (remplit son cadre, reflet au chargement, logo en repli), logique partagée `src/lib/useToolCover.ts` ; `ToolCardImage` garde son rendu sur les autres pages et lit le même hook. Gabarit `src/ds/Page` à la place de `ms-page`, `tt-page`, `ms-board` sur Ma stack : la page visible n'a plus aucune classe de l'ancien système.
  - Ensuite, dans l'ordre : Décision, Vos usages, le tableau (sans hauteurs forcées : la carte Budget laisse un vide sous elle à côté de la Décision), l'inventaire, la découverte. Planche HTML et `planche:check` retirés à la fin de Ma stack.
  - E2E `account-experience.spec.ts` (banc comptes, CI seulement), 30 échecs antérieurs au 06/11, vérifiés sur la CI de `03c84165` : 26 visent l'ancien module Vos usages (`.mu-card`, « Review my use », paires « kept pair », « usage envelope »), « partial stack budget » attend `.ms-all-sum` et « one paid tool » attend `.mf-starter-next`, tous deux retirés par `c055b680` (31/10). Les tests des cartes Budget et Répartition passent. À réécrire sur `StackUsagePlay` et `.tt-starter`.
- [ ] P1 Design system, propositions à soumettre à la planche (31/10/2026) : bento du tableau (ordre budget → décision → usages → répartition), barre de l'inventaire (tri, affichage, Modifier), ajout depuis une carte média, ligne d'humour sous l'échelle d'usage, aperçu « Budget estimé » dans le pied de la décision, résumé des usages, pied de page complet (logo, actions, badges, langue), fiche latérale et menu de compte (déjà dans la planche, à brancher).
- [ ] P3 Design system : la vitrine de micro-animations de la planche garde sa propre inclinaison ; la brancher sur `[data-tt-tilt]` du système.
- [ ] P3 Design system, en dernier : les ciseaux du logo qui font « clic » (prêt dans le système, `.tt-blade`).
- [x] P1 E2E comptes : `full personal state survives new device` (×4) visait `.ms-account`, absent une fois la stack synchronisée ; il vise désormais la pastille « Stack enregistrée » (23/10/2026).
- [ ] **[décision]** Landing Ma stack : confirmer « gratuit, sans carte bancaire » et « supprimez vos données quand vous voulez » comme engagements publics.
- [ ] P2 Onboarding : recompter `src/data/tradeTools.ts` quand les stacks éditoriales changent beaucoup (comptage du 23/10/2026).
- [ ] P2 Exploiter `trade` et `dailyRate` dans les recommandations et la box décision (valeur de l'heure face au prix des offres).
- [ ] P1 E2E Ma stack sur la branche comptes : 8 tests (`mon-stack-v1` parcours vide, `pricing-audit-regressions` ×3, `responsive-shell` ×3, `technical-audit-regressions` onglets) échouent déjà avant la fusion du dashboard. Ils écrivent encore dans les anciennes clés locales (`tooltrim-ma-stack-*-v1`), que le magasin personnel ne lit qu'une fois, ou visent l'ancien en-tête : les réécrire sur `tooltrim-personal-stack-v4:anonymous`.

### Recherche des fiches outils
Briefs : `docs/CLOUD_RESEARCH_BRIEF.md`, `docs/LOCAL_COMPLETION_BRIEF.md`, `docs/PRICE_CHECK_BRIEF.md`.
- [x] 370 dossiers « faits » produits en cloud (25 au 30/09/2026, ~0,19 $/fiche), complétés en local par Sonnet (01/10/2026), prix revérifiés sur pages officielles (02/10/2026) : **environ 350 fiches recherchées en ligne**
- [x] Décisions de Michael appliquées le 02/10/2026 (`5107c24b`) : doublons retirés (tubebody, lottie, apollo, descript), produits arrêtés retirés avec 301 (Avocode, InVision, Twitch Studio, PluralEyes, Premiere Rush, Bots Discord, MagicBrief, Dovetail AI), Newton 3 → Newton 4, Wolters Kluwer en une fiche
- [x] Règle de devise (02/10/2026) : jamais de conversion ; dollars seulement = dollars partout ; les deux = dollars en anglais, euros en français (`pricing.secondaryPrices`)
- [ ] En cours : grilles en dollars pour 25 fiches enregistrées en euros par géolocalisation ; 7 sans grille dollars accessible (GitLens, Gmail, Linktree, Luminar Neo, Motion Array, NordPass, Notion)
- [ ] Prix à vérifier par un humain (navigateur ordinaire) : Arnold, Autodesk Flow Studio, Patreon, Vimeo (compte obligatoire), Billo
- [ ] Prix publiés mais douteux : Rydoo (5 postes minimum), Microsoft Defender (mensuel = annuel), Restream Business, D5 Render (unité Teams), Indy (auto-entrepreneur seulement), Doola, Descript, Superlist, Unity Pro, NetSuite (estimations tierces), Smartsuite (3 sièges minimum), Kajabi
- [x] Crowdfire marqué arrêté (le site annonce sa transformation en média), 5 alternatives ; StreamElements gratuit à vie selon l'éditeur, ancienne offre à 10 $ retirée (20/10).
- [ ] Stripe : commission en pourcentage impossible à saisir dans le schéma v2 ; ajouter un champ de taux (aussi Shopify Payments, aujourd'hui « sur devis »)
- [ ] Devises non gérées : Razorpay (INR), Skribble (CHF), Ownr (CAD)
- [ ] Afficher le champ `tagline` dans le catalogue (aujourd'hui `toolTaglines.ts`) et un badge « racheté / renommé » depuis `lifecycle`
- [ ] n8n : exclu de la recherche automatique (refonte dédiée)
- [ ] 638 outils sans impression Google : non planifiés

### Mesure d'audience et cookies (constat du 19/10/2026)
- Cause du « GA4 vide » depuis le 02/10 (`c7ff058d`) : sans clic sur « Accepter », GA4 reçoit des pings refusés (`gcs=G100`, vérifié en prod). GA4 ne les affiche pas dans ses rapports : ils ne servent qu'à la modélisation, qui exige au moins 1 000 utilisateurs consentants par jour. Seuls les visiteurs qui acceptent apparaissent. Vercel compte tout le monde, sans cookie.
- Le bandeau est discret (bas à droite, non bloquant), son texte est confus (« reçoit des signaux même si vous refusez ») : peu de visiteurs cliquent.
- Mode avancé (pings envoyés à Google avant consentement) fragile au regard de la CNIL : GA4 n'est pas exemptable.
- Code maison complexe : `window.name`, minuteur 60 s, rechargement au refus.
- Le tag `G-DL5MJKQ3JE` envoie aussi vers `G-PQPPPH19MH` (configuré dans l'admin GA) : vérifier quelle propriété on consulte.
- [x] Bandeau remplacé par CookieConsent v3 (open source, auto-hébergé) le 19/10/2026 : barre en bas, Accepter / Refuser au même poids, préférences en pied de page, choix gardé six mois dans le cookie `tooltrim_consent`, anciens choix datés repris. Michael garde le mode avancé de Consent Mode.
- [ ] Vers le 02/11 : comparer dans GA4 les utilisateurs par jour à ceux de Vercel pour mesurer le taux d'acceptation du nouveau bandeau
- [ ] Prendre Vercel Analytics comme compteur du trafic total ; GA4 sert au comportement des visiteurs consentants
- [x] DataFast retiré le 19/10/2026 (ne fonctionnait plus) : script, CSP, politique de confidentialité, tests

### Mesure SEO
- [ ] Entre le 9 et le 23/10/2026 : comparer un nouvel export Search Console non filtré sur les requêtes visées par le commit `9b3f179f` (nordpass pricing, is dependabot free, mongodb atlas prix, motion bro free, lightroom pricing, capture one price, enscape pricing)

## SEO

- [ ] Pages alternatives vides ou hors sujet : 814 outils sans `alternatives` (Freshservice n'en cite aucune, ESLint renvoie vers ACF ou Appsmith). Couvert en partie par la recherche cloud.
- [ ] Pages prix minces : un bloc de tarifs puis « Et maintenant ? ». À enrichir avec la grille complète issue de la recherche.
- [ ] Titres et meta descriptions rédigés des fiches (20/10) : 4 pages × 2 langues par fiche, jetons {price} {verified} {rating}, outils dans `scripts/seo-meta/`, ordre par impressions GSC. toutes les fiches publiées sont faites le 21/10 (1 246 sur 1 247, n8n exclu, chantier dédié ; Magnific garde ses pages présentation et prix rédigées à part, sans titre de page prix). Reste : mesurer le CTR GSC par moitié vers le 11/11, et corriger les fiches listées ci-dessous.
- [x] Prix où la grille semblait contredire le texte (Postman, Sprout Social, ElevenLabs, Octane, Riverside, Udio, Firecrawl, Xero, EmberGen) : relus le 26/12/2026, c'était l'annuel contre le mensuel, désormais écrit « en paiement annuel » ; Xero passé à 27, 59 et 97 $. Reste Reflect, page de prix introuvable.
- [x] WeTransfer relu sur la page officielle le 26/12/2026 : Starter 8 € (7 € en annuel), Ultimate 37 € (30,42 € en annuel).
- [ ] Indicateur « gratuit » : relu le 26/12/2026 avec le code du site ; les outils à mention « Gratuit ou open source » sont bien vus comme gratuits, 17 fiches corrigées d'après les pages officielles. Restent à vérifier (page bloquée ou muette) : Kling, Adobe Express, Bear, Cavalry, Elementor, Genially, Google Slides, Excel, Teams, OneDrive, Power BI, Pro Tools, Pabbly Connect, Relevance AI, Tiime, Typescale, Teleprompter, Tezza, Weezevent, Elements Library, Grokipedia, The Design Futurist, Gumloop, Breezy HR (plan Bootstrap absent de la page de prix).
- [ ] Remove.bg **[décision]** : le 26/12/2026, sa page de prix renvoie vers Canva avec la mention « remove_bg_sunsetting ». Vérifier s'il s'arrête, puis retirer ou rediriger la fiche.
- [ ] Fiches incohérentes : 20 fiches réécrites le 26/12/2026 d'après les sites officiels (Sweep, PayFit, Timber, Claude, SuperDev Pro, Noun Project, Mega HR…). Restent les avantages et « À garder si » génériques des fiches Maxon / Red Giant / Universe (hors Universe), VFX Suite, Webflow, Maxon Autograph et ZBrush pour iPad, et Visily (page de prix illisible).
- [ ] Doublons **[décision]** : proposition du 26/12/2026, garder `gsap`, `rankmath`, `surferseo` ; retirer `greensock`, `rank-math`, `surfer-ai`, et `pixco` (domaine en parking). Contrôle par adresse de site : pas d'autre doublon publié.
- [ ] Cudekai et EssayTone **[décision]** (20/10) : keepIf vise l'« humanisation » de textes IA pour des rendus académiques et les avantages vantent le contournement de Turnitin et GPTZero. Angle à revoir ou fiche à retirer ; les metas rédigées restent neutres et signalent le risque.
- [ ] 689 `seo.metaDescription` rédigées mais jamais utilisées (français seulement, qualité inégale) **[décision]** : les brancher, les réécrire ou les supprimer
- [x] Pilote des pages par intention (02/10/2026) : 5 comparatifs sous /guide/ (plugins After Effects, gestion de projet freelance, second cerveau, moteurs de rendu 3D avec angle IA, hébergement cloud), classés sur la note ToolTrim, prix réels sans conversion, encadré « L'avis ToolTrim ». Config `src/data/bestOfGuides.json`
- [ ] Pages par intention : mesurer les impressions 3 à 4 semaines après la mise en ligne, puis élargir à 20-30 pages (temps réel pour l'architecture, facturation à rattacher au guide existant, notes avec Evernote/OneNote une fois au catalogue)
- [ ] Slugs français dans les URL anglaises des catégories (`/en/category/gestion-projet`), à traiter avec les pages par intention (301)
- [ ] `x-default` des pages piliers persona pointe vers le français, contraire à « anglais d'abord »
- [ ] Maillage vers les sous-pages prix et alternatives depuis fiches, comparatifs et catégories
- [x] Audit guides et stacks (19/10/2026, HTML servi à Googlebot + GSC du 18/07 au 17/10) : stacks 1 clic / 350 impressions, guides 20 clics / 5 500 impressions. Livré le 19/10 (branche `seo/guides-stacks-2026-10`) :
  - Maillage : bloc « Stacks » sur la fiche outil (212 stacks sur 212 liées depuis au moins une fiche, `src/data/tool_stacks_index.json`), « Les guides pour choisir » sur 182 stacks, « Les stacks qui les utilisent » sur les guides, « Autres stacks » choisies par outils partagés (stacks sans lien entrant venant d'une autre stack : 188 → 20).
  - Données structurées au prérendu : BreadcrumbList et ItemList sur les 424 stacks, les 5 comparatifs « meilleurs outils » et les 10 piliers persona.
  - Titres des stacks (`src/lib/stackSeo.ts`, partagé prérendu/client) : « Stack X : meilleurs outils et budget 2026 » / « X stack: best tools and budget (2026) » ; descriptions FR sans la phrase de remplissage (> 160 car. : 171 → 38) ; H1 complet quand l'accroche éditoriale n'est qu'un profil ; sigles corrigés (« Stack RH », « Stack IA »).
  - 456 rôles d'outils restés en français dans les pages anglaises traduits.
  - 20 guides anglais renommés avec slug anglais, 301 dans les deux langues (`vercel.json`), tables FR/EN des trois fichiers à jour.
  - Guide Loom : prix revérifiés le 19/10 (Business + AI à 24 $/mois en mensuel), titre et description sur « loom pricing », « is loom free » ; guide court Loom relié au guide complet (FR et EN). Pas de cannibalisation avec `/tool/loom/pricing`, absente de ces requêtes.
  - Guide alternatives Notion : liens vers les fiches Obsidian, Logseq, Notion.
  - `/ma-stack` et `/my-stack` en noindex, follow.
  - 96 emplacements de stacks pointaient vers 27 fiches retirées le 02/10 (`descript`, `topaz-video`, `capcut-ai`…), affichées en slug brut sans lien : 79 remplacés par la fiche de destination de la 301, 17 retirés car l'outil cible était déjà dans la stack ; un HubSpot en double retiré.
  - Index guides ↔ outils : les articles anglais à slug français qui redirigent ne sont plus liés.
- [ ] Mesurer l'effet sur GSC entre le 9 et le 23/11/2026 : impressions des stacks (base 350 sur 3 mois), position du guide Loom (base 48-54), « notion alternative freelancer » (base 6).
- [ ] Slugs anglais des stacks (136 URL `/en/stacks/` à slug français) : reporté le 19/10. Coût élevé (20 constructions d'URL, routage, hreflang, sitemap, ~270 redirections), slugs générés trop génériques (`/en/stacks/seo`), et le seul slug visible (`consultant-seo-editorial`, pos. 9) y perdrait. À rouvrir si les titres ne suffisent pas.
- [ ] **[décision]** Guides courts sur la même intention que des guides complets : `pourquoi-payer-loom` / `why-pay-for-loom` (180 à 290 mots) contre `loom-prix-alternatives`, `canva-pro-rentable` (250 mots). Fusionner en 301 ou étoffer.
- [ ] Guides sans aucune fiche liée : `stack-minimaliste-freelance-2026`, `auditer-stack-saas-45-minutes`, `stack-redactrice-freelance`, les portraits. Ajouter `toolId`/tags ou des liens dans le texte.
- [ ] Guides datés par leur titre : `claude-opus-4-6-guide-complet-freelances` (slug EN déjà neutre : `claude-opus-guide-freelancers`), `claude-sonnet-4-6-vs-...-fevrier-2026`.
- [ ] Table `posts` de Supabase : porte encore les anciens slugs anglais des 20 guides renommés et l'ancien texte du guide Loom. Sans effet tant que `VITE_CATALOG_READ_SOURCE` n'est pas `supabase` (vérifié en production le 19/10 : aucun appel), à réinjecter avant de le rebrancher.
- [ ] Anytype, Capacities et Tana cités dans le guide alternatives Notion mais absents du catalogue.

### Audit SEO du site complet (19/10/2026, 4 agents : CTR, technique, maillage, contenu)
Base saine (397 URL live : 200, canonical, H1, hreflang réciproque, JSON-LD valide). Les pertes viennent des prix affichés, des gabarits de titre et du maillage. Attention : la fenêtre GSC (18/07-17/10) est surtout antérieure au gabarit du 25/09, à relire sur 26/09-23/10.
- [x] **P0 Prix faux servis à Google** (19/10) : 42 surcharges `seo.*` contraires à la grille retirées (ZBrush, Cinema 4D, Maxon One, Redshift, Red Giant en € pour des plans en $ ; GitLens « $10 » contre 8 €), le gabarit les remplace ; garde-fou `src/test/seo/seoOverridePrices.spec.ts` ; FAQ Maxon en devise du plan (`toolFaq.ts`) ; Logic Pro : grille vérifiée sur apple.com (199,99 $ achat unique, Apple Creator Studio 12,99 $/mois) ; Jest : open source MIT, plus de « Paid plan » ; licence unique lue sur le plan de référence (TouchDesigner « $600 one-time »).
- [x] « Gratuit » réservé aux cas confirmés (`hasConfirmedFreeTier`, `isPlaceholderPricingText` dans `src/lib/pricing.ts`) : titres, descriptions, FAQ visible, FAQ JSON-LD du prérendu et bloc tarifs n'utilisent plus les textes génériques (« Gratuit ou open source selon usage » ×104…) ; « Prix vérifié par ToolTrim » seulement avec une date de vérification.
- [x] 66 fiches à prix générique « N €/mois pour version Pro » / « Version payante disponible » (Salesforce « 15 € »…) : prix et phrases de prix retirés (19/10), puis recherche sur pages officielles (20/10) : 37 grilles vérifiées, 16 « sur devis », 2 arrêtés (ResponseTap, BoomPop), 5 en texte seul (Ownr en CAD, Razorpay à la commission, MASV au Go, Moosend devise non lue, Katana). Restent sans prix : Pipedrive (page bloquée par Cloudflare), Omniconvert (calculateur), vcita (deux prix contradictoires sur la page), Leadflow et Liquid Web Partner (identité de la fiche à vérifier), Crowdfire (pivot, décision en attente).
- [x] MongoDB Atlas (20/10) : grille officielle ; le 8 $/mois de Flex est le calcul publié par MongoDB sur 30 jours, dit comme tel, plafond 30 $/mois.
- [x] **P0 NordPass** (20/10) : grille officielle relevée (Premium 1,39 €/$ par mois en tarif promotionnel sur 2 ans payés d'avance, renouvellement non affiché, signalé en mise en garde), offre gratuite décrite ; plus de « ne publie pas de grille ».
- [x] **Magnific** (20/10) : la page officielle (« Magnific, formerly Freepik ») n'affiche que des euros : Premium 12 €/mois en annuel ou 16 € en mensuel, Premium+ 27/36 €, Pro Starter 66/88 € HT, facturation en crédits. L'ancienne grille en $ avec « offre de lancement à 7,25 $ » était fausse. Fiche réécrite (ex-Freepik, coût en crédits par action, MCP/ComfyUI/API), titre et meta dédiés, FAQ prix « dépend-il de l'usage ? ». Le doublon masqué `magnific-ai` (redirigé en 308) sortait encore dans le pilote prix et dans les alternatives de Krea, Figma Weave et Topaz Gigapixel : repointé vers `magnific`.
- [ ] Magnific : aucun prix en dollars vérifié (pas de sélecteur de devise) ; offre gratuite citée par des sites tiers (environ 20 images par jour) absente de la grille officielle, à confirmer depuis un compte gratuit ; palier Pro Starter 4 M de crédits non relevé ; onglet Équipes non relevé.
- [x] P1 Gabarit `toolSeo.ts` (19/10) : prix exact sans arrondi, licence unique avec son prix, descriptions plafonnées à 155 car. (variantes sans extrait puis sans plan, jamais de mot coupé), plus de parenthèses imbriquées dans le nom du plan. Le titre de fiche donnait déjà le prix quand il est connu.
- [x] P1 BreadcrumbList des fiches : slug public de la catégorie au lieu de l'id (19/10). Reste ouvert : fil d'Ariane visible non rendu au prérendu.
- [x] P1 Alternatives hors sujet (19/10) : la cause était la donnée, pas le tri. 53 outils de dev partageaient le besoin et le groupe de substitution fourre-tout `nocode-web` (Jest, ESLint, Postman, Strapi, ACF…) ; reclassés en 14 groupes réels (`code-testing`, `api-client`, `headless-cms`, `wordpress-building`…). Leur catégorie reste `nocode-web`, à revoir.
- [x] P2 Pilote sous-pages prix (20/10) : 20 fiches (`PRICING_DETAIL_PILOT`, `src/lib/toolPricingDetail.ts`) reçoivent une phrase-réponse, un coût par sièges calculé sur le prix publié et une FAQ tarifaire (FAQPage au prérendu), tirés de la grille vérifiée seulement. Mesurer avant d'étendre.
- [x] P2 `/explorer/around/*` en noindex, follow et hors sitemap (20/10).
- [x] P2 Catégories en noindex, follow (`CATEGORY_PAGES_INDEXED = false`, `src/lib/categorySeo.ts`, 20/10). Refonte à faire pour celles qui porteront un « meilleurs outils » (slugs EN, critères, top 5).
- [ ] P2 Alternatives : noindex sous 3 alternatives de même fonction ; ajouter tableau et « pourquoi partir de X ». Outils absents cités par toute la SERP : Proton Pass, Keeper, AEJuice, Wouter, Auth0, Kinde.
- [ ] P2 Maillage : fait le 20/10 pour les sous-pages prix et alternatives (liens vers les mêmes sous-pages des 5 premières alternatives, ancre « X pricing ») ; reste : guides persona orphelins et absents de `/guides` ; 96 pages inatteignables (9 outils B2B liés seulement par des catégories en noindex) ; 917 pages à plus de 3 clics.
- [x] P2 `llms-full.txt` : ne liste plus que les outils du sitemap (1 245 au lieu de 1 354, 218 URL non canoniques retirées), 20/10.
- [ ] P3 Comparatifs (médiane 361 mots, prix du 13/03, 1 FAQ) : prix depuis `pricing_v5`, tableau, 4 à 6 FAQ, liens depuis les deux fiches. `lastmod` du sitemap = date du build sur 13 090 URL. CSS 1,09 Mo et JS 661 Ko bruts.
- [ ] P3 Pages « meilleurs outils » : gestionnaires de mots de passe publiée le 20/10 (NordPass, 1Password, Bitwarden, Dashlane, LastPass ; Bitwarden et LastPass sans note ToolTrim, à noter sur preuve). Proton Pass et Keeper ajoutés le 20/10 (grilles officielles $ et €, sans note ToolTrim faute de preuve d'usage). Éditeurs RAW, sites portfolio et sculpture 3D publiées le 20/10. Suivantes : plugins Premiere/color grading, nettoyage audio IA, extensions VS Code, upscalers IA, projection mapping, authentification SaaS (FR).

## Données du catalogue

- [ ] **Prix en dollars affichés en euros (2 oct.)** : 143 fiches sans plan attesté ont un texte tarifaire en dollars seulement, mais leur prix vit dans `compare_price_monthly_eur`, tantôt recopié tel quel (3ds Max 149, Apollo 49, Albato 15), tantôt converti (AdCreative 18,19 pour 21 $, AutoCAD 190,53 pour 235 $). Servi : « 149 € » en FR. Le code n'a pas le droit de deviner la devise (règle « que l'attesté », pas d'heuristique). Correction = donnée : 141 n'ont pas de dossier de recherche, liste dans `research/batches/devise-usd-sans-plan-2026-10-02.txt`. Décision du 2 oct. : recherche lancée, limitée aux 36 fiches qui ont des impressions (1 563 au total ; les 105 sans impression ne sont pas planifiées, comme pour le chantier cloud). Liste triée par impressions dans le fichier ci-dessus. Lot 1 fait (2 oct.) : 12 fiches fusionnées, prix attestés en dollars sur la page officielle (TubeBuddy, LottieFiles, Landingi, Maya, Readymag, Youform, 17hats, Balsamiq, Base44, BlueInk, Fathom, FlowMapp). Retenues, dossiers écrits mais non fusionnés : Squarespace et PhantomBuster (seule la grille euros lisible depuis un accès européen, grille US à vérifier depuis les États-Unis), Nuke (dollars tirés de la presse, la page officielle n'affichait que 449 €/an). Maya Indie : prix non relevé (page 403), le texte ne dit plus « sans prix public ». Lot 2 fait (7 oct.) : 17 fiches fusionnées en dollars (Loom, Cal.com, Vmake, Grok, Hex, Fillout, Marmoset Toolbag, Manifest AI, Superwhisper, Gemini, TimeCamp, Typefully, Notionlytics, SuiteDash, Dubsado, ChartMogul, Superhuman). Retenues : Shield (arrêté en mai 2026 ; doublon probable avec la fiche `shield`, à déprécier), Process Street et Sweep (page officielle passée sur devis uniquement), Pabbly Connect (grille en roupies, devise INR non gérée par le site). Les 36 fiches avec impressions sont traitées. Fait côté code : le bloc tarifs et le titre utilisent le même calcul sans conversion (le titre disait « €149 » sous un bloc « $149 »).

- [ ] Vérifier les URL officielles des 1 177 outils : domaines parqués, redirections, 404, annonces de fermeture (script local, léger)
- [ ] TrueCoach et Surfer AI pointent vers un domaine parqué (truecoach.com, surferai.com) : trouver la bonne adresse
- [ ] Concurrents manquants au catalogue : Jira Service Management, TOPdesk, GLPI (face à Freshservice), Biome, Oxlint (face à ESLint). La recherche cloud en listera d'autres (`missingAlternatives`).
- [ ] 57 couvertures inutilisables (vérification Cloudflare, domaine parqué, page vide) passées sur la tuile logo : récupérer l'image de partage officielle ou refaire la capture
- [ ] `compare_plan_kind` a une trentaine de valeurs pour une dizaine de réalités (`seat`, `per_user`, `paid_per_seat`…) : remplacer par la liste fermée du schéma v2
- [ ] `relevantFor` est en texte libre (des centaines de variantes) et `personas` mélange deux taxonomies : ramener à une cible parmi THEO, SOFIA, MARC, ALIX, CLAIRE
- [ ] Autres outils peut-être mal rangés : Sellsy (CRM ou finance), Pterocos, Upwork (communication), Relume
- [ ] 38 budgets de stacks sous-estimés
- [ ] Streamelements et TikTok : l'affirmation « gratuit uniquement » contredit la fiche
- [ ] n8n : fiche très demandée, refonte en cours (voir mémoire n8n)
- [ ] Réinjection Supabase au retour du service : liste dans `docs/SUPABASE_REPRISE.md`

## Catalogue et interface

- [ ] **Fiche outil, refonte UX (2 oct.)** : le contenu sert à choisir avant l'achat, la sidebar à explorer (décision de Michael), le tout simple et lisible. Ordre du contenu : médias, À propos, avantages/inconvénients, quand ça a du sens, prix, alternatives, avis, approfondir, FAQ, guides ; en-tête à deux actions (« Visiter le site », « Ajouter à ma stack ») ; au défilement, l'en-tête ne se replie plus (saut de page, blanc avant les onglets) : navigation locale calée sur apple.com (mesures du 2 oct. dans le commentaire CSS) : apparaît en glissant dès 769 px quand les boutons de l'en-tête sortent de l'écran, verre dépoli, logo + nom cliquables, liens 12 px avec la page courante en bleu ToolTrim, « Ajouter à ma stack » en lien, un seul petit bouton « Visiter » ; les onglets restent dans le contenu (essai « barre toujours présente » refusé) ; barre d'action mobile en lecture. Sidebar dès 1 024 px : encart de notation, « Explorer autour de… », 3 outils « Souvent utilisé avec » d'autres domaines, partage/signalement en pied. Données : `npm run gen:tool-explore` (src/data/toolExplore, à relancer quand les stacks changent ; 327 outils couverts, les autres n'ont que le bouton Explorer). Refusés : bande récap en tête, sommaire à droite, sidebar trop chargée (stacks, domaines). Tarifs en colonnes (nom, prix + condition, apports ; repère « Prix retenu par ToolTrim » ; un seul lien « Tarifs officiels » + date en pied, info-bulle du titre retirée ; au-delà de 4 plans la colonne suivante dépasse pour inviter à faire défiler). Fraîcheur (2 oct., non poussé) : apparitions douces au défilement (sections, jauge de note) et couleur d'accent tirée du logo (`npm run gen:tool-accents`, 946 outils sur 1 348, les logos noirs ou gris restent neutres) sur le cadre du logo, les onglets actifs, les intitulés de section et le plan de référence. Séparateurs retirés : trait vertical de la colonne de droite, trait au-dessus de Partager/Signaler, cadre haut/bas de « À propos ». Pas encore poussé. À suivre : devise des fiches sans plan attesté (voir ci-dessous) ; défilement des plans à la souris peu naturel au-delà de 4 plans (flèches ?) ; exploration absente en mobile/tablette ; « Task management » en anglais sur une fiche FR ; catégorie « Organisation » non traduite en EN.
- [ ] **À vérifier : devise des cartes en anglais.** `tools_index.json` ne porte pas la devise native : sur une page EN, une carte d'outil tarifé en dollars (Notion, Obsidian) semble afficher l'euro. Vérifier le servi avant de corriger.

- [x] Fiche outil responsive (02/10/2026) : deux colonnes dès 1 181 px quand la barre latérale est réduite, vide de 134 px sous « Tarifs » en mobile supprimé, accord « 1 outil », icônes de la section IA alignées, FAQ avec repère + / −, cartes « Pour qui » adoucies
- [ ] Fiche mobile très longue (~11 300 px) : replier les sections secondaires (« Ce que comprend », « Résumé »), masquer « Les outils de X » quand il n'y a qu'un élément
- [ ] Fiche mobile : flèches ‹ › du carrousel d'alternatives inutiles au doigt (garder points et glissement)
- [ ] Fiche entre 1 181 et 1 350 px, barre dépliée : une colonne de ~970 px, limiter la largeur de lecture
- [x] Page Outils responsive (02/10/2026) : étiquettes techniques retirées des filtres, « À la une » et « Les plus recherchés » en 3 colonnes dès 860 px sinon carrousel, titre contextuel (« Création · 341 outils ») sans doublon, « Voir N outils » dans le panneau de filtres, fond de la barre collée réparé en mobile, cibles tactiles 40-44 px
- [ ] Page Outils : libellés d'usage encore en anglais dans l'interface française (« Creator Workflow », « Video Creation ») : traduire la taxonomie des tags fonctionnels
- [ ] Page Outils mobile : le catalogue complet n'arrive qu'après six étagères (~3 200 px) ; ajouter un raccourci « Tout le catalogue » sous les pastilles
- [ ] Page Outils mobile : la deuxième colonne des étagères coupe les noms en plein mot ; colonnes plus larges ou une seule colonne
- [x] US-NAV-01 navigation (02/10/2026) : barre du haut qui se replie au scroll, recherche toujours accessible et ⌘K branché, menu mobile à niveaux (préférences et « Soumettre » enfin accessibles en mobile), colonne réduite avec libellés, dépliable par-dessus le contenu de 641 à 1 180 px, « déplier » au survol (visible en tactile), pictos revus (grille, paquets, colonnes, ampoule, symbole de devise), infobulle qui passait sous le contenu corrigée
- [x] US-NAV-01 suite (02/10/2026) : « ‹ Parent » à la place du logo en mobile sur les pages profondes, onglets de fiche collants en mobile, barre du haut mobile réduite à deux zones (repère, trois actions identiques), mode sombre vérifié
- [ ] Accroches de 2 ou 3 mots : 92 outils sur 1 177 (le champ `editorial.tagline` de la recherche les apportera)
- [ ] Besoins « IA » et « Admin & Finance » ajoutés au catalogue sans validation explicite **[décision]** : les garder ?
- [ ] Pages catégorie d'un besoin à une seule catégorie (Content Creation, Automation, Analytics, AI) : la rangée de pilules est vide, seul le bouton Filtres reste
- [ ] Emplacements sponsorisés prêts (`catalogPlacements.ts`) mais aucun partenaire : à activer au premier contrat, avec l'étiquette « Sponsorisé »

## Technique

- [ ] P2 Explorer : en mode « legacy », `getLegacyRelation` (src/lib/toolExploration.ts) appelle « Extension de X » tout outil de la même suite (ex. Illustrator affiché comme extension de Lightroom). Les recommandations de Ma stack relabellisent déjà en « Même suite que X » ; corriger la règle à la source pour Explorer.

- [x] Poids du build (02/10/2026) : les deux logos étaient recopiés en data URI cinq fois par page (limite d'intégration de Vite) ; servis en fichiers : HTML 931 → 726 Mo, build 1 042 → 837 Mo. Le CSS du shell, lui, était déjà mutualisé
- [x] Test `alternativesCoverage.spec.ts` réparé le 02/10/2026 : 138 effets Maxon (Universe, Red Giant) classés par famille avec alternatives entre eux (`scripts/classify-maxon-effects.mjs`), 317 → 175 fiches sans voisin

- [ ] 4 erreurs TypeScript préexistantes dans `ToolDetailPage.tsx` (ToolSummary contre Tool, `category` possiblement indéfini)
- [ ] 7 erreurs TypeScript préexistantes dans `HomePageV2.tsx`
- [ ] Budget de fichiers du build à 12 900 : les variantes de CSS critique des pages catégorie en consomment une vingtaine
- [ ] Contenu des pages piliers persona dupliqué entre `PersonaPillarPage.tsx` et `vite.config.ts`
- [ ] Dépôt local déplacé le 20/10/2026 vers `/Users/mike/toolstack-wizard-clean` : iCloud avait vidé (dataless) des fichiers et objets git de l'ancien dossier `~/Documents/toolstack-wizard-clean`, ce qui figeait git et les builds. Ne plus travailler dans `~/Documents`. À reconstituer : 3 fichiers du skill `.claude/skills/seo-brief-generator` (`README.md`, `reference/voice-tone.md`, `reference/brand-positioning.md`) et les skills `.agents/skills` (réinstallables via `skills-lock.json`)

## Fait récemment

- 25/09/2026 `9b3f179f` : titres et descriptions des fiches unifiés (`toolSeo.ts`), titres des pages prix qui répondent, H1 des sous-pages
- 25/09/2026 `82b0ee6c` : pages catégorie alignées sur /tools, index A à Z, noindex des catégories minces, 57 couvertures bloquées
- 25/09/2026 `511c528b` : catalogue /tools (besoins, filtres, sponsoring), barres de filtres sur une ligne, 7 recatégorisations, 5 URL réparées

## Ma stack tableau de bord, revue design (22 oct. 2026)
- [x] P0 mode sombre illisible (titre, montant, carte décision claire sur texte blanc) : la page définissait ses couleurs en dur (`--ap-*`, `#fff`). Tout passe sur les jetons du site ; carte décision encre en clair, surface relevée en sombre.
- [x] P1 gate des jetons : couleurs et rayons littéraux du bloc remplacés (index.css 114 couleurs, 200 rayons, sous la référence ; TSX 12).
- [x] P1 bilan sans boîtes vides : lignes de grille au contenu, verdict du prix en bas de carte, « Ensuite / Puis » en rangées compactes.
- [x] P2 CSS Ma stack réécrit en un seul passage (1 080 → 353 lignes, classes mortes retirées). Direction « Temps d'écran » : fond gris froid, cartes blanches, couleur des domaines sur les puces, la liste et la barre de prix ; carte décision teintée de la marque de l'outil ; orange = doublon, vert = réglé. 23 e2e Ma stack verts.
- [ ] P3 pastille orange des recoupements sur les puces de la carte : sans légende en vue « Domaines ».
- [x] P1 bilan en bento à quatre blocs (22 oct.) : coût par outil, décision du moment en couleur de marque (plus de bloc noir), équilibre par domaine en radar (échelle racine carrée), « À suivre ». La suite n'est plus fondue dans la carte décision.
- [ ] P2 donnée : le domaine « Autres usages » porte 82 % du budget de la stack test (Workable, SysAid). Le radar le montre honnêtement, mais ce fourre-tout rend l'équilibre peu parlant ; ranger ces outils dans un vrai domaine (RH, support IT) dans le catalogue.

## Accueil, « Explorer par besoin » (29 oct. 2026)
- [x] Grille qui flottait (colonnes de 720 px pour 350 px de texte en 1920, 2 692 px d'une seule colonne en 820) : 2 colonnes dès 700 px, 3 dès 1600 px, sans fond ni boîte (tuiles et 4 colonnes jugées trop lourdes), un seul écart entre besoins en largeur et en hauteur, en-têtes alignés avec flèche au bord droit, étiquettes sur une ligne, carrousel sur téléphone (2 114 → 250 px de haut).
- [ ] `e2e/responsive-shell.spec.ts` « Explorer et Ma stack gardent leur axe responsive » échoue déjà sur main (cherche `.ms-top h1`, absent de la Ma stack actuelle) : remettre le test à jour.

## Ma stack en tableau de bord (7 oct. 2026)
- Ordre validé (parcours) : hero inchangé, puis Recoupements (ce que je peux simplifier), puis Budget (anneau par domaine ou par outil, zoom local par domaine) puis Mes outils. Fil conducteur : combien je paie, et combien je paie en double. La question freemium se pose une fois (bandeau après le hero, fenêtre « Lesquels payez-vous ? », mémorisée par outil) ; les recoupements sont chiffrés (« ≈ X €/mois en double ») et triés par montant. Bandeau de bulles retiré. Commits locaux non poussés.
- E2E `catalogue refresh updates the same saved selection` échoue : il attend le prix Supabase sur la carte, or la carte lit désormais `nativePrices` attestés. Réécrire le test (constat, pas encore fait).
- Fait (7 oct.) : composants morts supprimés (`StackToolInspector`, `StackTelescope`, `StackUsageExplorer`, `StackBubblePeek`, `StackAreaBoard`, `StackAccountDialog`, `StackNeedsManagerDialog`, `StackSaveMenu`, `lib/stackBudget.ts` et son test) ; `AREA_COLORS` et `Territory` dans `lib/stackAreas.ts` ; 386 règles CSS `ms-` mortes retirées. Reste à voir : `useStackAccount` n'a peut-être plus d'appelant.
- CHANGELOG_AI à compléter pour toute la série Ma stack avant le push.

## Ma stack, recul produit (7 oct. 2026)
Constats :
- Seul `add_to_stack` est mesuré : on ne sait pas si la page est vue, si la feuille outil s'ouvre, si « Comparer » est cliqué, si la question freemium reçoit une réponse.
- Prix attestés (`nativePrices`) sur 375 outils sur 1 348 (28 %) : beaucoup de « Tarif non relevé », donc coût et « payé en double » partiels.
- Le coût suppose l'offre d'entrée, une place : faux pour une équipe ou un plan supérieur ; « payé en double » est un plafond.
- La boucle s'arrête à « Comparer » : rien pour dire « je remplace X par Y » ni voir l'économie.
- Stack seulement dans le navigateur : perdue en changeant d'appareil, impossible à partager (`useStackAccount` sans appelant).
Prochaines étapes proposées, dans l'ordre :
1. Mesurer (page vue, feuille ouverte, comparer, freemium répondu, retrait, remplacement) ; décider ensuite sur données.
2. Chiffre juste, volet produit fait (8 oct.) : « Ajuster mon coût » dans la feuille outil (plan du catalogue, places si par utilisateur, ou montant réellement payé, mensuel ou annuel) ; prime sur l'offre d'entrée, la note du budget compte les coûts ajustés. Plans du catalogue non vérifiés en image : Supabase injoignable depuis la machine ce jour-là, à recontrôler en ligne. Volet recherche : liste prioritaire `research/batches/prix-ma-stack-prioritaires-2026-10-08.txt` (257 outils cités dans les Stacks sans prix vérifié ; n8n à exclure), lancement à décider (crédit cloud).
3. Fait (7 oct.) : boucle fermée. « Décider » sur chaque paire (menu : garder l'un, garder les deux) et bandeau « Ma stack » sur les comparatifs (garder l'un, remplacer, garder). Annulable, « Déjà ≈ X €/mois en moins », paires gardées sorties du payé en double (« Revoir »). Événements : stack_tool_open, stack_compare_click, stack_profile_click, stack_decision, stack_decision_undo, stack_remove, stack_freemium_open, stack_freemium_answer. À relire dans GA4 vers le 21/10.
4. Garder et partager : lien de partage lecture seule (boucle d'acquisition), puis synchronisation par compte.

## Tests E2E désynchronisés (constat du 8 oct. 2026)
- `e2e/sidebar-preferences.spec.ts` (2 tests) : suppose un menu replié par défaut et cherche « Préférences » dans la barre ; le shell est déplié par défaut et « Préférences » n'est plus que dans le menu mobile. Non modifié depuis le 13 sept. À réécrire sur le comportement actuel.
- `e2e/mon-stack-v1.spec.ts` « catalogue refresh » : attend le prix Supabase sur la carte (voir plus haut).

## Footer et mentions légales (8 oct. 2026)
- [x] Mentions légales : forme juridique SAS (et non micro-entreprise), hébergeur Vercel (et non Lovable).
- [ ] Michael : les mentions LCEN complètes d'une SAS (dénomination, siège, capital, RCS, directeur de publication) restent à décider ; il ne veut pas les afficher pour l'instant.
- [ ] Michael : dire quels profils sociaux existent vraiment ; `sameAs` de `OrganizationSchema.tsx` en liste 5 non vérifiés.
- [ ] Tests lents en suite complète, proches de la limite de 5 s : `useToolBySlug.test.tsx` (restores the SSR record) et `usePosts.test.tsx` (local guide catalogue). Passent seuls.
- [x] Footer : « Gérer les cookies » rouvre le bandeau (retrait du consentement coupe la mesure GA4), bascule FR/EN, ligne de preuve (nombre d'outils calculé au build, arrondi à la centaine). Bandeau cookies traduit en anglais.
- [x] Footer : colonne Catégories (IA généraliste, Finance et facturation, Gestion de projet, Automatisation, CRM, toutes). À revoir avec les clics GSC vers le 21/10.
- [x] Footer refait sur une grille de 12 colonnes (8 oct.) : carte « Ma stack » (outils, coût, payé en double) lue depuis un instantané écrit par Ma stack, sélecteur FR | EN, badges en cellules uniformes (2 rangées de 10).
- [x] Revue design du footer (design-review, 8 oct.) : trois tons (#0F0F0F, #424245, #6F6F68), tokens `--tt-footer-*`, tuile neutre blanche décorative et prérendue vide (budget HTML : le footer est répété sur 13 162 pages, 12,8 Ko chacune).
- [x] Budget HTML : badges ramenés à une image chacun (variantes sombres jamais affichées), footer 12,8 → 8,4 Ko par page, HTML 760 → 705 Mo (limite 745). Badges gardés dans le HTML prérendu, car les annuaires vérifient leur présence.

## Accueil, revue design (8 oct. 2026)
- [x] Gouttière alignée sur le site (48px au lieu de 32), recherche alignée à gauche, liens « Tout voir » sur la ligne de base du titre, compteurs des univers au bord, onglets « Travailler avec » au style de Ma stack, titres de cartes alignés, cibles de 24px, mobile raccourci (8 482 → 6 671px).
- [x] CTA unifié : « Construire ma stack » (hero et footer).
- Décision Michael (8 oct.) : le hero garde son image en dégradé avec logos, par exception aux règles « pas de gradient » et « pas de grands logos ».
- [ ] « Les outils qu'on surveille » : les visuels sont les images OG des éditeurs (texte anglais sur la page FR, collages chargés). Choisir des captures d'interface recadrées ou passer au format liste des univers.
- [x] Bloc « Trouvez le bon outil » retiré de l'accueil (9 oct., Michael) : doublon de la recherche permanente (barre du haut, loupe mobile, barre latérale) ; il n'était pas mesuré dans GA4.
- [ ] Tutoiement dans 169 lignes de src/data/stacks.ts (subtitle, q, hint, reason, avoidIf) : le site vouvoie partout ailleurs. La stack automatisation-legere-freelance est passée au vous (9 oct.). Chantier éditorial à planifier.
- [x] « Compatible avec » retiré de l'accueil (9 oct.) : données de compatibilité insuffisantes (seuls After Effects et React). Remplacé par « Lequel garder ? », 8 comparatifs existants en rangée. Compléter worksWith dans Supabase reste utile pour les pages explorer.
- [ ] Noms de catégories en anglais ou en Title Case dans les données (« Legal & Contracts », « Communication Équipe », « IA Généraliste ») : à corriger dans Supabase, pas dans le JSON.

## Navigation, revue design (9 oct. 2026)
Mesures Playwright à 1440, 1024 et 390 px. Tout appliqué le 9 oct. (« go sur tout »), non commité.
- [x] P1 Bandeau cookies sous les dialogues : menu mobile et recherche à z-index 1100 (la recherche, à 200, passait aussi sous la colonne tablette ouverte) ; sur mobile le bandeau se pose au-dessus de la barre du bas
- [x] P1 Barre repliée : page active plus marquée (pastille plus sombre, libellé en 650), survol plus léger
- [x] P1 Onglets du haut supprimés ; filtre « Payant » devenu « Payant uniquement » (sans plan gratuit, `isPaidOnly`)
- [x] P2 Recherche : loupe de la barre latérale retirée ; « Ctrl K » hors Mac
- [x] P2 Haut de page aligné sur le conteneur des pages (`--layout-content`, `--layout-gutter`)
- [x] P2 « Déplier » : déjà visible au survol de toute la barre, au focus et en permanence sur écran tactile (constat initial erroné)
- [x] P2 Menu mobile : ne garde que Outils et Guides (sous-niveaux), préférences et « Soumettre »
- [x] P2 « Ma stack » : bouton à contour partout
- [x] P3 Libellés sous icône en 11 px ; icônes par zone : 16 en haut, 18 dans la barre, 20 sur mobile (prop `size`, plus de style inline)
- [x] P3 Infobulles des réglages = l'action (« Passer en anglais », « Changer de devise ») ; plus de valeur « EN » cachée
- [x] P3 CSS `asv2-*` : 59 déclarations écrasées supprimées, 0 différence de style calculé sur 18 états
- [x] Barre repliée : au survol, le picto « déplier » se plaçait 16 px au-dessus du logo (`top: 0` d'une règle du 8 oct.) ; centré sur le logo, avec fondu croisé et mise à l'échelle en 160 ms (coupé si mouvement réduit)
- [x] Accueil : le champ de recherche (36 px, contour, loupe en tête) remplace le vide laissé par les onglets, aligné sur le contenu
- [x] Colonne imposée 641 à 1 180 px : double pastille sur l'entrée active supprimée
- [x] Recherche globale refaite : une colonne de 720 px ; avant la frappe « Essayez », « Par besoin », « Lequel garder ? », « Partir d'une stack », « Reprendre votre stack » ; pendant la frappe, résultats groupés par type ; plus de « Plateformes », « Fonctionne avec », « Collections »
- [x] Revue design de la recherche (9 oct.) : liste de résultats conforme ARIA (axe 0), nombre de résultats annoncé, piège de focus réparé (`[href]` attrapait les `<use href>` du sprite, aussi dans `StackSaveDialog`), « notion » ne tire plus Motion (faute tolérée seulement en second recours), tokens d'espacement et de typo, cibles de 44 px sur mobile, sortie animée
- [x] Ma stack : valeurs en mots (« Cost unknown », « Rien ») ne débordent plus ; carte « Doublons » à zéro = « ✓ Aucun » + « Aucun outil ne fait doublon », jauges vides masquées
- [ ] Recherche : « appointment scheduling » ne renvoie rien en anglais (« booking » trouve Calendly) ; « alternative à Notion » met Notionlytics en tête
- [ ] Reste : la fiche outil a son propre conteneur (`td-hero`), décalé de 16 px du haut de page à 1440 px
- [ ] Reste : les règles « colonne réduite » sont écrites deux fois (réduite à la main, imposée de 641 à 1 180 px) ; les fusionner demande une classe posée en JS, au prix d'un saut au premier affichage
- [ ] Reste : `e2e/sidebar-preferences.spec.ts` déjà désynchronisé avant cette passe (textes « Préférences », « Passer le site en anglais »)

## Mode sombre, revue design (10 oct. 2026)
16 pages × 1440 et 390 px, axe + captures. Corrigé le 10 oct. : environ 400 échecs de contraste → 0 sur toutes les pages, desktop et mobile.
- [x] P0 Footer : variante sombre de ses jetons `--tt-footer-*`
- [x] P0 Accueil : `--h-ink` suit `--color-text-strong`
- [x] P0 Hero : jetons clairs rétablis dans `.hv2-band` (le dégradé reste clair)
- [x] P0 Comparatif : pastilles prix et note sur fond sombre translucide
- [x] P0 Couvertures de guides : légende sombre fixe sur les tuiles pastel
- [x] P1 Ma stack : valeur en mots passe à la ligne ; nouveau jeton `--color-alert` (#BE490A clair, #F0874A sombre) pour l'orange des doublons
- [x] P1 Liens bleus de /submit éclaircis en sombre, « Trier » en `--color-text-meta`
- [x] P2 Petits textes (conditions de prix, pièges de facturation, compteurs, langue du footer) en `--color-text-secondary`
- [ ] Non retenu : les boutons ronds blancs au survol des cartes outils restent blancs (ils flottent sur l'image, contraste correct dans les deux thèmes)

## Recherche, esprit Apple (14 oct. 2026)
- [x] Une seule grille de deux colonnes, lignes de 40 px, icône à x = 33 et libellé à x = 77, alignés sur la loupe et le texte du champ
- [x] Gris neutres (#F5F5F7) au lieu du gris chaud ; bouton fermer rond gris plein ; champ rempli de 52 px, texte 19 px
- [x] Retirés : « Reprendre votre stack » (doublon du bouton Ma stack, pas une intention de recherche) et l'exemple « ChatGPT vs Claude » (doublon du duel)
- [x] Deux logos par ligne partout, espace de 13 px avant le libellé
- [x] Logos en mode sombre : plaque claire sur chaque logo chargé ; 23 logos illisibles sur 400 → 0
- [x] Recherches récentes (4, sans doublon, navigateur seulement) à la place de « Essayez » dès qu'on a cherché ; « Effacer » rend les exemples

- [ ] /submit (14/10) : passer les emails de prospection sur `/en/submit?tool={{tool}}&site={{domain}}`, puis comparer `submit_priority_checkout` lien perso vs lien nu sur 2 à 3 semaines. Voir docs/SUBMIT_REDESIGN_2026-10-14.md.
- [ ] /submit (14/10) : en local (localhost/127.0.0.1), le formulaire appelle les API de production (submission-progress, contact, verify-*). Tester l'étape 1 en local peut envoyer de vrais emails. Prévoir un mode test local (stub ou API de preview) avant de nouveaux essais du tunnel.
- [ ] /submit (14/10) : la page vend désormais une « mise en avant home page et stacks, signalée comme sponsorisée ». Avant la première vente : prévoir un emplacement visiblement étiqueté « Sponsorisé » (home, stacks, comparatifs et articles), séparé des recommandations éditoriales, et des liens en rel="sponsored". Sinon la promesse « le classement ne dépend jamais du paiement » devient fausse.
- [ ] Fiches outils (15/10) : 342 fiches EN ne déclarent plus de prix dans le JSON-LD (elles annonçaient « 0 € » sur des outils payants). Saisir les vrais prix publiés (pricing_v5 avec nativeAmount/nativeCurrency ou nativePrices.ts), en commençant par les 80 prix connus mal saisis ; CommuteBar = 6,99 $ licence à vie. Chaque prix saisi rend la fiche à nouveau éligible au résultat enrichi.
- [ ] Fiches FR (15/10) : choix « tutoiement partout ». 684 fiches ont leur verdict (keepIf/avoidIf/threshold) au vouvoiement dans tools_v4.json. La carte de verdict utilise des libellés neutres (« À garder si / À éviter si ») en attendant la réécriture au tutoiement. Fiche Notion : verdict.threshold EN affiche des EUR (règle devise) et n'est pas un verdict « pour qui » : à réécrire.

## Fiche outil : contenu des cartes d'alternatives (constat 15/10/2026)
- Les cartes « Alternatives » affichent la description générique de l'outil (« Asana est un outil de gestion de projets… »), pas la raison de le choisir à la place de l'outil de la page. Écrire une phrase « pourquoi basculer » par paire (le champ `betterAlternative` n'existe que pour une paire par fiche).
- Libellés de fonctionnalités : plusieurs fiches réutilisent la même icône pour des fonctions différentes (Figma : Logos, Prototypage, Design UI ; Notion : coche pour Collaboration). Compléter la table d'icônes.
- Textes d'offres (`featureHighlights`) : les écrire directement en courtes listes ; le découpage automatique ne peut pas tout corriger (« Inclut A, B, C » perd son verbe).

## Explorer : libellés des besoins (constat 16/10/2026)
- Les raisons des cartes Explorer hors pilote ne s'affichent que si l'usage partagé a un libellé FR/EN validé (`LABEL_OVERRIDES`, src/lib/featureLabels.ts). Pixieset (galerie-client, livraison-client, vente-prints) n'en a aucun : 0 raison sur 32 cartes. Ajouter les libellés des besoins les plus fréquents pour rendre ces pages précises.

## Catalogue : accents manquants dans les descriptions courtes (constat 16/10/2026)
- Vues sur l'Explorer autour d'Adobe Photoshop : Affinity Photo « Editeur … developpement RAW … entierement gratuit ». Corriger dans Supabase (source de vérité), puis regénérer le JSON ; ne pas éditer le JSON à la main.
- Ideogram : l'image OG stockée est une page « Performing security verification » (Cloudflare) et non une capture du produit. À remplacer dans le catalogue (constat 16/10/2026, Explorer autour d'Adobe Photoshop).

## Registre des prix (src/data/pricing_truth.csv), constat 16/10/2026
- Le registre du dépôt est la source des prix attestés indépendante de Supabase (fiche outil pour les lignes mensuelles, Ma stack pour toutes les périodes). Test de garde : src/test/ma-stack/pricingRegister.test.ts. Après ajout : `node scripts/gen-native-prices.mjs`.
- Ajoutés le 16/10 : Granola (14 $/utilisateur/mois), ShotDeck (12,95 $/mois), Pixelmator Pro (49,99 $ achat unique), vcita (35 $/mois facturé annuellement, 420 $/an).
- vcita : la fiche catalogue dit « Gratuit : toutes les fonctionnalités », la page officielle ne propose qu'un essai de 14 jours. À corriger.
- Restent sans prix attesté : Adobe Stock (seulement des prix en euros géolocalisés, 29,99 €/mois avec engagement annuel) et Squarespace (euros géolocalisés + promotion -50 %). Relever le prix en dollars depuis une page US avant d'ajouter.

## Coquille : nettoyage après la nouvelle navigation (11/11/2026)
- Réécrire les tests e2e qui visent encore les anciennes classes `.asv2-*` (`sidebar-preference.spec.ts` est fait ; les autres fichiers de `e2e/` restent).

## Catalogue sur le système (11/11/2026)
- Fait : Outils (`ToolsPage`), Catégorie (`CategoryPage`), Index des catégories (`CategoriesIndexPage`, en local au 12/11). À faire : Explorer, Stacks, Comparatifs, Guides.
- Fait le 12/11 : la grille du catalogue complet est en carte du système (`ToolMediaCard`). `ToolCardEditorial` reste utilisé par Hébergeurs et Comparatifs.
- Index des catégories : les règles `.cat-index-card*` et l'en-tête `EditorialHero` de `index.css` ne servent plus à cette page ; vérifier les autres usages puis retirer le CSS mort.
- Composants en attente de leur page (marqueur `@ds-pending`, 30 jours) : `TextAreaField`, `SelectField`, `Checkbox`, `FormGrid`, `FormFull` (page « Soumettre un outil »).
- `e2e/editorial-carousel.spec.ts` vise des commandes de carrousel que l'accueil n'affiche plus (depuis « luxury direction ») : à réécrire ou retirer.
