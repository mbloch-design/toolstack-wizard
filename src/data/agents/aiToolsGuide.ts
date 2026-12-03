/*
 * « Les outils IA, en clair » (/agents/start, 03/12/2026): the words a freelancer meets around AI assistants, each
 * one in a sentence, with an example from a freelance day and when to use it. One idea per sentence, 20 words at most.
 * The vendors' names for each idea are checked in their help centres (sources at the end); they change often, so the
 * page names the idea first and the products after.
 */
import type { Pair } from "@/lib/agents";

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
      },
      {
        id: "memory",
        name: { fr: "Les instructions et la mémoire", en: "Instructions and memory" },
        what: { fr: "Ce que l'assistant retient de toi d'une conversation à l'autre.", en: "What the assistant keeps about you from one chat to the next." },
        example: { fr: "Tu lui dis une fois que tu tutoies tes clients. Il s'en souvient ensuite.", en: "You tell it once that you are informal with clients. It remembers after that." },
        when: { fr: "Dès que tu te répètes d'une conversation à l'autre.", en: "As soon as you repeat yourself from one chat to the next." },
      },
      {
        id: "projects",
        name: { fr: "Les projets", en: "Projects" },
        what: { fr: "Un dossier qui garde tes fichiers et tes consignes pour un même sujet.", en: "A folder that keeps your files and instructions for one subject." },
        example: { fr: "Un projet « Client Dupont » garde le brief et les devis. L'assistant les relit à chaque demande.", en: "A « Client Dupont » project keeps the brief and the quotes. The assistant rereads them every time." },
        when: { fr: "Pour un client ou un travail que tu suis dans la durée.", en: "For a client or a piece of work you follow over time." },
        names: { fr: "Projets chez Claude et ChatGPT. Les GPTs et les Gems sont des assistants sur mesure du même genre.", en: "Projects in Claude and ChatGPT. GPTs and Gems are custom assistants of the same kind." },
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
        link: { to: "/mcp", label: { fr: "Les serveurs MCP comparés", en: "The MCP servers compared" } },
      },
      {
        id: "skills",
        name: { fr: "Les skills", en: "Skills" },
        what: { fr: "Une méthode de travail que l'assistant relit avant d'agir.", en: "A way of working the assistant rereads before it acts." },
        example: { fr: "Avec le skill Word, ton devis arrive en vrai fichier Word, à ton format.", en: "With the Word skill, your quote arrives as a real Word file, in your format." },
        when: { fr: "Pour une tâche que tu refais souvent, toujours de la même façon.", en: "For a task you do often, always the same way." },
        link: { to: "/skills", label: { fr: "Les skills analysés", en: "The skills, analysed" } },
      },
      {
        id: "plugins",
        name: { fr: "Les plugins", en: "Plugins" },
        what: { fr: "Un paquet qui réunit des skills, des connecteurs et des commandes pour un métier.", en: "A pack that brings skills, connectors and commands together for one trade." },
        example: { fr: "Un plugin marketing installe d'un coup ses méthodes et ses accès.", en: "A marketing plugin installs its methods and its access in one go." },
        when: { fr: "Pour équiper ton assistant d'un coup, plutôt que pièce par pièce.", en: "To equip your assistant in one go, rather than piece by piece." },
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
        names: { fr: "Claude dans Chrome, par exemple.", en: "Claude in Chrome, for example." },
      },
      {
        id: "agents",
        name: { fr: "Les agents", en: "Agents" },
        what: { fr: "Une IA qui enchaîne seule plusieurs étapes pour finir une tâche.", en: "An AI that chains several steps on its own to finish a task." },
        example: { fr: "« Prépare mon point du lundi » : il lit tes mails et ton agenda, puis rédige la note.", en: "« Prepare my Monday update »: it reads your mail and calendar, then writes the note." },
        when: { fr: "Pour une tâche longue. Garde la main sur ce qui envoie, supprime ou paie.", en: "For a long task. Keep control of what sends, deletes or pays." },
        names: { fr: "Cowork chez Claude, mode agent chez ChatGPT, Gemini Agent chez Google.", en: "Cowork in Claude, agent mode in ChatGPT, Gemini Agent at Google." },
      },
      {
        id: "automations",
        name: { fr: "Les automatisations", en: "Automations" },
        what: { fr: "Un scénario fixe qui tourne seul : quand ceci arrive, fais cela.", en: "A fixed scenario that runs on its own: when this happens, do that." },
        example: { fr: "Chaque facture payée s'ajoute à ton tableau de suivi, sans toi.", en: "Each paid invoice goes into your tracking sheet, without you." },
        when: { fr: "Pour une suite d'étapes qui ne change jamais. Un agent, lui, choisit ses étapes.", en: "For a chain of steps that never changes. An agent chooses its own steps." },
        names: { fr: "Zapier et Make, par exemple.", en: "Zapier and Make, for example." },
      },
    ],
  },
  {
    id: "dev",
    title: { fr: "Pour les développeurs", en: "For developers" },
    lead: { fr: "Tu peux t'en passer pour travailler.", en: "You can do without it to work." },
    concepts: [
      {
        id: "api",
        name: { fr: "L'API", en: "The API" },
        what: { fr: "L'accès direct au modèle, pour qui code son propre outil.", en: "Direct access to the model, for those who code their own tool." },
        example: { fr: "Un développeur branche Claude dans le logiciel de sa cliente.", en: "A developer plugs Claude into a client's software." },
        when: { fr: "Seulement si tu construis un outil. Pour travailler, l'assistant suffit.", en: "Only if you build a tool. To work, the assistant is enough." },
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
export const AI_TOOLS_SOURCES: { label: string; url: string }[] = [
  { label: "Claude — Use connectors to extend Claude's capabilities", url: "https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities" },
  { label: "Claude — Use skills in Claude", url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
  { label: "Claude — Use plugins in Claude", url: "https://support.claude.com/en/articles/13837440-use-plugins-in-claude" },
  { label: "Claude — Get started with Claude in Chrome", url: "https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome" },
  { label: "Claude — Get started with Claude Cowork", url: "https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork" },
  { label: "ChatGPT — Projects in ChatGPT", url: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt" },
  { label: "ChatGPT — Connected apps in ChatGPT", url: "https://help.openai.com/en/articles/11487775-connected-apps-in-chatgpt" },
  { label: "ChatGPT — GPTs in ChatGPT", url: "https://help.openai.com/en/articles/8554407-gpts-in-chatgpt" },
  { label: "Gemini — Use Gems in Gemini Apps", url: "https://support.google.com/gemini/answer/15146780" },
  { label: "Gemini — Use Gemini Agent for multi-step tasks", url: "https://support.google.com/gemini/answer/16596215" },
];
