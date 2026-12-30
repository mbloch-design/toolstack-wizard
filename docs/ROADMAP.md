# ToolTrim — Roadmap

Ce qui reste à faire, par chantier. Les livraisons passées sont dans [`CHANGELOG_AI.md`](CHANGELOG_AI.md) et dans l'historique Git ; les décisions de design sont datées dans [`DESIGN_DECISIONS.md`](DESIGN_DECISIONS.md).

> Autres roadmaps actives :
> - [`ROADMAP_DIAGNOSTIC.md`](../ROADMAP_DIAGNOSTIC.md) pour le diagnostic adaptatif ;
> - [`MA_STACK_ROADMAP.md`](./MA_STACK_ROADMAP.md) pour Ma stack et l'exploration contextuelle.
>
> Nettoyée le 19/11/2026 : sprints et phases livrés, bilans du 9 et du 13 octobre, briefs et comptes rendus de S1 et S1 bis, analyse produit de la section agents et schémas de données (désormais imposés par `scripts/lib/agent-access.mjs`) retirés ; Git en garde l'historique.

<a id="regles-de-travail"></a>

## Règles de travail (qualité)

Elles valent pour tous les chantiers (décidées avec Michael le 02/12/2026 : le but est qu'une erreur soit arrêtée avant d'arriver jusqu'à lui).

1. **Une fiche de conception validée par Michael avant tout code** : ce qu'on change, pour qui, le motif d'interface retenu, ce qu'on ne fait pas.
2. **La page [Conventions](../src/ds/Conventions/Conventions.mdx)** dans Storybook : un motif qui existe ailleurs s'utilise comme là-bas ; un motif nouveau exige une entrée datée dans [`DESIGN_DECISIONS.md`](DESIGN_DECISIONS.md).
3. **`npm run audit:rubrique`**, bloquant en CI : textes (phrases, jargon, vouvoiement, pièges sans parade), structure des titres, axe, captures de référence des 7 pages de la rubrique agents.
4. **Une relecture à l'aveugle par un agent neuf** : il reçoit la page sans le contexte du chantier et dit ce qu'il ne comprend pas.
5. **Un test par tâche** écrit comme une personne : « un freelance novice installe le skill Word en 2 minutes ».
6. **Un test avec 2 ou 3 freelances** avant la mise en ligne.
7. **Le texte relu dans `research/`** avant son intégration au code.

<a id="suivi-technique-actif"></a>

## Suivi technique actif

| Chantier | Ce qui reste (état au dernier relevé daté) |
|---|---|
| Axe agents et MCP | R1, R2, R3 et R4 publiés sur `main` (04/12/2026 : PR #14 pour la rubrique « Outils pour l'IA », les 19 fiches MCP, les skills et le guide `/agents/start` ; PR #20 pour l'avis court sur les cartes serveur). R5 : outillage de fraîcheur et de mesure livré (PR #21), photo de départ à prendre. Reste R6 (illustrations, décision de Michael). Voir [la feuille de route R1–R6](#suite-agents). S2 et S3 ci-dessous. |
| Comptes (Livraison A) | Derrière des flags désactivés ; points ouverts avant activation dans [Livraison A](#livraison-a). |
| Ma stack R3/R7 — Architecture et chargement catalogue | Validés localement au 17/10, publication en attente à reconfirmer : contrôler parcours, requêtes, compression et cache CDN en production après publication. [Mesures et retour arrière](PROJECTION_INDEX_NAVIGATEUR_2026-10-08.md#r7-compact-2026-10-17). |
| R9 — Instrumentation et essais utilisateurs | Événements acceptés par GA4 ; visibilité dans les rapports et exploitation de l'entonnoir à vérifier. Essais réels reportés par le propriétaire, protocole prêt ([R9](R9_RECETTE_UTILISATEURS.md)). |
| R8 — Accessibilité | Couverture exhaustive, WebKit et lecteurs d'écran différés. |
| R11 — SEO | Réexploration Google après publication, à suivre dans Search Console. |
| Ma stack R5/R6 — Relations et catalogue | Différés ; 172 ajouts en attente et 72 validations STALE conservés. Revoir processus et budget avant reprise. |
| Soumissions et paiement | Chantier séparé : voir [Soumissions](#soumissions). Copie privée locale du jeton Redis à actualiser. |

> Les R1 à R6 de l'axe agents ci-dessous sont une série distincte des lots « Ma stack » R3/R7, R5/R6, R8, R9 et R11 du tableau ci-dessus (voir [`MA_STACK_ROADMAP.md`](./MA_STACK_ROADMAP.md)).

<a id="suite-agents"></a>
<a id="axe-agentique-mcp"></a>

## Axe agents et MCP

Le MCP est un pilier du site (décision du 16/11) : hub `/agents`, index `/mcp` et `/skills`, une fiche par serveur et par skill officiels, passerelle depuis les fiches outils. Aucun texte de Toolfolio n'est repris ; les faits viennent des éditeurs, les mots sont de ToolTrim. Le modèle de données est contrôlé par `scripts/lib/agent-access.mjs` (`npm run guard:agent-access`).

### Fait — fiches MCP : l'avis d'un free à un autre (Michael, 19/11)

Retour de Michael : les fiches restaient un mode d'emploi (« trop annuaire »). Décisions datées dans `DESIGN_DECISIONS.md` (19/11, une dizaine d'entrées : voix de pair, cartes, rythme typographique, ADN ToolTrim, sources, illustrations).

- **Données** : bloc `advice` dans `research/mcp/<serveur>.json`, validé par `scripts/lib/agent-access.mjs` : `verdict`, `intro` (voix de pair), `situations` (2-3 : `title` court sur une ligne, `gain` titre-bénéfice, `ask`, `source`, `icon`, `scene` facultative), `tips` (3-5) et `pitfalls` (2-4, `workaround` facultatif), chacun avec `title`, `icon` (liste fermée) et sa `source` ; `community: true` pour un retour d'utilisateurs.
- **Fiche** (`AgentSheet`) : verdict en tête ; cartes de situation (scène crayon ou pastille, surtitre, titre, demande en bulle, copie) ; « D'un free à l'autre » (introduction en chapeau, cartes de conseils et de pièges, source au pied de chaque carte) ; « Garder la main » et « Notre avis » sur le blanc ; tableau des actions structuré ; section Sources (pages de l'éditeur).
- **Règles** : jamais « testé » ; tutoiement (depuis le 26/12/2026) ; aucun montant, quota ni durée dans la prose ; un conseil non sourcé est retiré.
- **État au 19/11 (fin de journée)** : les 19 serveurs ont leur `advice` ; Notion, Canva et Stripe ont leurs 9 scènes au crayon ; les 48 scènes des 16 autres sont en cours (session « Cadrer les illustrations dessinées des fiches MCP »). Tout est sur la branche locale `claude/mcp-illustrations` (worktree `admiring-shaw-b9c724`), qui descend de `integration/agents-ma-stack` ; rien n'est fusionné ni poussé. `main` = `origin/main` à 09f5fe04 (CI verte). **Dépassé : publié sur `main`, voir R1.**

### Feuille de route après les fiches MCP (19/11/2026)

Ordre recommandé (R1 à R4 faits au 04/12/2026, R5 outillé ; reste R6) : R1 puis R2 dans la foulée (ils transforment le travail fait en trafic), R3 et R4 en sessions séparées, R5 en continu. Chaque étape a son brief autonome : une session d'exécution le suit sans relire l'historique. Les points marqués **[Michael]** attendent sa décision.

#### R1 — Mettre en ligne (priorité 1)

**Fait (relevé du 04/12/2026)** : les 19 fiches MCP et leurs illustrations sont sur `origin/main`, CI verte.

**But** : le pilote et la déclinaison sur `main`, CI verte.
**Prérequis** : les 48 scènes faites et vérifiées sur `claude/mcp-illustrations`.
1. **[Michael]** accord pour fusionner `refs/heads/claude/mcp-illustrations` dans `integration/agents-ma-stack` (avance rapide attendue : la branche en descend).
2. Rejouer en local toute la CI, dans l'ordre de `.github/workflows/preprod-ci.yml` : `npm test`, `npm run test:api`, `npm run guard:agent-access`, `npm run typecheck`, `npm run build`, les e2e (`test:e2e:accounts`, `sidebar-preference`, `test:e2e:ma-stack`, analytics, `test:e2e:a11y`, recherche, `test:e2e:r11`, `test:e2e:payment`, `test:e2e:hydration`), puis `lint:ds`, `test:ds:ci`, `check:agents-seo`. Storybook reste une revue locale distincte : `audit:ds-usage`, `test:ds`, `build-storybook` puis `audit:typo-ds`. Le port 8087 des suites paiement et hydratation peut être pris par un autre serveur : lancer `scripts/serve-generated-html.mjs` sur un autre port et passer `PLAYWRIGHT_BASE_URL`.
3. **[Michael]** accord pour pousser `integration` sur `main` ; surveiller « Preprod CI » jusqu'au vert. Les stories et les captures Storybook ne sont plus des gates CI. Le workflow `visual-baselines.yml` reste réservé aux références des pages agents réellement rendues, après accord.
**Fait quand** : `origin/main` contient le travail, CI verte, les 19 fiches en ligne.

#### R2 — Récolter le SEO du nouveau contenu (priorité 2)

**Fait (relevé du 04/12/2026)** : publié sur `main` avec R1. Reste : valider le balisage dans le validateur schema.org.

**But** : que moteurs et assistants lisent l'avis, pas l'ancien mode d'emploi.
1. Réécrire `meta_description` (fr/en, 140 à 155 signes, contrôlé par la garde) des 19 serveurs à partir du verdict et d'une situation, sans prix.
2. Données structurées dans le prérendu (`src/lib/agentsSeo.ts`, source unique avec `vite.config.ts`) : les situations en `HowTo` ou les questions en `FAQPage`, selon ce que Google affiche encore ; vérifier avec `npm run check:agents-seo` et le test de résultats enrichis.
3. Régénérer `public/llms*` (`scripts/gen-llms-files.mjs`, après un build qui produit `dist/sitemap.xml`) pour y inclure verdicts, situations, conseils et pièges.
**Fait quand** : `validate:seo-generated` et `check:agents-seo` passent ; une fiche testée dans l'outil de résultats enrichis.
**État au 19/11** : fait sur `claude/r2-seo-mcp-7c354f` (non poussé, à fusionner avec R1). Descriptions réécrites, FAQPage enrichie, `llms*` régénérés ; toutes les vérifications passent. Le test de résultats enrichis ne montrera rien pour la FAQ : Google a retiré ce résultat enrichi le 7 mai 2026 (et HowTo en 2023). Il reste à valider le balisage dans le validateur schema.org une fois en ligne.

#### R3 — Faire circuler l'avis sur le site

**Fait (04/12/2026, PR #20 fusionnée)** : le bloc « Assistant IA » des fiches outils et les rangées du hub disaient déjà l'avis ; les cartes des six serveurs recommandés de `/mcp` et `/agents` disent maintenant l'avis court (`card`) au lieu d'une demande d'exemple. Carte validée par Michael en Storybook le 04/12.

**But** : l'avis se voit là où le free décide.
1. Bloc « Assistant IA » des fiches outils (`src/data/agents/advice.json`, projeté par `scripts/project-agents.mjs`) : reprendre le verdict et la première situation (scène ou pastille), lien vers la fiche MCP.
2. Cartes du hub `/agents` et de `/mcp` : le verdict en une phrase à la place de la description neutre (`card`, 50 signes au plus : en écrire une version courte par serveur).
3. **[Michael]** valider la carte modifiée en Storybook avant de brancher.
**Fait quand** : les 20 fiches outils concernées et les deux index montrent l'avis ; stories et e2e à jour.

#### R4 — Décliner sur les 60 skills

**But** : les fiches skills sortent du factuel, plus légèrement que les serveurs.
1. Schéma `advice` réduit pour `research/skills/*.json` : `verdict`, 1 ou 2 `situations`, 2 ou 3 `tips`, sources ; garde dans `validateSkillSheet`.
2. Recherche sourcée par lots de 10 (même brief que les serveurs, mêmes règles), relue avant intégration.
3. `SkillSheetView` reprend les cartes de situation et de conseils de la fiche serveur.
**État (26/11/2026)** : pilote refait en fiche complète (7 chapitres sur le modèle serveur : c'est quoi, comment l'avoir, situations, contenu, conseils et pièges, avis ; `advice` étendu avec `what`, `verify`, `for`/`not_for`, `origin`, `contains`, `limits`, `pitfalls`) ; garde `validateSkillAdvice`, `SkillAdviceSheet`, script `scripts/check-skill-advice.mjs` ; `notion-skills`, `stripe-best-practices`, `webflow-safe-publish` rédigés (1 appel Haiku). Les 57 autres gardent l'ancienne fiche tant que leur `advice` manque.
**Publié sur `main` le 04/12/2026 (PR #14, rubrique « Outils pour l'IA », guide `/agents/start`).** **État (02/12/2026) — R4 fait, branche `claude/r4-skills-676f97`** : les 19 fiches MCP et les 9 skills en mise en page « directory » suivent un seul modèle : ordre narratif (Est-ce pour toi ?, Ce que ça change, Brancher ou Installer, Garder la main, Source), « L'essentiel » en 4 questions, carte de l'outil lié, « Mes N astuces » (3 au maximum), « Si ça ne marche pas » (problèmes en question, 4 au maximum), tableau des autorisations sur les MCP, Source en deux groupes. Garde-fous : page Conventions (Storybook), `npm run audit:rubrique` (texte, structure, axe, fil d'Ariane, curseur, chevauchement, replis, champs vides, sections creuses, captures) branché dans la CI, règles d'écriture contrôlées (phrases, jargon, vouvoiement, libellés d'interface non confirmés, désaccord entre notre analyse et un audit tiers).
**Reste (R4)** : (1) chantier catalogue d'outils, à part : `pricing` à relire fiche par fiche (descriptions gabarits et slogans réécrits le 26/12/2026, 37 fiches) ; (2) références de captures de `audit:rubrique` à générer en CI (workflow `visual-baselines`, image Linux de Playwright : impossible sur macOS) ; (3) 205 avertissements de phrases de plus de 20 mots sur les fiches non mises en avant, non bloquants ; (4) pptx, xlsx et notion-skills sur l'ancienne mise en page (guide d'installation et points de résumé à écrire) ; (5) titres de dépannage en question, appliqués à HubSpot seulement ; (6) la règle des 3 astuces a retiré des astuces utiles sur 16 fiches MCP (liste dans le rapport de la branche).
**Kits métier (03/12/2026)** : les kits « graphiste » et « consultant·e » sont des stacks, pas des skills : leurs pages restent accessibles hors de la navigation, en `noindex`, sans lien depuis les hubs ni /skills/start. À intégrer à la rubrique Stacks avec les Stacks IA. **Fait en local le 26/12/2026 (branche `claude/project-thread-i0la7t`, non poussée)** : section « Ton assistant IA » sur 4 pages de stack (`designer-graphique-pro`, `designer-freelance-solo`, `consultant-freelance-generaliste-solopreneur`, `consultant-b2b-propre`), champ `stacks` de `research/agents/skill-kits.json` ; les Stacks IA restent reportés. Les anciennes pages `/skills/kits/*` redirigent vers leur stack (temporaire, à confirmer par Michael). Reste : les kits rédacteur, développeur et e-commerce (`soon`) attendent leurs skills relus.
**Stacks IA : reportés (Michael, 26/11/2026)** : retirés de /fr/agents (section, puce de filtre, `?rayon=stacks`) ; la page de détail `/agents/stacks/<id>` n'est pas livrée (ni route, ni sitemap, ni lien). Les données restent dans `research/agents/ai-stacks.json` (validées par `validateAiStacks`, projetées en `src/data/agents/ai_stacks.json`, `label` court par skill déjà prévu) ; à reprendre quand le chantier sera relancé, avec des cartes entièrement cliquables vers cette page.
**À plus tard : un skill « Conseiller ToolTrim » (idée de Michael, 26/11/2026)** : un skill publié par nous, sur le modèle de find-skills (skills.sh), qui recommande skills et serveurs MCP selon le métier du freelance, à partir de notre sélection analysée. À cadrer après la série : quelles sources il lit, comment il reste à jour, où on le publie.
**Process de la série (57 restants)** : lots de 10 ; pour chaque lot, un brief court (`research/skills/*.json` déjà sourcés + une lecture de la `docs_url` par le sous-agent), un seul appel Haiku par lot, sortie JSON dans un fichier ; `node scripts/check-skill-advice.mjs <fichier>` puis correction à la main de ce qu'il signale ; intégration, `node scripts/project-agents.mjs --check`, `npm run guard:agent-access`. Michael relit un échantillon de 2 ou 3 skills par lot.
**Nouvelle structure (26/11/2026, validée par Michael)** : la section skills n'est plus un annuaire d'une fiche par skill. Plan du pilote :
1. `/skills` devient « Les skills, en clair » : ce qu'est un skill (deux phrases et un exemple), comment en ajouter un (Claude, ChatGPT, outil de code ; étapes lues sur les pages officielles), par où commencer (on code ou non). L'ancienne liste des 60 reste à `/skills/all`.
2. Les skills par besoin, `/skills/needs/<id>` : Documents et livrables, Design et identité visuelle, Rédaction et marketing, Code et sites, Analyse de données ; chaque skill y porte son en-tête (ligne de bénéfice, Sans / Avec, trois repères), l'installation et l'avis de free.
3. « Liés à vos outils », `/skills/vendors/<éditeur>` : un guide par éditeur qui trie ses skills par usage et dit ce qui demande de coder. Les fiches `/skills/<slug>` restent comme cibles des liens.
4. Données : `research/agents/skill-guides.json` (besoins et guides, contrôlé par la garde), skills généralistes dans `research/skills/` (Anthropic d'abord, puis les autres éditeurs d'assistants, puis quelques skills de la communauté marqués `community`), inventaire des sources dans `research/agents/skill-sources.json`.
5. Process : un appel Haiku par lot pour extraire les faits sourcés ; les textes qui portent la page (en-têtes, intros, verdicts) sont rédigés à la main ; contrôle par `check-skill-advice.mjs` et la garde.
6. Pilote à valider : la page d'entrée, le besoin « Documents et livrables » (Word, Excel, PowerPoint d'Anthropic) et le guide Webflow (ses 19 skills du catalogue). Puis les 4 autres besoins, les autres guides d'éditeurs et les skills communautaires.

**Cadrage R4 v3 — le conseiller, pas l'annuaire (Michael, 26/11/2026, après l'état de l'art)**

*État de l'art (relevé le 26/11)* : des géants du volume (SkillsMP ~4 M, Skills Directory ~800 k avec analyse de sécurité, skills.sh de Vercel ~1,5 M classés par installations), des sélections (Top Agent Skills, 197 skills « classés par utilité réelle »), du payant vérifié (Agensi), et des guides métier figés (HubSpot, Customer.io, Useme). Personne n'accompagne le non-développeur ; la confiance est un vrai sujet (341 skills malveillants sur 2 857 relevés en février 2026) ; le conseil qui fait consensus : commencer par **un seul** skill, sur une tâche répétée, sans risque, facile à vérifier. ToolTrim ne gagnera pas au volume.

*Positionnement* : ToolTrim dit au free **quel skill installer en premier, et si c'est sûr**. « Choisir, pas empiler », appliqué aux skills.

*Règles*
1. **Sélection courte et assumée** : 30 à 50 skills au plus, choisis pour un free ; le reste n'est pas listé (les 60 actuels restent joignables à `/skills/all` et par leurs fiches, sans être mis en avant).
2. **Entrée par métier, sous forme de kits** (`/skills/kits/<métier>` : graphiste, consultant·e, rédacteur·rice, développeur·se web, marketeur·se, freelance généraliste) : le **premier skill à installer**, puis deux pour la suite ; un « pack » à importer en une fois dans Claude quand l'éditeur le permet. Besoins et éditeurs deviennent des filtres secondaires.
3. **Sur chaque carte et chaque fiche, cinq repères de décision** (repris de Top Agent Skills et Skills Directory) : provenance (Officiel / Éditeur de l'outil / Communauté), **fonctionne avec** (Claude sur le web et l'appli, ChatGPT, outil de code seulement), temps de mise en place (« 2 min »), niveau de risque dit en clair (« exécute du code », « accède à internet », « lecture seule »), date de notre vérification. « Fonctionne avec » est le premier filtre : ce qui marche sans coder passe devant ; le reste est marqué « pour développeurs ».
4. **Accueil pédagogique en trois temps** : « C'est quoi un skill ? », « Skill ou serveur MCP ? », « Votre premier skill en 2 minutes » (étapes réelles, assistant par assistant).
5. **On ne fait pas** : de classement à la popularité, d'affichage brut du `SKILL.md`, de course au volume, de skill communautaire sans source lue ni analyse de risque.
6. **Écriture** : « skill » ne se traduit pas ; chaque en-tête répond à « c'est quoi » (ligne de bénéfice), « quel problème » (Sans / Avec) et « ce qu'il faut » (trois repères) ; voix de free, concret, un exemple de métier.

*Données* : `research/skills/*.json` gagne `works_with` (liste fermée), `setup_minutes`, `risk` (`read_only` / `runs_code` / `network`, avec une phrase claire), `provenance` (`official` / `vendor` / `community`) et `checked_on` ; `research/agents/skill-kits.json` (métier → premier skill, suite, pack) ; tout contrôlé par la garde.

*Arborescence (Michael, 26/11/2026)* : MCP et skills sont deux choses différentes et ne se mélangent plus. Un serveur MCP **branche** l'IA à un outil (ce qu'elle pourra toucher) ; un skill lui **apprend** un savoir-faire (ce qu'elle saura mieux faire). « Outils pour l'IA » reste l'entrée de navigation ; `/agents` devient une **page d'aiguillage courte** (« l'IA agit dans vos outils → Brancher vos outils `/mcp` » ; « l'IA fait mieux une tâche → Ajouter des skills `/skills` »), sans aucune carte mélangée. Chaque section garde sa logique (comparatif d'accès et de risques pour `/mcp` ; kits métier et repères pour `/skills`). Les liens croisés restent des renvois : une fiche skill dit « il faut le serveur X branché », une fiche MCP propose en bas « Skills qui vont avec ». Le mot « savoir-faire » ne désigne plus jamais un skill.

*Liste de contrôle de la fiche skill complète (d'après Skills Directory, 26/11)*
- À avoir : **analyse de risque en clair** (« Analyse ToolTrim » : exécute des scripts ? installe des paquets ? accède à internet ? licence ; méthode expliquée, jamais présentée comme une garantie ; date) ; **fonctionne avec** (Claude web et appli, ChatGPT, Claude Code, Codex…) et **où il s'installe** (projet ou partout) ; **installation par assistant** (commande à copier + une phrase sur ce qu'elle fait) ; **récupérer le skill** (copier le `SKILL.md` ; fichier à importer dans Claude **seulement si la licence permet la redistribution**, sinon lien vers la source et marche à suivre pour faire le ZIP) ; **provenance** (auteur, dépôt, version, date d'ajout) ; **signes de vie** (étoiles, dernière mise à jour).
- Adapté : le `SKILL.md` brut derrière « Voir le contenu du skill », après un résumé en clair ; les cinq repères de décision à la place des étiquettes techniques.
- Écarté pour l'instant : compteurs (votes, copies, vues), « je l'utiliserais », badge pour le README de l'auteur, sponsors, newsletter.
- En plus, notre différence : avis de free, situations, conseils et pièges, kit métier avec « commencez par celui-ci », lien avec Ma stack et la fiche outil.

*Pilote v3, à valider par Michael* : l'accueil en trois temps ; **deux kits** (« Freelance graphiste » et « Consultant·e ») avec leur premier skill et leur suite ; les cinq repères sur les cartes et sur les fiches Word, Excel et PowerPoint ; le guide Webflow réduit à ses skills utiles pour un free non développeur, le reste marqué « pour développeurs ». Process économe inchangé (Haiku pour les faits, rédaction à la main des textes de tête, contrôle par script).
**État pilote v3 (26/11/2026)** : accueil en trois temps, kits `/skills/kits/graphiste` et `/skills/kits/consultant`, cinq repères sur les fiches Word, Excel, PowerPoint et dans le guide Webflow (réduit à ses skills sans programmation, le reste listé « pour développeurs »). Données : `research/agents/skill-kits.json`, repères dans `research/skills/*.json`. Build, `check:agents-seo` (64 pages) et 390 px vérifiés. Limites connues : le kit graphiste n'a pas encore de skill de création graphique lu à la source ; seuls Word, Excel et PowerPoint portent les cinq repères complets (les skills Webflow n'ont que provenance, fonctionne avec et date).
**Arborescence et fiche complète (26/11/2026, pilote)** : `/agents` est un aiguillage de deux cartes (Brancher vos outils `/mcp`, Ajouter des skills `/skills`). Les fiches Word, Excel et PowerPoint portent « Récupérer le skill » (copie du `SKILL.md`, licence Apache-2.0 lue dans le dossier du skill), « Analyse ToolTrim » par `scripts/analyze-skill.mjs` (scripts, paquets, réseau, licence ; jamais une garantie), signes de vie, où il s'installe et le `SKILL.md` derrière « Voir le contenu du skill » (`public/skill-files/`). Pas encore : le ZIP, l'installation par commande par assistant au-delà de Claude et Claude Code, le renvoi « Skills qui vont avec » en bas des fiches MCP.
**Fiche Word, mise en page du modèle (26/11/2026)** : deux colonnes (contenu à gauche, installation et récupération à droite, collantes), note ToolTrim visible (barème dans la page : 100 points, moins 10 scripts, 10 installations, 25 internet, 20 licence fermée), installation par assistant avec Projet / Global / Essai unique, ZIP du dossier entier et pack Documents (`scripts/build-skill-zips.mjs`, licences lues), `SKILL.md` affiché en entier. Excel et PowerPoint gardent l'ancienne fiche en attendant la validation.
**Hub, liste et installation sur le modèle skillsdirectory (26/11/2026)** : `/skills` = hub (recherche, « Essayer », installer depuis l'ordinateur, la sécurité d'abord avec trois chiffres tirés des données, nouveau avec les skills, catégories, proposer un skill) ; `/skills/all` = liste (filtres dans l'adresse : `q`, `category`, `works`, `grade`, `a`, `sort`, cartes avec note et « Pour : ») ; `/skills/start` = « Les skills, en clair » (l'ancienne entrée). Bloc d'installation de la fiche : onglets soulignés, choix Projet / Global / Essai unique, champ de commande avec `$` et copie, ligne d'aide, boutons, carte du pack. Catégories : `categories` dans `research/agents/skill-guides.json`.
**[Michael]** : valider le pilote sur 3 skills avant la série.

#### R5 — Entretenir et mesurer (continu)

**État (04/12/2026, PR #21, intégrée à `main`)** : outillage en place, rien ne change à l'affichage (Michael, 04/12 : « Rien de plus, on est alertés », voir `DESIGN_DECISIONS.md`).
- **Date de relecture** : chaque `advice` de `research/mcp/*.json` porte `checked_on`, exigé par la garde et jamais antérieur à `verified_on`. Valeur de départ : `verified_on` (l'avis a été écrit sur les sources lues ce jour-là). La fiche continue d'afficher `verified_on`.
- **Alerte** : `scripts/check-agent-freshness.mjs` (93 fiches : 24 serveurs et les skills qui ont un `advice`). Sans réseau, il liste les fiches relues il y a plus de 90 jours. Avec `--fetch`, il relit les pages citées, garde leur texte dans `research/freshness/` et dit les lignes apparues et disparues. Le workflow `agent-freshness.yml` le lance le 1er de chaque mois (ou à la main), pousse les nouveaux textes sur `fraicheur/AAAA-MM` et ouvre une issue avec le rapport. Le premier passage ne compare rien : il prend la photo de départ. Le conteneur cloud de Claude n'atteint pas les sites des éditeurs ; GitHub, oui.
- **Mesure** : événement GA4 `copy_request` (`server_slug`, `situation` 1 à 3, `placement` `mcp_sheet` ou `tool_page`, `tool_slug` sur la page outil), envoyé seulement avec le consentement (`trackEvent`). Les composants du système reçoivent un rappel `onCopied`/`onCopyRequest`, la page mesure. Relevé à faire début janvier 2027 : réécrire les situations jamais copiées.
- **Google Analytics** : la page de Google (mise à jour le 02/12/2026) ne dit rien du forfait : elle demande un projet Google Cloud avec les deux API activées et le rôle Lecteur sur la propriété. `plan` reste `unknown` faute de source. Sa liste des 9 outils et la mention « lecture seule » n'ont pas changé ; le dépôt GitHub liste en plus `list_key_events` et trois outils d'écriture facultatifs (déjà dit dans `tools_note`).
- **Reste** : fusionner le premier passage du workflow (photo de départ) ; première revérification complète vers le 14/02/2027 (16/11 + 90 jours) ; les fiches skills sans `advice` ne sont pas suivies.

1. **Revérification trimestrielle** : chaque bloc `advice` porte une date `checked_on` (à ajouter au schéma) ; une tâche relit les sources, retire ce qui a changé (exemple : Google Analytics a ajouté des outils d'écriture entre deux versions de sa doc) et ce qu'une issue GitHub a corrigé.
2. **Mesure** : événement d'analyse sur « Copier la demande » par situation (et par serveur), dans le respect du consentement existant ; au bout d'un mois, réécrire les situations jamais copiées.
3. **Données ouvertes** : `research/mcp/google-analytics-mcp.json` a `plan: "unknown"` (« Forfait non précisé » sur /mcp) ; le confirmer sur la doc de Google.

#### R6 — Illustrations : après la déclinaison

1. **[Michael]** : choisir la voie de production durable. La recommandation de la session illustrations est une bibliothèque commandée à un illustrateur (une douzaine de personnages et d'objets récurrents, guide de trait, SVG une encre plus calque couleur). Les scènes SVG codées actuelles servent alors de brief et de version provisoire.
2. Étendre les scènes aux skills (R4) seulement après ce choix.

### Plus tard : S2 et S3

- **S2 — Extension** : les ~130 serveurs officiels d'outils du catalogue, puis les serveurs officiels sans outil hôte ; filtre Explorer « connectable à mon assistant » ; signal dans Ma stack ; critère dans les comparatifs.
- **S3 — Serveur MCP ToolTrim** : première version faite en local le 26/12/2026, avancée à la demande de Michael (branche `claude/project-thread-bu2174`, non poussée). Adresse `/api/mcp`, lecture seule, sans compte, en français et en anglais : outils, serveurs MCP et skills, avec avis, situations et pièges sourcés. Page `/agents/connect`. Reste : l'essayer depuis Claude et ChatGPT une fois en ligne (ils n'acceptent qu'une adresse publique), l'inscrire dans les annuaires de connecteurs (accord de Michael), et Ma stack (étude ci-dessous).
  - **Une ligne à coller (29/12/2026)**, en réponse à la fenêtre « Connect your agent » de Toolfolio : elle envoie l'assistant lire `/fr/agents/connect.md` ou `/en/agents/connect.md`. Claude Code et Codex ajoutent le serveur avec l'accord de la personne ; Claude et ChatGPT la guident. Sans compte. Construction et tests navigateur à passer.
  - **Étude : l'assistant lit Ma stack (29/12/2026, rien de construit).**
    - Étape 1, sans compte : un bouton « Copier ma stack pour mon assistant » dans Ma stack (outils, forfaits, montants, au choix de la personne). Aucun service, aucune donnée chez nous en plus, marche avec tous les assistants. Limite : une photo, à recopier quand la stack change.
    - Étape 2, connexion : le serveur OAuth 2.1 de Supabase Auth (en bêta au 29/12/2026, sans supplément, sur toutes les offres ; les personnes connectées comptent dans les utilisateurs actifs, 50 000 par mois sur l'offre gratuite). À faire : activer le serveur et l'inscription automatique des clients, une page d'accord, une page pour retirer l'accès, les métadonnées OAuth du serveur, un outil `get_my_stack` à part de l'adresse publique, qui reste sans compte. Pas de treizième fonction Vercel : passer par une réécriture.
    - Bloquant avant l'étape 2 : un jeton OAuth de Supabase est une session complète, les « scopes » ne limitent pas l'accès aux données. `requireAccount` (`api/_account-auth.ts`) ne regarde pas `client_id` : ce jeton pourrait donc modifier la stack, supprimer le compte, publier un avis et, pour un administrateur, ouvrir le back-office. Refuser tout jeton portant `client_id` partout, sauf dans l'outil de lecture ; revoir les politiques RLS et ce que l'API Supabase elle-même accepte.
    - Autres risques : l'inscription automatique laisse n'importe quel client s'enregistrer (page d'accord explicite, adresses de retour contrôlées) ; montants et tarif journalier partent chez l'éditeur de l'assistant (ne pas envoyer le tarif journalier par défaut) ; page de confidentialité à compléter.
    - Recommandation : étape 1 d'abord, étape 2 si elle sert. Avis envoyés par l'assistant : hors périmètre.
    - Sources, lues le 29/12/2026 : [serveur OAuth](https://supabase.com/docs/guides/auth/oauth-server), [jetons et RLS](https://supabase.com/docs/guides/auth/oauth-server/token-security), [MCP](https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication), [quota](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users).

<a id="critere-s2"></a>
**Critère pour passer à S2 :** un contrôle automatisé de fraîcheur signale les écarts sur les fiches serveur ; et la section S1 montre des impressions ou des clics après un mois.

**Ce que ToolTrim ne fait pas sur cet axe :** classement par popularité, serveurs et skills tiers non officiels (S1 et S2), reprise de textes de Toolfolio. Les commandes d'installation et le catalogue d'outils, exclus le matin du 16/11, sont réintégrés par la décision révisée.

**Risque principal : la fraîcheur.** Ces faits changent vite ; pas d'extension sans contrôle automatisé (R5) et sans budget convenu.

<a id="livraison-a"></a>

## Comptes — Livraison A (20 octobre 2026)

Implémentation locale derrière flags désactivés : état personnel complet v4, synchronisation avec révision, Google/GitHub/e-mail avec mot de passe, confirmation et récupération, isolation des comptes et suppression reprenable ; consultation comptes/stacks dans le back-office courant. Catalogue JSON conservé, livraison éditeur B séparée. Expérience complète du 21 octobre : formulaire partagé, avatar/menu, paramètres, nom facultatif, identités réellement associées, préférences sur cet appareil et export. Persona/métier/entreprise et qualification progressive restent des évolutions ultérieures.

Recette automatique locale : `npm run test:e2e:accounts` ; [conception](superpowers/specs/2026-10-19-accounts-stack-design.md), [user stories](superpowers/specs/tooltrim-user-stories-mvp.md) et [guide d'exploitation](STACK_ACCOUNT_OPERATIONS.md) versionnés. **Reste ouvert avant activation :** configuration Google/GitHub et e-mail/SMTP réelle, variables serveur/Vercel, migrations sur recette Supabase isolée, permissions/RLS avec rôles réels, concurrence multi-connexion, conseillers après migration et validation fournisseur FR/EN mobile/bureau. Les recettes locales et SQL embarquées ne ferment pas ces points. La recette du serveur généré est distincte et s’exécute sur le dist du build final, via `playwright.accounts-generated.config.ts` ; elle ne certifie pas le CDN réel. Activation et publication seront des opérations distinctes.

<a id="soumissions"></a>

## Soumissions et paiement

Le propriétaire choisit Upstash Redis gratuit et conserve le traitement manuel par email. Le [plan préparé](superpowers/plans/2026-10-09-submission-idempotency.md) couvre réservation atomique, reprises des deux emails, identifiants stables gratuit/payant et recette. Exécuté localement : 175 tests API avec Redis réel, 287 app, 23 SEO, 14 Chromium, types et build PASS. Relecture indépendante suivie de corrections vérifiées. Aucun compte/raccordement distant créé ni publication. Configuration Upstash/Creem/Vercel, quota, sauvegarde distante et rétention restent à attester. [Bilan et décisions](BILAN_SOUMISSIONS_2026-10-09.md).

## Interface — dette et QA

### Responsive et QA global

| Item | Priorité | Notes |
|---|---|---|
| CategoryPage sidebar sticky offset | HAUTE | `sticky top-6` → `calc(var(--navbar-h, 68px) + 20px)` |
| Nettoyage CSS `tc-list-row` orphelin | MOYENNE | Remplacé par `tcr-*`, anciens sélecteurs à supprimer |
| Suppression dead code `ToolCard` default/list-row | MOYENNE | Variants dépréciés mais encore présents dans le fichier |
| Audit breakpoints 1440→375px sur toutes les pages | HAUTE | 10 breakpoints, vérification visuelle |
| GuidesPage filtres scroll horizontal ≤700px | MOYENNE | Vérifier que le scroll fonctionne sur iOS |
| Accessibilité : focus rings, Escape menus, labels boutons | MOYENNE | |

### Homepage

| Item | Priorité |
|---|---|
| Vérifier cohérence typographique eh-hero-title vs td-hero | HAUTE |
| Standardiser H1 hero home avec --font-brand, ls -0.07em | MOYENNE |
| Améliorer section "Stacks en vedette" | BASSE |

### Performance

| Item | Priorité | Notes |
|---|---|---|
| Chargement catalogue : projections et shards | HAUTE | Ancienne mesure 3,3 MB obsolète ; shards outil/stack déjà générés. Mesurer les téléchargements réels avant le prochain découpage ; voir le suivi technique actif. |
| Lazy loading des sections ToolDetail | MOYENNE | ToolVerdictBlock, ToolAlternativesSection |
| Images WebP + srcset | MOYENNE | Logos outils |

### Mode sombre

- Audit global des pages historiques non migrées vers les tokens (dont les classes `ms-*` de Mon Stack V1).
- Prévention du flash de thème au chargement : à évaluer, seulement s'il est perceptible en production.

### Back-office (25 octobre 2026)

Le nouveau workspace bo-* utilise les tokens existants. La validation visuelle détaillée du thème sombre reste différée ; les parcours de lecture et de déconnexion sont contrôlés dans les deux préférences. GA4 et le regroupement leads/soumissions restent des intégrations distinctes, signalées dans le workspace. L’éditeur de fiches JSON et la publication groupée sont implémentés le 26 octobre ; leur activation nécessite un jeton GitHub serveur dédié (voir docs/BACKOFFICE_CATALOG_EDITOR.md).

### Petites dettes

- Colonnes thèmes de GuidesPage dynamiques (aujourd'hui en dur).
- TOC de GuideDetailPage : tester avec des accents dans les titres H2.
- Menu mobile : état de chargement dans le panneau (données Supabase tardives).
- Vérificateur TypeScript strict et baseline design-tokens en échec hors périmètre (relevé du 5/10, à revérifier).
