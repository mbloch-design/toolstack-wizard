/*
 * « ToolTrim dans ton assistant » (/agents/connect, 26/12/2026): how to plug ToolTrim's own MCP server (api/_mcp.ts) into an
 * assistant, what to ask it, what it does not do. Steps read on the vendors' pages on 26/12/2026 (sources at the end).
 */
import type { Pair } from "../../lib/agents";

export const CONNECT_ADDRESS = "https://tooltrim.com/api/mcp";
export const CONNECT_CHECKED = "2026-12-26";
/**
 * The one line to paste (29/12/2026): it points to a guide the assistant reads, public/<lang>/agents/connect.md. The same
 * steps as below, kept in step by src/test/agents/connectGuide.test.ts.
 */
export const CONNECT_LINE: Pair = {
  fr: "Lis https://tooltrim.com/fr/agents/connect.md et branche ToolTrim à mon assistant.",
  en: "Read https://tooltrim.com/en/agents/connect.md and connect ToolTrim to my assistant.",
};

/** The same, with « Ma stack » (29/12/2026): its own address asks for the account, read-only (public/<lang>/agents/connect-stack.md). */
export const CONNECT_STACK_ADDRESS = "https://tooltrim.com/api/mcp/stack";
export const CONNECT_STACK_LINE: Pair = {
  fr: "Lis https://tooltrim.com/fr/agents/connect-stack.md et branche ToolTrim et ma stack à mon assistant, en lecture seule.",
  en: "Read https://tooltrim.com/en/agents/connect-stack.md and connect ToolTrim and my stack to my assistant, read-only.",
};

/** With « Publier des avis »: alone, then with the stack. Same address: what the assistant may do is chosen on the agreement page. */
const CONNECT_REVIEWS_LINE: Pair = {
  fr: "Lis https://tooltrim.com/fr/agents/connect-stack.md et branche ToolTrim à mon assistant. Je veux qu'il puisse publier des avis à ma place.",
  en: "Read https://tooltrim.com/en/agents/connect-stack.md and connect ToolTrim to my assistant. I want it to be able to publish reviews for me.",
};
const CONNECT_BOTH_LINE: Pair = {
  fr: "Lis https://tooltrim.com/fr/agents/connect-stack.md et branche ToolTrim et ma stack à mon assistant. Je veux qu'il puisse lire ma stack et publier des avis à ma place.",
  en: "Read https://tooltrim.com/en/agents/connect-stack.md and connect ToolTrim and my stack to my assistant. I want it to be able to read my stack and publish reviews for me.",
};
export const connectLine = (lang: "fr" | "en", stack: boolean, reviews: boolean) =>
  (reviews ? (stack ? CONNECT_BOTH_LINE : CONNECT_REVIEWS_LINE) : stack ? CONNECT_STACK_LINE : CONNECT_LINE)[lang];

type ConnectClient = "claude" | "chatgpt" | "claude-code" | "codex";
export const CONNECT_HOWTO: Record<ConnectClient, { source: string; steps: Pair[]; address?: string; commands?: string[] }> = {
  claude: {
    source: "https://claude.com/docs/connectors/custom/add-unlisted",
    address: CONNECT_ADDRESS,
    steps: [
      { fr: "Dans Claude, ouvre Personnaliser > Connecteurs (Customize > Connectors).", en: "In Claude, open Customize > Connectors." },
      { fr: "Clique sur « Ajouter », puis « Ajouter un connecteur personnalisé ».", en: "Click “Add”, then “Add custom connector”." },
      { fr: "Colle l'adresse ci-dessous et valide. Il n'y a pas de compte à créer.", en: "Paste the address below and confirm. There is no account to create." },
    ],
  },
  chatgpt: {
    source: "https://developers.openai.com/api/docs/guides/developer-mode",
    address: CONNECT_ADDRESS,
    steps: [
      { fr: "Sur ordinateur, ouvre chatgpt.com/plugins, clique sur « + » puis « Add custom MCP server ».", en: "On a computer, open chatgpt.com/plugins, click “+” then “Add custom MCP server”." },
      { fr: "Nomme-le ToolTrim, colle l'adresse ci-dessous et choisis « No authentication ».", en: "Name it ToolTrim, paste the address below and choose “No authentication”." },
      { fr: "Clique sur « Create as a plugin », installe-le, puis tape @ dans une conversation pour l'appeler.", en: "Click “Create as a plugin”, install it, then type @ in a chat to call it." },
    ],
  },
  "claude-code": {
    source: "https://code.claude.com/docs/en/mcp",
    commands: [`claude mcp add --transport http --scope user tooltrim ${CONNECT_ADDRESS}`],
    steps: [
      { fr: "Colle cette commande dans ton terminal.", en: "Paste this command in your terminal." },
      { fr: "Relance Claude Code et pose ta question.", en: "Restart Claude Code and ask your question." },
    ],
  },
  codex: {
    source: "https://learn.chatgpt.com/docs/extend/mcp",
    commands: [`codex mcp add tooltrim --url ${CONNECT_ADDRESS}`],
    steps: [
      { fr: "Colle cette commande dans ton terminal.", en: "Paste this command in your terminal." },
      { fr: "Relance Codex et pose ta question.", en: "Restart Codex and ask your question." },
    ],
  },
};

