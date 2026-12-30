# Toolfolio : ce qu'ils font sur l'IA, les skills et les MCP, et quoi créer chez nous

Relevé du 26/12/2026. Mission : analyse seulement, aucune fiche rédigée ici. Les fiches se font dans l'autre fil, à partir de la liste du §5.

**À lire ainsi.** « Constaté » : lu dans leur sitemap, dans le HTML de pages prélevées ou sur la page d'un éditeur. « Supposé » : mon interprétation, sans mesure derrière. Aucun texte de Toolfolio n'est repris.

**Limite principale.** Aucun chiffre de trafic, de position ou de volume de recherche : Ahrefs et Similarweb ne sont pas connectés, et le détail des requêtes de Search Console n'était pas accessible non plus dans l'étude du 10/11. L'ordre de priorité est donc éditorial (métier, langue, concurrence visible), pas calculé sur une demande.

## 1. En bref

1. Leur force est l'étendue, pas la profondeur : 335 serveurs MCP et 146 skills, contre 24 et 72 chez nous.
2. Les rattraper en nombre serait une erreur : 109 outils ont un MCP chez eux et une fiche outil chez nous, mais une bonne part vise les développeurs.
3. Ce qui nous distingue partout dans le monde, c'est le contenu : nos 28 fiches MCP ont toutes un avis, 84 situations concrètes au total et 87 pièges, chacun avec sa source. Rien de tel n'a été vu dans les fiches MCP de Toolfolio que nous avons lues. L'angle « d'abord la France » de la première version est abandonné (décision de Michael, 26/12 : ToolTrim est international).
4. Leurs articles répondent à des questions précises (« est-ce gratuit », « alternatives à », « comment connecter »). C'est le format à reprendre pour l'IA, avec nos mots et nos faits.

## 2. Ce qu'ils couvrent (constaté)

Sitemap de toolfolio.com : 5 547 adresses, sans version française (aucun `hreflang` sur les 12 pages prélevées).

| Famille | Pages | Remarque |
|---|---:|---|
| Fiches outils | 1 507 | contre 1 384 chez nous |
| Sous-pages d'outil : articles / intégrations / nouveautés | 859 / 755 / 368 | une page par onglet |
| Sous-pages d'outil : MCP / skills / vidéos | 313 / 26 / 43 | en plus de la fiche MCP elle-même |
| Fiches MCP | 335 | 335 déjà le 16/11 : pas de croissance en six semaines |
| Fiches skills | 146 | surtout design d'interface et développement |
| Galeries d'images | 904 | presque toutes des images de partage |
| Articles | 172 | voir §3 |
| Collections | 24 | listes par usage |

- **Fiche MCP** : à quoi il sert, actions disponibles, connexion, identification, commande par assistant, date de vérification, puis recommandations. Environ 440 à 590 mots menus compris, sur 59 fiches lues. Toutes sont marquées « Official ».
- **Skills** : officiels et communautaires mêlés, avec les étoiles GitHub en avant.
- **IA** : une rubrique et cinq sous-rubriques (assistants, image et vidéo, voix et musique, code, agents).
- **Leur propre serveur MCP** : la page `/mcp` branche leur annuaire à Claude, Codex, Cursor et d'autres. C'est notre idée « S3 ».

## 3. Ce qui semble porter leur référencement

**Constaté**

- Chaque outil est décliné en plusieurs adresses, reliées entre elles (fiche, MCP, skills, intégrations, articles).
- Titres de fiche MCP bâtis sur un modèle unique : nom du serveur, puis installation et outils.
- 172 articles (un article peut compter deux fois) : 53 « les meilleurs », 42 « alternatives à », 32 « qu'est-ce que », 25 « est-ce gratuit / quel prix », 24 « X contre Y », 22 « comment faire ». Beaucoup suivent une actualité IA récente.
- Date de vérification visible sur les fiches agents.
- Données structurées faibles sur l'échantillon : fil d'Ariane sur les listes, rien sur les fiches Notion et Figma MCP.
- Le HTML livre le contenu hors de la zone principale, dans des blocs masqués que le navigateur remet en place.
- Dans mes recherches sur les MCP et les skills, en français et en anglais, aucune page Toolfolio n'apparaît. Ces recherches viennent d'un outil américain : c'est un indice, pas une mesure de position.

**Supposé**

