/*
 * « Les outils IA, en clair » (/agents/start, 03/12/2026): the words a freelancer meets around AI assistants, each
 * one in a sentence, with an example from a freelance day and when to use it. One idea per sentence, 20 words at most.
 * The vendors' names for each idea are checked in their help centres (sources at the end); they change often, so the
 * page names the idea first and the products after.
 */
import type { Pair } from "../../lib/agents";

export type ToolConcept = {
  id: string;
  /** The word as the reader meets it. */
  name: Pair;
  /** What it is, in one sentence. */
  what: Pair;
  /** A freelance example. */
  example: Pair;
  /** When it is worth it. */
  when: Pair;
  /** What each vendor calls it, when they differ. */
  names?: Pair;
  /** What changed recently, dated and sourced in AI_TOOLS_SOURCES. */
  news?: Pair;
  /** The trap to avoid. */
  watch?: Pair;
  /** Our page about it, when we have one. */
  link?: { to: string; label: Pair };
};

export type ConceptGroup = { id: string; title: Pair; lead: Pair; concepts: ToolConcept[] };

export const AI_TOOLS_GROUPS: ConceptGroup[] = [
  {
    id: "base",
    title: { fr: "La base", en: "The basics" },
    lead: { fr: "L'assistant, et ce qu'il sait de toi.", en: "The assistant, and what it knows about you." },
    concepts: [
      {
        id: "assistant",
        name: { fr: "L'assistant IA", en: "The AI assistant" },
        what: { fr: "C'est l'IA à qui tu écris : Claude, ChatGPT, Gemini ou Copilot.", en: "It is the AI you write to: Claude, ChatGPT, Gemini or Copilot." },
        example: { fr: "Tu lui demandes une relance pour un client. Il te l'écrit en dix secondes.", en: "You ask it for a follow-up to a client. It writes it in ten seconds." },
        when: { fr: "Tout le temps. Tout le reste de cette page s'ajoute à lui.", en: "All the time. Everything else on this page adds to it." },
        news: { fr: "Depuis le 16 septembre 2026, Claude ne fait plus choisir entre discuter et faire travailler. Une seule conversation fait les deux. Claude Docs et Claude Slides y arrivent en bêta, sur les offres payantes.", en: "Since 16 September 2026, Claude no longer makes you pick between chatting and getting work done. One conversation does both. Claude Docs and Claude Slides arrive there in beta, on paid plans." },
      },
      {
        id: "memory",
        name: { fr: "Les instructions et la mémoire", en: "Instructions and memory" },
        what: { fr: "Ce que l'assistant retient de toi d'une conversation à l'autre.", en: "What the assistant keeps about you from one chat to the next." },
        example: { fr: "Tu lui dis une fois que tu tutoies tes clients. Il s'en souvient ensuite.", en: "You tell it once that you are informal with clients. It remembers after that." },
        when: { fr: "Dès que tu te répètes d'une conversation à l'autre.", en: "As soon as you repeat yourself from one chat to the next." },
        watch: { fr: "Chez ChatGPT, un projet peut garder sa propre mémoire, séparée du reste. Active-la pour chaque client : ses infos ne fuiront pas ailleurs.", en: "In ChatGPT, a project can keep its own memory, apart from the rest. Turn it on for each client: their details won't leak elsewhere." },
      },
      {
        id: "projects",
        name: { fr: "Les projets", en: "Projects" },
        what: { fr: "Un dossier qui garde tes fichiers et tes consignes pour un même sujet.", en: "A folder that keeps your files and instructions for one subject." },
        example: { fr: "Un projet « Client Dupont » garde le brief et les devis. L'assistant les relit à chaque demande.", en: "A « Client Dupont » project keeps the brief and the quotes. The assistant rereads them every time." },
        when: { fr: "Pour un client ou un travail que tu suis dans la durée.", en: "For a client or a piece of work you follow over time." },
        names: { fr: "Projets chez Claude et ChatGPT. Les GPTs de ChatGPT sont des assistants sur mesure du même genre.", en: "Projects in Claude and ChatGPT. ChatGPT's GPTs are custom assistants of the same kind." },
        news: { fr: "Chez Gemini, les Gems deviennent des skills. Depuis le 17 novembre 2026, ils sont en lecture seule. Ils disparaissent le 17 décembre.", en: "In Gemini, Gems are becoming skills. Since 17 November 2026, they are read-only. They disappear on 17 December." },
      },
    ],
  },
  {
    id: "add",
    title: { fr: "Ce que tu lui ajoutes", en: "What you add to it" },
    lead: { fr: "L'accès à tes outils, et des méthodes de travail.", en: "Access to your tools, and ways of working." },
    concepts: [
      {
        id: "connectors",
        name: { fr: "Les connecteurs et serveurs MCP", en: "Connectors and MCP servers" },
        what: { fr: "Une prise qui laisse l'assistant entrer dans un de tes outils. MCP est le standard derrière ces prises.", en: "A socket that lets the assistant into one of your tools. MCP is the standard behind these sockets." },
        example: { fr: "Tu demandes « mes factures impayées ? ». Claude les lit dans Stripe et te répond.", en: "You ask « my unpaid invoices? ». Claude reads them in Stripe and answers." },
        when: { fr: "Quand l'information est dans un outil, pas dans ta tête.", en: "When the information sits in a tool, not in your head." },
        names: { fr: "Connecteurs chez Claude, applications chez ChatGPT, applications connectées chez Gemini.", en: "Connectors in Claude, apps in ChatGPT, connected apps in Gemini." },
        news: { fr: "En septembre 2026, Anthropic a ouvert la Claude Marketplace. Elle réunit plus de 2 000 connecteurs et plugins.", en: "In September 2026, Anthropic opened the Claude Marketplace. It brings together more than 2,000 connectors and plugins." },
        watch: { fr: "Chez Claude, chaque type d'action se règle : toujours autoriser, demander, ou bloquer. Laisse « demander » sur tout ce qui écrit ou supprime.", en: "In Claude, each kind of action has a setting: always allow, ask, or block. Keep « ask » on anything that writes or deletes." },
        link: { to: "/mcp", label: { fr: "Les serveurs MCP comparés", en: "The MCP servers compared" } },
      },
      {
        id: "apps",
        name: { fr: "Les applis dans la conversation", en: "Apps inside the chat" },
        what: { fr: "Un outil branché affiche son interface dans la conversation : un tableau, un formulaire, une carte.", en: "A plugged-in tool shows its own interface in the chat: a table, a form, a map." },
        example: { fr: "Tu demandes tes rendez-vous. Le calendrier s'affiche, et tu le déplaces à la souris.", en: "You ask for your meetings. The calendar appears, and you move it with the mouse." },
        when: { fr: "Quand cliquer va plus vite qu'écrire.", en: "When clicking is faster than typing." },
        names: { fr: "Le standard s'appelle MCP Apps. Claude et ChatGPT l'affichent.", en: "The standard is called MCP Apps. Claude and ChatGPT display it." },
        news: { fr: "MCP Apps est stable depuis le 26 janvier 2026. Une même appli marche dans les deux assistants.", en: "MCP Apps has been stable since 26 January 2026. One app works in both assistants." },
      },
      {
        id: "skills",
        name: { fr: "Les skills", en: "Skills" },
        what: { fr: "Une méthode de travail que l'assistant relit avant d'agir.", en: "A way of working the assistant rereads before it acts." },
        example: { fr: "Avec le skill Word, ton devis arrive en vrai fichier Word, à ton format.", en: "With the Word skill, your quote arrives as a real Word file, in your format." },
        when: { fr: "Pour une tâche que tu refais souvent, toujours de la même façon.", en: "For a task you do often, always the same way." },
        news: { fr: "Un skill est un simple dossier avec un fichier SKILL.md. Ce format est devenu un standard ouvert fin 2025. Codex, Gemini et Copilot Studio le lisent aussi.", en: "A skill is a plain folder with a SKILL.md file. This format became an open standard in late 2025. Codex, Gemini and Copilot Studio read it too." },
        watch: { fr: "Un skill peut lancer du code. N'installe que ceux d'un éditeur que tu connais.", en: "A skill can run code. Only install those from a publisher you know." },
        link: { to: "/skills", label: { fr: "Les skills analysés", en: "The skills, analysed" } },
      },
      {
        id: "plugins",
        name: { fr: "Les plugins", en: "Plugins" },
        what: { fr: "Un paquet qui réunit des skills, des connecteurs et des commandes pour un métier.", en: "A pack that brings skills, connectors and commands together for one trade." },
        example: { fr: "Un plugin marketing installe d'un coup ses méthodes et ses accès.", en: "A marketing plugin installs its methods and its access in one go." },
        when: { fr: "Pour équiper ton assistant d'un coup, plutôt que pièce par pièce.", en: "To equip your assistant in one go, rather than piece by piece." },
        names: { fr: "Plugins chez Claude et chez Microsoft Copilot.", en: "Plugins in Claude and in Microsoft Copilot." },
        watch: { fr: "Chez Claude, le badge « Anthropic Verified » signale un plugin relu en plus. Les autres n'ont qu'un contrôle automatique.", en: "In Claude, the « Anthropic Verified » badge marks a plugin with an extra review. The others only get an automated check." },
      },
    ],
  },
  {
    id: "act",
    title: { fr: "Quand il agit pour toi", en: "When it acts for you" },
    lead: { fr: "L'assistant ne répond plus seulement. Il fait.", en: "The assistant no longer just answers. It does." },
    concepts: [
      {
        id: "browser",
        name: { fr: "L'IA dans ton navigateur", en: "AI in your browser" },
        what: { fr: "L'assistant lit la page ouverte et peut cliquer à ta place.", en: "The assistant reads the open page and can click for you." },
        example: { fr: "Il remplit le formulaire d'inscription d'un salon avec tes infos.", en: "It fills in a trade fair's sign-up form with your details." },
        when: { fr: "Pour un site qui n'a pas de connecteur.", en: "For a site that has no connector." },
        names: { fr: "Claude dans Chrome, ou le navigateur cloud de ChatGPT.", en: "Claude in Chrome, or ChatGPT's cloud browser." },
        watch: { fr: "Une page peut cacher des consignes destinées à l'IA. On appelle ça l'injection de prompt. Aucun éditeur ne la bloque à coup sûr : surveille ce qu'il fait.", en: "A page can hide instructions meant for the AI. This is called prompt injection. No vendor blocks it for sure: watch what it does." },
      },
      {
        id: "agents",
        name: { fr: "Les agents", en: "Agents" },
        what: { fr: "Une IA qui enchaîne seule plusieurs étapes pour finir une tâche.", en: "An AI that chains several steps on its own to finish a task." },
        example: { fr: "« Prépare mon point du lundi » : il lit tes mails et ton agenda, puis rédige la note.", en: "« Prepare my Monday update »: it reads your mail and calendar, then writes the note." },
        when: { fr: "Pour une tâche longue. Garde la main sur ce qui envoie, supprime ou paie.", en: "For a long task. Keep control of what sends, deletes or pays." },
        names: { fr: "Claude, directement dans la conversation. ChatGPT Work chez OpenAI. Gemini Agent chez Google.", en: "Claude, right in the chat. ChatGPT Work at OpenAI. Gemini Agent at Google." },
        news: { fr: "Le mode agent de ChatGPT a été retiré en 2026. OpenAI renvoie vers ChatGPT Work pour les longues tâches.", en: "ChatGPT's agent mode was retired in 2026. OpenAI points to ChatGPT Work for long tasks." },
      },
      {
        id: "automations",
        name: { fr: "Les automatisations", en: "Automations" },
        what: { fr: "Un scénario fixe qui tourne seul : quand ceci arrive, fais cela.", en: "A fixed scenario that runs on its own: when this happens, do that." },
        example: { fr: "Chaque facture payée s'ajoute à ton tableau de suivi, sans toi.", en: "Each paid invoice goes into your tracking sheet, without you." },
        when: { fr: "Pour une suite d'étapes qui ne change jamais. Un agent, lui, choisit ses étapes.", en: "For a chain of steps that never changes. An agent chooses its own steps." },
        names: { fr: "Zapier et Make, par exemple.", en: "Zapier and Make, for example." },
        news: { fr: "La frontière bouge. Depuis avril 2026, les agents d'équipe de ChatGPT peuvent tourner à heure fixe. Ils sont réservés aux offres Business, Enterprise et Edu.", en: "The line is moving. Since April 2026, ChatGPT's workspace agents can run on a schedule. They are for Business, Enterprise and Edu plans." },
      },
    ],
  },
  {
    id: "dev",
    title: { fr: "Pour les développeurs", en: "For developers" },
    lead: { fr: "Construire avec l'IA plutôt que l'utiliser. Tu peux t'en passer pour travailler.", en: "Building with AI rather than using it. You can do without it to work." },
    concepts: [
      {
        id: "api",
        name: { fr: "L'API des modèles", en: "The model API" },
        what: { fr: "L'accès direct au modèle, sans l'interface de chat. Ton code envoie un texte, le modèle répond.", en: "Direct access to the model, without the chat interface. Your code sends text, the model answers." },
        example: { fr: "Un développeur branche Claude dans le logiciel de sa cliente pour trier ses mails entrants.", en: "A developer plugs Claude into a client's software to sort incoming mail." },
        when: { fr: "Seulement si tu construis un outil. Pour travailler, l'assistant suffit.", en: "Only if you build a tool. To work, the assistant is enough." },
        names: { fr: "Claude API chez Anthropic, OpenAI API, Gemini API chez Google.", en: "Claude API at Anthropic, OpenAI API, Gemini API at Google." },
        watch: { fr: "L'API se paie à part, au volume de texte traité. Ton abonnement à l'assistant ne la couvre pas.", en: "The API is paid separately, by the amount of text processed. Your assistant subscription does not cover it." },
      },
      {
        id: "coding",
        name: { fr: "Les agents de code", en: "Coding agents" },
        what: { fr: "Un agent qui travaille dans ton dossier de code : il lit les fichiers, les modifie et lance les tests.", en: "An agent that works in your code folder: it reads files, edits them and runs the tests." },
        example: { fr: "Tu lui demandes d'ajouter un formulaire de contact à ton site. Il écrit le code et le vérifie.", en: "You ask it to add a contact form to your site. It writes the code and checks it." },
        when: { fr: "Pour coder plus vite, ou pour faire coder ce que tu ne sais pas écrire.", en: "To code faster, or to get code written that you can't write." },
        names: { fr: "Claude Code chez Anthropic, Codex chez OpenAI, Gemini CLI chez Google.", en: "Claude Code at Anthropic, Codex at OpenAI, Gemini CLI at Google." },
        watch: { fr: "Il peut lancer des commandes sur ta machine. Relis ce qu'il propose avant d'accepter.", en: "It can run commands on your machine. Read what it proposes before you accept." },
      },
      {
        id: "sdk",
        name: { fr: "Les kits pour créer un agent", en: "Kits to build an agent" },
        what: { fr: "Des briques de code prêtes à l'emploi pour fabriquer ton propre agent, avec ses outils et sa mémoire.", en: "Ready-made code blocks to build your own agent, with its tools and memory." },
        example: { fr: "Une agence crée un agent qui prépare chaque matin le rapport de ses clients.", en: "An agency builds an agent that prepares its clients' report every morning." },
        when: { fr: "Quand aucun assistant du marché ne fait ce que tu veux.", en: "When no assistant on the market does what you want." },
        names: { fr: "Claude Agent SDK chez Anthropic, Agents SDK chez OpenAI.", en: "Claude Agent SDK at Anthropic, Agents SDK at OpenAI." },
      },
      {
        id: "own-mcp",
        name: { fr: "Créer son serveur MCP", en: "Building your own MCP server" },
        what: { fr: "Tu ouvres ton propre outil aux assistants, comme le font Notion ou Stripe.", en: "You open your own tool to assistants, the way Notion or Stripe do." },
        example: { fr: "Un éditeur de logiciel de facturation publie son serveur MCP. Ses clients le branchent dans Claude ou ChatGPT.", en: "An invoicing software vendor publishes its MCP server. Its customers plug it into Claude or ChatGPT." },
        when: { fr: "Si tu vends un logiciel : un seul serveur sert tous les assistants.", en: "If you sell software: one server serves every assistant." },
        link: { to: "/mcp", label: { fr: "Voir les serveurs des éditeurs", en: "See vendors' servers" } },
      },
    ],
  },
];