/** One request per kind of answer: a search by need, a server's pitfalls, a tool's verdict, the read-only servers. */
export const CONNECT_ASKS: Pair[] = [
  { fr: "Avec ToolTrim, quel logiciel de facturation puis-je brancher à Claude ?", en: "With ToolTrim, which invoicing software can I plug into Claude?" },
  { fr: "D'après ToolTrim, quels sont les pièges avant de brancher Stripe à mon assistant ?", en: "According to ToolTrim, what are the pitfalls before I plug Stripe into my assistant?" },
  { fr: "Demande à ToolTrim si Notion vaut son prix quand on travaille seul.", en: "Ask ToolTrim whether Notion is worth its price when you work alone." },
  { fr: "Dans ToolTrim, quels serveurs MCP lisent mes données sans rien modifier ?", en: "In ToolTrim, which MCP servers read my data without changing anything?" },
];

export const CONNECT_GETS: { id: "verdict" | "situations" | "pitfalls"; title: Pair; text: Pair }[] = [
  { id: "verdict", title: { fr: "Un avis, pas une liste", en: "A verdict, not a list" }, text: { fr: "Pour qui l'outil vaut le coup, pour qui non, et son prix avec la date de vérification.", en: "Who the tool is worth it for, who should skip it, and its price with the date we checked." } },
  { id: "situations", title: { fr: "Des situations de travail", en: "Real work situations" }, text: { fr: "Ce que ton assistant peut faire dans l'outil, avec la demande à copier.", en: "What your assistant can do in the tool, with the request to copy." } },
  { id: "pitfalls", title: { fr: "Les pièges, avec leur source", en: "Pitfalls, with their source" }, text: { fr: "Ce qui peut coincer, comment l'éviter, et la page qui le prouve.", en: "What can go wrong, how to avoid it, and the page that backs it." } },
];

export const CONNECT_FAQ: { q: Pair; a: Pair }[] = [
  {
    q: { fr: "Que peut faire ToolTrim dans mon assistant ?", en: "What can ToolTrim do in my assistant?" },
    a: { fr: "Chercher et lire nos fiches, rien d'autre. Il ne voit ni tes fichiers, ni tes autres outils, et ne modifie rien.", en: "Search and read our sheets, nothing else. It sees neither your files nor your other tools, and changes nothing." },
  },
  {
    q: { fr: "ToolTrim garde-t-il mes questions ?", en: "Does ToolTrim keep my questions?" },
    a: { fr: "Non. Ton assistant nous envoie quelques mots de recherche, on répond, et on ne les enregistre pas. Il n'y a ni compte, ni clé.", en: "No. Your assistant sends us a few search words, we answer, and we do not record them. There is no account and no key." },
  },
  {
    q: { fr: "Est-ce gratuit ?", en: "Is it free?" },
    a: { fr: "Oui, de notre côté. Claude accepte un seul connecteur personnalisé sur son offre gratuite. En équipe, c'est un propriétaire de l'espace qui l'ajoute.", en: "Yes, on our side. Claude accepts a single custom connector on its free plan. On a team plan, an owner of the workspace adds it." },
  },
  {
    q: { fr: "Puis-je me fier à la réponse ?", en: "Can I trust the answer?" },
    a: { fr: "Ton assistant peut mal résumer une fiche. Chaque réponse contient le lien de la page : ouvre-la avant de payer ou de brancher un outil.", en: "Your assistant can sum up a sheet badly. Every answer holds the page's link: open it before you pay or plug a tool in." },
  },
];

export const CONNECT_SOURCES: { label: Pair; url: string }[] = [
  { label: { fr: "Claude : ajouter un connecteur personnalisé", en: "Claude: add a custom connector" }, url: "https://claude.com/docs/connectors/custom/add-unlisted" },
  { label: { fr: "ChatGPT : ajouter un serveur MCP", en: "ChatGPT: add an MCP server" }, url: "https://developers.openai.com/api/docs/guides/developer-mode" },
  { label: { fr: "Claude Code : serveurs MCP", en: "Claude Code: MCP servers" }, url: "https://code.claude.com/docs/en/mcp" },
  { label: { fr: "Codex : serveurs MCP", en: "Codex: MCP servers" }, url: "https://learn.chatgpt.com/docs/extend/mcp" },
];
