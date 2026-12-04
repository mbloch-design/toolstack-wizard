# R4 — Inventaire des écarts aux conventions UI (lot 13)

Principe : on applique les motifs établis (GitHub, ChatGPT, Stripe docs, motifs ARIA APG) au lieu d'en inventer. Chaque ligne : le standard, l'état constaté, la décision.

| # | Motif | Standard | Constat | Décision |
|---|-------|----------|---------|----------|
| 1 | Copier | Bouton icône dans le bloc, en haut à droite ; visible sur mobile, au survol sur desktop ; infobulle « Copier » puis « Copié ✓ » 2 s ; `aria-label` | « Copier la demande » en bouton sous la bulle ; bloc de code avec bouton sous le bloc | **Corrigé** : `CopyHost` (DS, Button) place l'icône dans le coin ; `Prompt` et `CopyBlock` l'utilisent ; la commande (champ) garde son icône à droite du champ, déjà dans le bloc, avec infobulle courte. « Copier le SKILL.md » reste un bouton secondaire dans l'en-tête de la section (action de page, pas un bloc) |
| 2 | Repli | Ligne entière cliquable, chevron à droite qui tourne, `aria-expanded` | `Fold` : bouton pleine ligne, chevron à droite, `aria-expanded`, `aria-controls` | Conforme |
| 3 | Onglets | ARIA tabs : flèches, Home, End, un onglet change le panneau sans faire défiler | `Tabs` : flèches, Home, End, `aria-selected`, tabindex itinérant ; ne déplace pas la page | Conforme |
| 4 | Liens externes | ↗ après le texte, `target=_blank` + `rel=noopener`, domaine en infobulle | `OutboundLink` conforme ; sources : domaine visible ; carte « D'où il vient » : pas d'infobulle | **Corrigé** : infobulle du domaine ajoutée |
| 5 | Bouton principal | Un seul par section | Brancher/Installer : un principal par panneau, « Copier les instructions » en secondaire | Conforme (vérifié au lot précédent) |
| 6 | Filtres | Puces avec état, compteur, « Effacer » seulement si actif, état vide avec action, URL | Compteur (`aria-live`), « Effacer » seulement si actif, filtres dans l'URL ; **pas d'état vide** quand 0 résultat | Écart restant : état vide à ajouter dans la liste |
| 7 | Fil d'Ariane | Pages niveau 2+, dernier élément non lié | Fourni par le Shell (`Breadcrumb`) | À contrôler au passage de l'audit |
| 8 | Carte cliquable | Toute la carte cliquable, sans « Voir… » redondant | `AgentCards` : lien du nom étiré sur la carte ; les « Voir le skill » des chapitres sont des actions de chapitre, pas de carte | Conforme pour les cartes ; liste de repli `resultCard` non étirée (usage hors DS) |
| 9 | Infobulle | Icônes sans texte seulement | `IconButton` : `title` = nom ; liens avec texte visible : pas d'infobulle redondante | Conforme |
| 10 | Recherche | Loupe à gauche, × quand rempli, Entrée lance, placeholder en exemple | Loupe, Entrée, placeholder en exemple ; **pas de ×** | **Corrigé** : `SearchClear` (3 champs), rend le focus au champ |
| 11 | Étapes | `<ol>`, numéros alignés sur la 1re ligne | `<ol>` | Conforme |
| 12 | Ancres | Défilement doux, `scroll-margin-top` sous l'en-tête collant | Aucun décalage dans `.sheet` | **Corrigé** : `scroll-margin-top` sur les cibles de la fiche, `scroll-behavior: smooth` si mouvement autorisé |