/** « Par où commencer ? »: four steps, in order. */
export const AI_TOOLS_STEPS: { title: Pair; text: Pair; link?: { to: string; label: Pair } }[] = [
  { title: { fr: "Choisis ton assistant", en: "Pick your assistant" }, text: { fr: "Celui que tu ouvres déjà. Ils savent tous faire l'essentiel.", en: "The one you already open. They all do the essentials." } },
  { title: { fr: "Donne-lui ton contexte", en: "Give it your context" }, text: { fr: "Tes instructions, puis un projet par client.", en: "Your instructions, then one project per client." } },
  { title: { fr: "Branche un outil, en lecture", en: "Plug in one tool, read-only" }, text: { fr: "Celui que tu ouvres tous les jours. Demande d'abord de lire, pas d'agir.", en: "The one you open every day. Ask it to read first, not to act." }, link: { to: "/mcp", label: { fr: "Choisir un serveur MCP", en: "Choose an MCP server" } } },
  { title: { fr: "Ajoute un skill", en: "Add a skill" }, text: { fr: "Sur une tâche que tu répètes, comme tes devis.", en: "For a task you repeat, like your quotes." }, link: { to: "/skills/docx", label: { fr: "Le skill Word, pas à pas", en: "The Word skill, step by step" } } },
];

