# R4, inventaire de la rubrique (27/11/2026)

Relevé à 1280 px (FR), après la fiche skill, le hub et /agents. Règle de départ : structure par la typo, les filets et les espaces ; le gris sert au cliquable, à la bulle de demande et aux petites pièces du système.

## /fr/skills/all (liste)
- Corrigé : le champ de recherche était un rectangle gris vide, sans indice ; il a maintenant un exemple (« Devis, facture… »).
- Bon : filtres à gauche, une carte de résultat par skill, niveau de sécurité en puce douce.
- Reste : les cartes de résultat sont des gros blocs gris qui répètent la ligne « Pour : » et les assistants ; une carte `AgentCards` (celle de /agents) serait plus dense et cohérente. À décider avant de changer la liste (c'est la page de recherche).
- Reste : l'état vide n'a pas été vérifié.

## /fr/skills/start
- Bon : titre, définition en deux lignes (Sans / Avec), comparaison skill / serveur MCP.
- Reste : les deux cartes « skill » et « serveur MCP » sont grises et non cliquables (sauf « Voir les serveurs MCP »). Grises sans être cliquables : contre la règle ; à passer en filets (deux colonnes séparées par un filet vertical, comme « Pour toi si »).

## /fr/skills/kits/*
- Bon : un premier skill à installer, puis deux pour plus tard.
- Reste : la rangée de repères (Provenance, Fonctionne avec, Mise en place, Risque, Vérifié) est en capitales de 12 : conforme à la règle (12 en capitales seulement), à garder. « 5 min » de mise en place n'est pas sourcé ici non plus.

## /fr/mcp (hub MCP) et /fr/mcp/notion-mcp
- Hub : un tableau de 19 lignes, lisible ; pas de carte, pas de gris. Rien à corriger sans brief.
- Fiche MCP : la tête est bonne. Le corps empile des blocs gris non cliquables (situations, « Ce qui marche », conseils, pièges) : c'est exactement ce que la fiche skill a quitté. Le passage aux filets touche `Situation`, `ToneCard` et `adviceCard`, utilisés par toutes les fiches MCP et par les anciennes fiches skill : chantier à part, avec ses stories.

## Décisions à prendre
1. Liste /skills/all : garder les cartes de résultat actuelles ou passer à la carte de /agents ?
2. Fiches MCP : lancer le passage aux filets (un lot dédié) ?
3. /skills/start : les deux cartes en deux colonnes à filet ?

## Corrigé le 27/11/2026 (lot 4)
- /skills/all : les résultats sont la carte de /agents (2 colonnes à côté des filtres).
- /skills/start, kits, fiches MCP : les cartes de conseil, de demande (« askCard ») et de situation passent de boîtes grises à un filet en haut et 24 d'espace ; le gris reste aux cartes cliquables. Les cartes d'étapes (`stepCard`, anciennes fiches) gardent leur fond : un test de mise en page échoue quand on les passe en filet (un bouton déborde), à reprendre avec leur propre brief.
- /fr/mcp (hub) : inchangé, c'est un tableau.
