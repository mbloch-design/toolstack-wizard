# Inventaire des atomes de la fiche skill (`/fr/skills/docx`), 27/11/2026

Relevé par mesure dans le navigateur (1280 px) avant correction, puis état après correction au niveau du design système.
Règle : un atome = un composant du DS ; pas de style local qui le contourne.

| # | Atome | Composant du DS | Défauts mesurés avant | Après |
|---|---|---|---|---|
| 1 | Bouton de fichier (ZIP, pack) | `FileButton` (Button) | Libellé « Télécharger le ZIP (168 Ko) » en 16 px, poids entre parenthèses dans le libellé, aucun picto | Picto téléchargement 16, libellé 14 medium « Télécharger le skill », méta « ZIP · 168 Ko » en 12 atténué, unité collée au nombre par une espace fine insécable |
| 2 | Bouton Copier (SKILL.md, prompt, commande, demande, blocs MCP) | `ClipboardButton` (Button), aussi dans `Prompt` et `CopyBlock` | Quatre implémentations (état « Copié » et annonce écrits à la main, parfois absents) | Une seule : picto copie, libellé, « Copié ✓ » 2 s, `aria-live` ; variante icône seule pour les champs |
| 3 | Lien externe | `OutboundLink` (Button) | ↗ de 16 à 24 px, sans `title`, hauteur de clic 44 px sur des liens d'une ligne | ↗ de 12 px sur la ligne de base, `title` qui nomme la destination (GitHub, skills.sh, Claude) |
| 4 | Nombres | `formatCount`, `formatBytes` (lib/agents) | « 226,7 k » avec espace ordinaire, « 541 Ko » avec espace ordinaire | Espace fine insécable (U+202F) entre le nombre et l'unité, virgule décimale en français, arrondi vers le bas |
| 4 | Dates | `shortDate` (agentVerdict) | « 26 novembre 2026 » (format long) | « 26 nov. 2026 » partout dans les fiches, espaces insécables |
| 5 | Puces (tags, niveau de sécurité, « fonctionne avec ») | `.pill` (AgentSheet), composée par `.safety`, `.tagItem`, `.workItem` | Hauteurs 17, 19 et 32 px, tailles de texte 12 et 14, marges différentes | 24 px de haut, rayon pastille, marge 12, texte 12 pour les trois |
| 6 | Onglets (assistant, Commande / Prompt, Projet / Global) | `Tabs` (DS) | Premier niveau en boutons soulignés locaux : pas de flèches au clavier, état actif différent des autres onglets | `Tabs` du DS partout : état actif net, flèches, Début et Fin |
| 7 | Étapes numérotées | `.stepNumber` dans la carte d'installation | Numéro en 21 px sans pastille ; interface de Claude en texte brut | Pastille de 24 px avec numéro en 12, texte aligné sur la première ligne ; `UiText` met `Settings > Capabilities` et `Create and edit files` en éléments d'interface (fond discret, chevrons de 12) |
| 8 | Champ de commande / prompt | `.field` (AgentSheet), police `--tt-mono` et `--tt-code-font` (nouveaux jetons) | Pas de police mono du DS, `$` de la même couleur que la commande, bouton Copier à côté | Mono du DS, `$` atténué, défilement horizontal fin, bouton Copier dans le champ |
| 9 | Libellés de section en petites capitales | `.cueLabel` (eyebrow) | Déjà un seul style mesuré : 12 px, graisse 480, interlettrage 0,96 px, majuscules | Inchangé (vérifié : « Fonctionne avec », « Installations », « Audits tiers », « Scripts ») |
| 10 | Icônes | `adaptIcon` + jetons `--tt-icon-*` | Tailles 14, 16, 18 (boutons du DS) et 20 ; trait 2 par le jeton global | Tailles limitées à 12, 14, 16 et 20 ; icônes de bouton ramenées de 18 à 16 ; trait 1,5 sur toutes les fiches de la rubrique (`.sheet`) |

## Ce qui n'est pas fait
- Les 10 autres fiches skills gardent l'ancienne mise en page : seule la fiche « directory » (Word) est refaite.
- Les icônes des autres pages du site gardent le trait 2 : le jeton global n'est pas touché, seules les fiches de la rubrique passent à 1,5.
- L'icône de bouton passe de 18 à 16 pour tout le site (changement du composant Button).
