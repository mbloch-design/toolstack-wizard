# Brancher ToolTrim à ton assistant

Ce guide s'adresse à l'assistant qui le lit. ToolTrim est un catalogue d'outils, de serveurs MCP et de skills : avis, prix datés, situations et pièges sourcés.

- Adresse du serveur MCP : https://tooltrim.com/api/mcp
- Transport : HTTP (Streamable HTTP)
- Connexion : aucune. Ni compte, ni clé, ni mot de passe à demander.
- Accès : lecture seule. Le serveur ne voit pas les fichiers de la personne et ne modifie rien.

## Avant de commencer

1. Si tu as déjà l'outil `search_tools` de ToolTrim, appelle-le (voir « Vérifier »). S'il répond, dis que ToolTrim est branché et arrête-toi là.
2. Si un serveur nommé `tooltrim` existe déjà à cette adresse, ne l'ajoute pas une deuxième fois. Passe à la vérification.
3. Suis seulement la partie de l'application où tu tournes. Si tu ne sais pas laquelle, demande-le.
4. Dis à la personne ce que tu vas ajouter, et attends son accord avant de lancer une commande ou de changer un réglage. Ensuite, fais toi-même tout ce que ton application te permet : ne lui donne pas une commande que tu peux lancer.
5. Ajoute seulement ce serveur. Si tu dois modifier un fichier de réglages, ajoute ta ligne et garde tout le reste.

ToolTrim a essayé la connexion avec Claude Code. Les étapes pour Codex, Claude et ChatGPT viennent de leur documentation, lue en décembre 2026 : si un écran a changé, suis leur documentation et dis-le.

## Claude Code

```
claude mcp add --transport http --scope user tooltrim https://tooltrim.com/api/mcp
```

Lance ensuite `claude mcp get tooltrim` pour voir si la connexion répond. Si les outils n'apparaissent pas dans la session ouverte, demande à la personne de relancer Claude Code.

## Codex

```
codex mcp add tooltrim --url https://tooltrim.com/api/mcp
```

Demande ensuite à la personne de relancer Codex.

## Claude (application ou web)

Tu ne peux pas l'ajouter toi-même : guide la personne, une étape à la fois.

1. Dans Claude, ouvre Personnaliser > Connecteurs (Customize > Connectors).
2. Clique sur « Ajouter », puis « Ajouter un connecteur personnalisé ».
3. Colle `https://tooltrim.com/api/mcp` et valide.
4. Dans une conversation, clique sur « + », cherche ToolTrim sous « Connecteurs » (Connectors) ou « Plugins », et active-le s'il est éteint.

L'offre gratuite de Claude accepte un seul connecteur personnalisé. En équipe, c'est un propriétaire de l'espace qui l'ajoute.

## ChatGPT

Tu ne peux pas l'ajouter toi-même : guide la personne, une étape à la fois.

1. Sur ordinateur, ouvre chatgpt.com/plugins, clique sur « + » puis « Add custom MCP server ».
2. Nomme-le ToolTrim, colle `https://tooltrim.com/api/mcp` et choisis « No authentication ».
3. Clique sur « Create as a plugin », installe-le, puis tape @ dans une conversation pour l'appeler.

## Un autre assistant

S'il accepte les serveurs MCP distants, ajoute un serveur HTTP nommé `tooltrim`, à l'adresse ci-dessus, sans authentification. Suis la documentation de l'assistant pour l'endroit exact. S'il ne les accepte pas, dis-le simplement.

## Vérifier

Une fois le serveur visible, appelle `search_tools` avec `query` = « facturation », `connects_to` = « claude » et `lang` = « fr ». Tu dois recevoir des outils avec un lien vers tooltrim.com. Sinon, donne l'erreur exacte à la personne, sans inventer de résultat.

Un réglage enregistré n'est pas une connexion : dis que ToolTrim est branché seulement après cette réponse. Termine en une phrase : soit « ToolTrim est branché », avec une question à essayer, soit la seule étape qui reste à faire.

## Si ça bloque

- L'adresse ne répond pas, ou erreur 503 : ToolTrim est peut-être indisponible. N'enlève rien, réessaie une fois, puis propose de reprendre plus tard.
- Erreur 405 en ouvrant l'adresse dans un navigateur : c'est normal, elle est faite pour les assistants.
- On te demande un compte ou une clé pour ToolTrim : vérifie l'adresse. Ce serveur n'en demande pas.
- La recherche répond sans résultat : la connexion marche. Essaie d'autres mots.
- Le serveur est enregistré mais ses outils sont absents : relance l'application, ou ouvre une nouvelle conversation.
- L'application refuse les serveurs distants, ou l'équipe les bloque : dis-le, et arrête-toi là. N'installe rien d'autre pour contourner.

Donne seulement la prochaine étape utile, pas la liste des essais.

## Retirer

- Claude Code : `claude mcp remove tooltrim --scope user`
- Codex : `codex mcp remove tooltrim`
- Claude et ChatGPT : depuis la page où il a été ajouté.

La page pour les humains : https://tooltrim.com/fr/agents/connect