export const AI_TOOLS_FAQ: { q: Pair; a: Pair }[] = [
  {
    q: { fr: "C'est quoi un MCP ?", en: "What is MCP?" },
    a: { fr: "MCP est un standard ouvert pour brancher un assistant IA à un outil. Un éditeur publie un serveur MCP. Ton assistant s'y connecte et travaille dans l'outil à ta place.", en: "MCP is an open standard to plug an AI assistant into a tool. A vendor publishes an MCP server. Your assistant connects to it and works in the tool for you." },
  },
  {
    q: { fr: "Quelle différence entre un skill et un connecteur ?", en: "What is the difference between a skill and a connector?" },
    a: { fr: "Le connecteur ouvre l'accès à un outil. Le skill apprend une méthode. Les deux se combinent : le connecteur lit tes factures, le skill en fait un tableau propre.", en: "The connector opens access to a tool. The skill teaches a method. The two combine: the connector reads your invoices, the skill turns them into a clean sheet." },
  },
  {
    q: { fr: "Un agent IA, c'est quoi ?", en: "What is an AI agent?" },
    a: { fr: "Un agent enchaîne seul plusieurs étapes pour finir une tâche. Il lit, décide de la suite, puis agit. Il te demande en général de confirmer les actions sensibles.", en: "An agent chains several steps on its own to finish a task. It reads, decides what comes next, then acts. It usually asks you to confirm sensitive actions." },
  },
  {
    q: { fr: "Faut-il savoir coder ?", en: "Do I need to code?" },
    a: { fr: "Non. Assistant, projets, connecteurs et skills se règlent dans les paramètres. Seuls certains skills et l'API demandent un outil de code.", en: "No. Assistant, projects, connectors and skills are set up in the settings. Only some skills and the API need a coding tool." },
  },
  {
    q: { fr: "Est-ce que c'est sûr ?", en: "Is it safe?" },
    a: { fr: "Ça dépend de ce que tu ouvres. Lire tes notes est sans risque. Envoyer, supprimer ou payer mérite une confirmation. Chaque fiche ToolTrim dit ce qu'un outil peut faire.", en: "It depends on what you open. Reading your notes is safe. Sending, deleting or paying deserves a confirmation. Each ToolTrim sheet says what a tool can do." },
  },
];