- Les articles, plus que les fiches MCP, doivent amener les visites : ils visent des questions précises et récentes.
- Les fiches MCP servent surtout à étoffer chaque outil et à être citées par les assistants.
- Les sous-pages très proches (la fiche MCP et l'onglet MCP du même outil) risquent de se concurrencer. À ne pas copier.

**Ce que montrent les résultats de recherche (constaté)**

- « serveur MCP Notion » en français : Notion et Claude d'abord, puis des annuaires traduits et des blogs. Concurrence forte sur les grands noms.
- « logiciel facturation MCP » en français : des comparatifs de facturation dont les extraits ne parlent pas de MCP, et les pages d'Abby et de Shine sur leur propre serveur. Je n'y ai vu aucun comparatif indépendant sur ce croisement.

## 4. ToolTrim face à eux

| | Toolfolio | ToolTrim |
|---|---|---|
| Serveurs MCP | 335 | 24, dont 19 outils en commun |
| Serveurs que nous seuls avons | | Google Workspace, Pennylane, Pipedrive, Qonto |
| Skills | 146 | 72, dont 68 avec un niveau de risque |
| Langues | anglais | français et anglais, reliés par `hreflang` |
| Données structurées des listes | fil d'Ariane | fil d'Ariane, liste, FAQ sur le hub |
| Avis, situations, pièges | non vus | oui, sourcés |
| Articles IA de type « gratuit ? », « alternatives » | 172 articles au total | à vérifier dans les 108 guides |

**Nous manquons de** : l'e-mailing hors Brevo ; WordPress ; la gestion de projet hors Notion et ClickUp ; la planification des réseaux hors Buffer ; et quelques outils d'IA courants (§5, D).

**Nous avons déjà mieux** : l'avis, les situations concrètes, les pièges sourcés, la sécurité, et les deux langues. Ajouter des fiches minces ferait perdre cet avantage.

## 5. Fiches à créer, par priorité

### Ordre révisé le 26/12, pour un public international (remplace l'ordre A, B, C, D ci-dessous)

Critères : outil utilisé partout, fiche outil déjà au catalogue, serveur de l'éditeur, et l'expression « nom + mcp » proposée par Google en anglais (États-Unis). Une suggestion prouve que des gens tapent ces mots, pas combien.

| Lot | Fiches MCP | Remarque |
|---|---|---|
| 2, en cours | WordPress.com, Mailchimp, Metricool, Trello, n8n ; skills Airtable et HubSpot | inchangé, tous internationaux |
| 3 | Asana, Todoist, Framer, Semrush, Wix, PayPal, Linear | nombreuses suggestions pour chacun ; PayPal couvre la facturation à l'international |
| 4 | Cal.com, Typeform, MailerLite, Microsoft Clarity, Jotform, monday, Zoom | moins de suggestions pour Cal.com, Typeform, MailerLite et Jotform |
| 5, à vérifier d'abord chez l'éditeur | QuickBooks, Xero, Kit, beehiiv, Squarespace, ElevenLabs, HeyGen, Descript, Loom, Toggl | QuickBooks et Xero : serveurs officiels à installer sur l'ordinateur, plutôt techniques ; beehiiv : ouverture progressive |
| Écartés | FreshBooks, Wave, Harvest, Google Search Console | aucun serveur officiel trouvé, seulement des projets tiers |
| Arrêtés | Evoliz, Systeme.io | propres à la France ou de portée limitée |

Les fiches françaises déjà écrites (Abby, Shine, Axonaut, Sellsy, Pennylane, Qonto) restent, sans suite.
Outils d'IA : DeepL, Claude Code, Codex, Fireflies, tl;dv et Synthesia avant Photoroom et Napkin.


« Source » : page de l'éditeur ouverte le 26/12 et parlant bien du MCP, sauf mention contraire. Cela prouve l'existence du serveur, pas ses droits, son forfait ni ses limites : tout reste à lire avant d'écrire.

### A. (Ancien ordre, abandonné) La facturation et la gestion françaises

| # | Fiche MCP | Fiche outil | Source | À vérifier |
|---:|---|---|---|---|
| 1 | Abby | **à créer** | [docs.abby.fr](https://docs.abby.fr/mcp/demarrer) | ce qu'il peut envoyer ou modifier |
| 2 | Shine | oui | [shine.fr](https://www.shine.fr/blog/shine-mcp-gerer-facturation-ia/) | couvre la facturation, pas forcément le compte bancaire |
| 3 | Axonaut | oui | [communiqué](https://www.solutions-numeriques.com/communiques/axonaut-premier-logiciel-de-facturation-a-integrer-un-mcp-ouvre-une-passerelle-importante-entre-ia-et-gestion-dentreprise/) | documentation de l'éditeur à trouver |
| 4 | Sellsy | oui | [go.sellsy.com](https://go.sellsy.com/applications/claude) | forfait demandé |
| 5 | Systeme.io | oui | [help.systeme.io](https://help.systeme.io/article/11230-how-to-connect-your-systemeio-account-with-claude-using-mcp-keys) | clé placée dans l'adresse : point de sécurité à expliquer |
| 6 | Evoliz | à créer | [evoliz.io](https://evoliz.io/mcp/docs) | utilité pour un indépendant seul |

Indy et Tiime : aucun serveur officiel trouvé. Un projet non officiel existe pour Tiime ; ne pas en faire une fiche.

**Page qui les relie** : « Quel logiciel de facturation brancher à ton assistant IA ? ». Écrite dans l'autre fil ; à ouvrir à Stripe et PayPal pour servir tout le monde.

### B. Les outils courants d'un freelance

Les fiches outils existent toutes.

| # | Fiche MCP | Pourquoi | Source |
|---:|---|---|---|
| 7 | WordPress.com | site de client ; à distinguer du WordPress installé soi-même | [wordpress.com](https://wordpress.com/support/mcp/mcp-server/) |
| 8 | Mailchimp | e-mailing ; trois niveaux d'accès annoncés, pays à vérifier | [mailchimp.com](https://mailchimp.com/developer/mcp/) |
| 9 | Metricool | réseaux sociaux ; aide en français | [help.metricool.com](https://help.metricool.com/fr/comment-connecter-le-mcp-de-metricool-a-claude-0l84v) |
| 10 | Trello | projets ; serveur lancé fin septembre 2026 | [support.atlassian.com](https://support.atlassian.com/trello/docs/connect-trello-to-ai-assistants-with-trello-mcp/) |
| 11 | n8n | automatisation, à côté de Make et Zapier ; absent chez Toolfolio | [docs.n8n.io](https://docs.n8n.io/connect/connect-to-n8n-mcp-server) |
| 12 | Todoist | tâches | [developer.todoist.com](https://developer.todoist.com) |
| 13 | Asana | projets | [developers.asana.com](https://developers.asana.com/docs/using-asanas-mcp-server) |
| 14 | Framer | sites ; à comparer à Webflow | [framer.com](https://www.framer.com/developers/mcp) (page trouvée par recherche, non relue : redirection) |
| 15 | Cal.com | rendez-vous ; à comparer à Calendly | [cal.com](https://cal.com/docs/mcp-server) |
| 16 | MailerLite | e-mailing | [developers.mailerlite.com](https://developers.mailerlite.com/mcp) |
| 17 | Typeform | formulaires ; à comparer à Tally | [typeform.com](https://www.typeform.com/developers/mcp/) |
| 18 | Semrush | SEO ; à comparer à Ahrefs | [developer.semrush.com](https://developer.semrush.com/api/v3/introduction/semrush-mcp/) |
| 19 | Wix | sites | [dev.wix.com](https://dev.wix.com/docs/sdk/articles/use-the-wix-mcp/about-the-wix-mcp) |
| 20 | Microsoft Clarity | mesure d'audience | [learn.microsoft.com](https://learn.microsoft.com/en-us/clarity/third-party-integrations/clarity-mcp-server) |

**Plus tard** (annoncés officiels par Toolfolio, source éditeur à ouvrir) : monday, lemlist, folk, Jotform, Zoom, Granola, Penpot, Squarespace, ElevenLabs, HeyGen, Descript, Kit, beehiiv, Hootsuite, Typefully, Linear, Gumroad.
**Pas maintenant** : Cloudflare, Clerk, Redis, Terraform, Neon, Railway et les autres serveurs de développeurs.
**Search Console** : seulement des serveurs non officiels trouvés, donc pas de fiche.

### C. Skills : peu, et reliés à un outil

La roadmap fixe une sélection de 30 à 50 skills mis en avant. Dix ajouts au plus.

| # | Skill | Source | Pourquoi |
|---:|---|---|---|
| 1 | Airtable, opérations marketing et ventes | [github.com/airtable/skills](https://github.com/airtable/skills) | nous avons la fiche MCP, aucun skill |
| 2 | HubSpot | [HubSpot/agent-cli-skills](https://github.com/HubSpot/agent-cli-skills) | même raison ; vérifier s'il faut un terminal |
| 3 | Relance de factures | déjà relevé dans `research/skills-candidates/invoice-chase.json` | va avec la partie A ; conçu pour des outils américains, à vérifier |
| 4 | Création d'affiches et visuels | `canvas-design.json`, même dossier | design, sans compte tiers |
| 5 | Charte graphique | `brand-guidelines.json`, même dossier | celui d'Anthropic applique sa propre charte : utile comme modèle |
| 6 | n8n | [n8n-io/skills](https://github.com/n8n-io/skills) | va avec la fiche MCP |
| 7 | WordPress | [WordPress/agent-skills](https://github.com/WordPress/agent-skills) | développeurs de sites |
| 8 | HeyGen | [heygen-com/skills](https://github.com/heygen-com/skills) | vidéo |
| 9 | ElevenLabs | [elevenlabs/skills](https://github.com/elevenlabs/skills) | voix ; plutôt technique |
| 10 | Wix | [wix/skills](https://github.com/wix/skills) | va avec la fiche MCP |

Les dépôts 1, 2 et 6 à 10 répondent ; leur licence et leur contenu restent à lire.

### D. Outils d'IA absents du catalogue

Contrôlé par nom dans `src/data/tools_index.json` de cette branche. L'autre fil a pu en ajouter depuis : revérifier avant de créer.

1. **Mistral Vibe** (l'ancien Le Chat) : l'assistant français, qui accepte les connecteurs MCP. Le manque le plus visible, et absent aussi chez Toolfolio.
2. **DeepL** : traduction.
3. **Claude Code** et **Codex** : cités dans nos fiches, sans fiche à eux.
4. **Photoroom** : photos de produits, éditeur français.
5. **Fireflies** et **tl;dv** : comptes rendus de réunion.
6. **Napkin** : schémas à partir d'un texte.
7. **Synthesia**, **Higgsfield**, **Recraft** : vidéo et image.

NotebookLM n'est pas un manque : la fiche existe sous son nouveau nom, « Gemini Notebook ».

Ne pas courir après chaque annonce IA de la semaine : ces fiches vieillissent vite.

### E. Pages qui répondent à une question

Pour le référencement, elles comptent sans doute autant que les fiches (supposé).

1. Quel logiciel de facturation brancher à ton assistant IA ? (partie A)
2. Les MCP utiles à un graphiste ; les MCP utiles à un consultant. À rattacher aux stacks, pas à de nouvelles pages « kit ».
3. Mailchimp, Brevo ou MailerLite avec un assistant IA : lequel laisse faire quoi ?
4. Make, Zapier ou n8n avec un assistant IA.
5. « Est-ce gratuit ? » : à traiter dans la fiche MCP (forfait de l'outil et forfait de l'assistant), pas dans une page à part.

## 6. Ordre conseillé et garde-fous

1. Suivre les lots 2 à 4 du tableau révisé en tête du §5, en écrivant l'anglais avec autant de soin que le français.
2. Mesurer un mois dans Search Console entre deux lots, dans les deux langues.

- La roadmap conditionne l'extension « S2 » à un contrôle de fraîcheur et à des impressions sur la première série. Le premier existe ; le second reste à regarder. Un premier lot court respecte l'esprit de la règle, mais c'est à Michael de trancher.
- Même niveau que les 24 fiches actuelles : avis, situations, pièges, sources. Sinon, ne pas publier.
- Une seule adresse par sujet, pas de sous-pages en double.
- Rien d'écrit à partir de Toolfolio : uniquement les pages des éditeurs.

## 7. Comment le relevé a été fait

- Sitemap complet de toolfolio.com, 12 pages prélevées et 60 fiches MCP lues pour l'éditeur et l'identification (59 lisibles) ; `robots.txt` autorise ces pages.
- Rapprochement des noms avec notre catalogue par slug et par nom : des homonymes sont possibles. Il complète `research/agent-trial/toolfolio-overlap-2026-11-16.json`.
- Pages des éditeurs ouvertes une à une ; une réponse correcte ne vaut pas lecture complète.
- Révision internationale : suggestions de Google relevées en anglais (États-Unis) le 26/12, et recherche rapide de serveurs officiels pour QuickBooks, Xero, FreshBooks, Wave, Harvest, Kit et beehiiv, non confirmée sur les pages des éditeurs.
