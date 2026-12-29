# Brancher ToolTrim et Ma stack à ton assistant

Ce guide s'adresse à l'assistant qui le lit. Il branche le catalogue ToolTrim et la stack que la personne a enregistrée dans son compte : ses outils, les coûts saisis, leur usage.

- Adresse du serveur MCP : https://tooltrim.com/api/mcp/stack
- Transport : HTTP (Streamable HTTP)
- Connexion : OAuth, dans le navigateur de la personne, avec son compte ToolTrim gratuit.
- Accès : lecture seule. Tu ne peux modifier ni la stack, ni le compte, ni les avis. Le tarif journalier n'est pas transmis.

Si cette adresse répond « not open yet », l'option n'est pas encore ouverte. Dis-le, et propose le catalogue sans compte : https://tooltrim.com/fr/agents/connect.md

## Avant de commencer

1. Si tu as déjà l'outil `read_my_stack`, appelle-le. S'il répond, dis que Ma stack est branchée et arrête-toi là.
2. Si un serveur `tooltrim` existe déjà, garde-le : il marche sans compte. Celui-ci s'ajoute à côté, sous le nom `tooltrim-stack`.
3. Suis seulement la partie de l'application où tu tournes. Si tu ne sais pas laquelle, demande-le.
4. Dis à la personne ce que tu vas ajouter, et attends son accord avant de lancer une commande ou de changer un réglage. Ensuite, fais toi-même tout ce que ton application te permet : ne lui donne pas une commande que tu peux lancer.
5. Si tu dois modifier un fichier de réglages, ajoute ta ligne et garde tout le reste.
6. Ne demande jamais de mot de passe, de code ou de jeton, et n'en écris nulle part. La personne se connecte elle-même, et c'est elle qui clique sur « Autoriser la lecture ».

Les étapes viennent de la documentation de chaque application, lue en décembre 2026. Si un écran a changé, suis cette documentation et dis-le.

## Claude Code

```
claude mcp add --transport http --scope user tooltrim-stack https://tooltrim.com/api/mcp/stack
claude mcp login tooltrim-stack
```

La deuxième commande ouvre le navigateur. Lance ensuite `claude mcp get tooltrim-stack` pour voir si la connexion répond. Si les outils n'apparaissent pas dans la session ouverte, demande à la personne de relancer Claude Code.

## Codex

```
codex mcp add tooltrim-stack --url https://tooltrim.com/api/mcp/stack
codex mcp login tooltrim-stack
```

La deuxième commande ouvre le navigateur. Demande ensuite à la personne de relancer Codex.

## Claude (application ou web)

Tu ne peux pas l'ajouter toi-même : guide la personne, une étape à la fois.

1. Dans Claude, ouvre Personnaliser > Connecteurs (Customize > Connectors).
2. Clique sur « Ajouter », puis « Ajouter un connecteur personnalisé ».
3. Colle `https://tooltrim.com/api/mcp/stack`, valide, puis clique sur « Connecter » et donne ton accord sur la page ToolTrim.
4. Dans une conversation, clique sur « + », cherche ToolTrim sous « Connecteurs » (Connectors) ou « Plugins », et active-le s'il est éteint.

L'offre gratuite de Claude accepte un seul connecteur personnalisé : cette adresse donne aussi le catalogue, elle peut remplacer l'autre.

## ChatGPT

Tu ne peux pas l'ajouter toi-même : guide la personne, une étape à la fois.

1. Sur ordinateur, ouvre chatgpt.com/plugins, clique sur « + » puis « Add custom MCP server ».
2. Nomme-le ToolTrim Ma stack, colle `https://tooltrim.com/api/mcp/stack` et choisis « OAuth ».
3. Clique sur « Create as a plugin », installe-le, puis donne ton accord sur la page ToolTrim.

## Vérifier

Appelle `read_my_stack` avec `lang` = « fr ». Tu dois recevoir les outils de la personne, ou un message qui dit que sa stack est vide. Une recherche dans le catalogue ne prouve pas l'accès à Ma stack. Sinon, donne l'erreur exacte, sans inventer de résultat.

Termine en une phrase : soit « Ma stack est branchée », avec une question à essayer (« Où puis-je économiser ? »), soit la seule étape qui reste à faire.

## Si ça bloque

- L'adresse ne répond pas, ou erreur 503 : ToolTrim est peut-être indisponible. N'enlève rien, réessaie une fois, puis propose de reprendre plus tard.
- Erreur 405 en ouvrant l'adresse dans un navigateur : c'est normal, elle est faite pour les assistants.
- Erreur 401 : la personne doit se connecter, ou l'accès a été retiré. Relance une seule connexion dans le navigateur, puis attends son accord.
- Erreur 404 : l'option n'est pas encore ouverte. Propose le catalogue sans compte.
- La recherche répond sans résultat : la connexion marche. Essaie d'autres mots.
- Le serveur est enregistré mais ses outils sont absents : relance l'application, ou ouvre une nouvelle conversation.
- L'application refuse les serveurs distants, ou l'équipe les bloque : dis-le, et arrête-toi là. N'installe rien d'autre pour contourner.

Donne seulement la prochaine étape utile, pas la liste des essais.

## Retirer

- Le plus sûr : dans ToolTrim, Paramètres du compte > Connexion et sécurité > Assistants connectés. L'accès s'arrête tout de suite.
- Claude Code : `claude mcp remove tooltrim-stack --scope user`
- Codex : `codex mcp remove tooltrim-stack`