/** Where each vendor's name for an idea was checked (03/12/2026). */
export const AI_TOOLS_SOURCES: { label: Pair; url: string }[] = [
  { label: { fr: "Claude : la discussion et Cowork ne font plus qu'un", en: "Claude: chat and Cowork are one" }, url: "https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude" },
  { label: { fr: "Claude : le répertoire des connecteurs", en: "Claude: the connectors directory" }, url: "https://support.claude.com/en/articles/11724452-use-the-connectors-directory-to-extend-claude-s-capabilities" },
  { label: { fr: "Claude : la Claude Marketplace", en: "Claude: the Claude Marketplace" }, url: "https://claude.com/blog/claude-marketplace" },
  { label: { fr: "Agent Skills : le standard ouvert des skills", en: "Agent Skills: the open skill standard" }, url: "https://agentskills.io" },
  { label: { fr: "MCP Apps : le dépôt officiel du standard", en: "MCP Apps: the standard's official repository" }, url: "https://github.com/modelcontextprotocol/ext-apps" },
  { label: { fr: "ChatGPT : le retrait du mode agent", en: "ChatGPT: agent mode retired" }, url: "https://help.openai.com/en/articles/11752874-chatgpt-agent" },
  { label: { fr: "OpenAI : les agents d'équipe dans ChatGPT", en: "OpenAI: workspace agents in ChatGPT" }, url: "https://openai.com/index/introducing-workspace-agents-in-chatgpt/" },
  { label: { fr: "Gemini : le passage des Gems aux skills", en: "Gemini: moving from Gems to skills" }, url: "https://support.google.com/gemini/answer/18560919" },
  { label: { fr: "Google : les skills dans Gemini", en: "Google: skills in Gemini" }, url: "https://blog.google/products-and-platforms/products/gemini/automate-tasks-with-skills/" },
  { label: { fr: "Microsoft : les nouveautés de Copilot, septembre 2026", en: "Microsoft: what's new in Copilot, September 2026" }, url: "https://techcommunity.microsoft.com/blog/microsoft-copilot-blog/what-s-new-in-microsoft-copilot-september-2026/4559107" },
  { label: { fr: "Claude : utiliser les connecteurs", en: "Claude: using connectors" }, url: "https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities" },
  { label: { fr: "Claude : utiliser les skills", en: "Claude: using skills" }, url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
  { label: { fr: "Claude : utiliser les plugins", en: "Claude: using plugins" }, url: "https://support.claude.com/en/articles/13837440-use-plugins-in-claude" },
  { label: { fr: "Claude : bien démarrer avec Claude dans Chrome", en: "Claude: getting started with Claude in Chrome" }, url: "https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome" },
  { label: { fr: "ChatGPT : les projets", en: "ChatGPT: projects" }, url: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt" },
  { label: { fr: "ChatGPT : les applications connectées", en: "ChatGPT: connected apps" }, url: "https://help.openai.com/en/articles/11487775-connected-apps-in-chatgpt" },
  { label: { fr: "ChatGPT : les GPTs", en: "ChatGPT: GPTs" }, url: "https://help.openai.com/en/articles/8554407-gpts-in-chatgpt" },
  { label: { fr: "Gemini : Gemini Agent pour les tâches en plusieurs étapes", en: "Gemini: Gemini Agent for multi-step tasks" }, url: "https://support.google.com/gemini/answer/16596215" },
];

/** « Ce qui a changé en 2026 »: dated, newest first (the page shows them oldest first), each one sourced above. */
export const AI_TOOLS_CHANGES: { date: Pair; text: Pair }[] = [
  { date: { fr: "17 novembre 2026", en: "17 November 2026" }, text: { fr: "Gemini fige les Gems et les remplace par des skills.", en: "Gemini freezes Gems and replaces them with skills." } },
  { date: { fr: "16 septembre 2026", en: "16 September 2026" }, text: { fr: "Claude fusionne la discussion et Cowork. Docs et Slides arrivent en bêta.", en: "Claude merges chat and Cowork. Docs and Slides arrive in beta." } },
  { date: { fr: "Septembre 2026", en: "September 2026" }, text: { fr: "La Claude Marketplace ouvre, avec plus de 2 000 connecteurs et plugins.", en: "The Claude Marketplace opens, with more than 2,000 connectors and plugins." } },
  { date: { fr: "Été 2026", en: "Summer 2026" }, text: { fr: "ChatGPT retire son mode agent au profit de ChatGPT Work.", en: "ChatGPT retires agent mode in favour of ChatGPT Work." } },
  { date: { fr: "22 avril 2026", en: "22 April 2026" }, text: { fr: "ChatGPT lance les agents d'équipe, réservés aux offres pro.", en: "ChatGPT launches workspace agents, for business plans." } },
  { date: { fr: "26 janvier 2026", en: "26 January 2026" }, text: { fr: "MCP Apps devient stable : les outils s'affichent dans la conversation.", en: "MCP Apps becomes stable: tools show up inside the chat." } },
  { date: { fr: "Décembre 2025", en: "December 2025" }, text: { fr: "Le format des skills devient un standard ouvert, repris par plusieurs assistants.", en: "The skill format becomes an open standard, taken up by several assistants." } },
];

/** « Qui appelle ça comment ? »: the same idea, by assistant. */
export const AI_TOOLS_NAMES: { idea: Pair; claude: Pair; chatgpt: Pair; gemini: Pair; copilot: Pair }[] = [
  { idea: { fr: "Accès à un outil", en: "Access to a tool" }, claude: { fr: "Connecteurs", en: "Connectors" }, chatgpt: { fr: "Applications", en: "Apps" }, gemini: { fr: "Applications connectées", en: "Connected apps" }, copilot: { fr: "Connecteurs", en: "Connectors" } },
  { idea: { fr: "Méthode réutilisable", en: "Reusable method" }, claude: { fr: "Skills", en: "Skills" }, chatgpt: { fr: "GPTs", en: "GPTs" }, gemini: { fr: "Skills (ex-Gems)", en: "Skills (formerly Gems)" }, copilot: { fr: "Skills, appelés avec @", en: "Skills, called with @" } },
  { idea: { fr: "Tâche longue en autonomie", en: "Long task on its own" }, claude: { fr: "La conversation elle-même", en: "The chat itself" }, chatgpt: { fr: "ChatGPT Work", en: "ChatGPT Work" }, gemini: { fr: "Gemini Agent", en: "Gemini Agent" }, copilot: { fr: "Agents, appelés avec /", en: "Agents, called with /" } },
  { idea: { fr: "Paquet tout-en-un", en: "All-in-one pack" }, claude: { fr: "Plugins", en: "Plugins" }, chatgpt: { fr: "Pas d'équivalent vérifié", en: "No verified equivalent" }, gemini: { fr: "Pas d'équivalent vérifié", en: "No verified equivalent" }, copilot: { fr: "Plugins", en: "Plugins" } },
];
