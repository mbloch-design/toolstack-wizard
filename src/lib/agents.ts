/*
 * The agents section (S1, 16/11/2026): official MCP servers and skills of the catalogue's tools.
 * Data: research/mcp and research/skills, projected by scripts/project-agents.mjs into src/data/agents/.
 * Closed vocabularies: scripts/lib/agent-access.mjs.
 */
import type { AgentCapabilityKind } from "@/data/types";

export type Pair = { fr: string; en: string };
export type Assistant = "claude" | "chatgpt" | "gemini" | "copilot" | "other";
/** An install row: the vendor's own text to copy (command, address, configuration), or steps to read, in both languages (step 9). */
export type InstallRow = { client: string; type: "command" | "url" | "config"; value: string } | { client: string; type: "steps"; value: Pair };
export type CopyRow = Extract<InstallRow, { value: string }>;
/** A row whose value is the vendor's text to copy (not steps to read). */
export const isCopyRow = (row: InstallRow): row is CopyRow => row.type !== "steps";

export interface McpSheet {
  slug: string; name: string; publisher: string; official: true; host_tool: string; category: string | null;
  summary: Pair; verified_on: string; status?: "ga" | "beta";
  /** The search snippet, 140 to 155 signs (step 9). */
  meta_description: Pair;
  /** Projected: the host tool's name in the catalogue, and its social image when one is local (step 9). */
  host_name?: string; og_image?: string;
  /** One sentence written for the card. */
  card?: Pair;
  /** ToolTrim's words (S1 bis): example requests, for whom it is and is not. */
  examples?: Pair[]; for?: Pair; not_for?: Pair;
  /** Gestures to stay in control, the plan in plain words, first requests, what to check when it fails (vendor docs). */
  control?: { title: Pair; icon: "account" | "admin" | "cut" | "confirm" | "limit" | "read" | "cost" | "log"; fr: string; en: string }[]; plan_words?: { common: Pair; advanced?: Pair };
  /** Technical notes, for the folded technical details only. */
  tech_notes?: Pair[];
  /** The permissions table (lot 15): one row per kind of action, with concrete examples. */
  permissions?: { kind: "read" | "write" | "delete" | "send" | "pay"; examples: Pair }[];
  first_requests?: { read: Pair[]; write?: { ask: Pair; check: Pair } }; troubleshoot?: Pair[];
  transport?: "remote" | "local"; auth?: ("oauth" | "key" | "none")[]; access?: "read" | "read_write" | "docs_only"; access_checked?: boolean;
  plan: "all" | "paid" | "specific" | "unknown"; plan_note?: Pair;
  capabilities?: { kind: AgentCapabilityKind; fr: string; en: string }[];
  setup?: { assistant: Assistant; how: "connector" | "plugin" | "url" | "local" }[];
  safeguards?: ("human_confirmation" | "admin_controls" | "scoped_keys" | "no_delete")[];
  tools?: { name: string; kind: AgentCapabilityKind; fr: string; en: string }[]; tools_note?: Pair;
  install: InstallRow[]; clients?: string[]; skills?: string[]; note?: Pair;
  /** Claude's directory page: « Ouvrir dans Claude » and the month added (never the tool list). */
  claude_directory?: { url: string; added: string; read_on: string };
  docs_url: string; sources: { label: string; url: string }[];
  /** A freelancer's advice to another (19/11/2026): sourced, never « tested »; the verdict leads the sheet. */
  advice?: McpAdvice;
}

export type SituationIcon = "meeting" | "week" | "invoice" | "post" | "deck" | "feedback" | "link" | "unpaid" | "chat" | "design" | "chart" | "shop" | "automation" | "task" | "email" | "form" | "web" | "doc" | "search" | "data" | "social" | "calendar";
/** A situation's pencil scene (19/11), drawn in src/ds/Situation/SituationArt.tsx; the guard (scripts/lib/agent-access.mjs,
 *  SITUATION_SCENES) holds the same list. A situation without one keeps its icon round. */
export type SituationScene =
  | "notion-meeting"
  | "notion-week"
  | "notion-invoice"
  | "canva-post"
  | "canva-deck"
  | "canva-feedback"
  | "stripe-invoice"
  | "stripe-link"
  | "stripe-unpaid"
  | "ahrefs-report"
  | "ahrefs-links"
  | "ahrefs-ideas"
  | "airtable-followup"
  | "airtable-prospects"
  | "airtable-table"
  | "buffer-draft"
  | "buffer-stats"
  | "calendly-slots"
  | "calendly-week"
  | "calendly-friday"
  | "clickup-hours"
  | "clickup-task"
  | "figmad-code"
  | "figmad-colors"
  | "figmad-figjam"
  | "figma-spec"
  | "figma-journey"
  | "figma-screen"
  | "ga-report"
  | "ga-live"
  | "ga-convert"
  | "hubspot-call"
  | "hubspot-pipeline"
  | "hubspot-campaign"
  | "make-invoice"
  | "make-scenarios"
  | "make-report"
  | "miro-recap"
  | "miro-kickoff"
  | "shopify-sales"
  | "shopify-stock"
  | "shopify-promo"
  | "slack-catchup"
  | "slack-file"
  | "slack-reply"
  | "tally-form"
  | "tally-feedback"
  | "tally-signups"
  | "webflow-draft"
  | "webflow-links"
  | "webflow-publish"
  | "zapier-followup"
  | "zapier-task"
  | "zapier-sheet";
export type AdviceIcon = "title" | "database" | "approve" | "suggest" | "click" | "guest" | "slow" | "limit" | "rights" | "brief" | "refine" | "copy" | "brand" | "settings" | "draft" | "credits" | "link" | "admin" | "sandbox" | "amount" | "key" | "mail" | "invoice" | "confirm" | "blocked" | "session";
export type Sourced = Pair & { title: Pair; source: string; community?: boolean; icon: AdviceIcon };
export interface McpAdvice {
  /** R5: the day the advice was last read again against its sources (AAAA-MM-JJ). Not shown: the sheet shows verified_on. */
  checked_on: string;
  verdict: Pair & { source: string };
  /** The peer's introduction to « D'un free à l'autre »: the scene, in a human voice. */
  intro: Pair;
  situations: { title: Pair; ask: Pair; gain: Pair; source: string; icon: SituationIcon; scene?: SituationScene }[];
  tips: Sourced[];
  pitfalls: (Sourced & { workaround?: Pair })[];
  sources: { label: string; url: string }[];
}

export interface SkillAdvice {
  verdict: Pair & { source: string };
  /** What the skill does, in one or two sentences, for someone who does not know what a skill is. */
  what: Pair;
  /** The header (26/11/2026): a benefit line, a before/after, three short markers (what it is, what it takes, the install). */
  tagline: Pair; without: Pair; with: Pair; facts: Pair[];
  /** The lead of « C'est quoi, ce skill ? »: what a skill is, here, in plain words. */
  intro: Pair;
  /** How to check it is active (or, once added, that the assistant sees it). */
  verify: Pair;
  /** Our view: who it is for, who it is not for. */
  for: Pair; not_for: Pair;
  /** The vendor's page or repository the skill comes from. */
  origin: { label: string; url: string };
  contains: Pair[]; limits: Pair[];
  situations: McpAdvice["situations"];
  tips: Sourced[];
  pitfalls: (Sourced & { workaround: Pair })[];
  sources: { label: string; url: string }[];
}

export interface SkillSheet {
  slug: string; name: string; publisher: string; official: true; host_tool: string; server: string | null; category: string | null;
  summary: Pair; agents: string[]; install: InstallRow[]; requires?: Pair; verified_on: string; status?: "ga" | "beta";
  host_name?: string; og_image?: string;
  docs_url: string; sources: { label: string; url: string }[];
  /** Step 9 (18/11/2026), from the vendor's pages: what it does for you, a request to try, the search snippet, a readable name. */
  use_case?: Pair; example?: Pair; meta_description?: Pair; display_name?: Pair;
  /** R4 (25/11/2026): the lighter freelancer's advice, a verdict, one or two situations, two or three tips. */
  advice?: SkillAdvice;
  /** « everyone »: a non-developer follows its steps (settings in Claude), though it has install rows. */
  audience?: "everyone";
  /** R4 v3: the five decision cues. */
  provenance?: "official" | "vendor" | "community"; works_with?: ("claude_web" | "chatgpt" | "code_tool")[]; setup_minutes?: number;
  risk?: Pair & { level: "read_only" | "runs_code" | "network" }; checked_on?: string;
  /** « Analyse ToolTrim »: found by a script in the SKILL.md, never a guarantee. */
  analysis?: { score?: number; grade?: "A" | "B" | "C" | "D"; checked_on: string; scripts: string[]; runs?: string[]; packages: string[]; network: string[]; license: { id: string; redistribute: boolean } };
  vitality?: { stars: number; last_update: string; read_on: string };
  install_where?: Pair;
  /** A sheet laid out like the directories, with a step-by-step install card per assistant. */
  layout?: "directory"; tags?: Pair[];
  /** The catalogue tool this skill is about when it is not its host (Word: Microsoft 365): the sheet links to its tool page. */
  linked_tool?: string;
  install_guide?: { claude_web: { steps: (Pair & { link?: { url: string; label: Pair }; note?: Pair })[] }; code: Record<"project" | "global" | "once", { command: string; where: Pair }> & { prompt?: { text: Pair; where: Pair } } };
  /** The reference sheet (skills.sh): public figures, each with its source and date; third-party audits as the service shows them. */
  /** The cost line of the panel when the skill needs an account (« Il faut un compte Canva… »). */
  cost_note?: Pair;
  metrics?: { read_on: string; source: { label: string; url: string }; repo: string; repo_url: string; installs: number; first_seen: string; audits: { name: string; result: "pass" | "warn" | "fail"; /** The service's own page for this audit. */ url: string; audited_on?: string; /** Snyk's own risk word, when it gives one. */ level?: string; /** Why, in our words, from the audit page. */ reason?: Pair }[] };
  /** Four points of ours before the SKILL.md: what it does, when to use it, what it does not do. */
  summary_points?: Pair[];
  /** The SKILL.md we serve (only under a licence that allows it), and where it comes from. */
  skill_md?: { path: string; source: string; license: string; lines: number; zip?: { path: string; bytes: number } };
}

/** A skill's name for people: its readable name when it has one, else its own. */
export const skillTitle = (skill: Pick<SkillSheet, "name" | "display_name">, lang: Lang) => (skill.display_name ? (lang === "en" ? skill.display_name.en : skill.display_name.fr) : skill.name);

/**
 * A skill a non-developer can use (step 5, 17/11): nothing to install, it ships with the connected server (Notion
 * Skills, Zapier's). The others go through a coding tool (a command, a plugin, a file): they are « pour développeurs ».
 */
export const forEveryone = (skill: Pick<SkillSheet, "install"> & { audience?: "everyone" }) => skill.audience === "everyone" || !skill.install.length;

/**
 * A skill card's foot (step 5, 17/11): where it goes, the decision a reader makes. « Sans installation » when it ships
 * with the server; otherwise the coding tools the vendor documents (« Dans Claude Code, Codex, Grok Build »), four named
 * at most. Never « Skill » or the vendor, already on the card.
 */
export function skillFoot(skill: { everyone?: boolean; installless?: boolean; install?: InstallRow[]; agents: string[] }, lang: Lang): CardFact[] {
  const en = lang === "en";
  const everyone = skill.everyone ?? (skill.install ? forEveryone({ install: skill.install }) : false);
  if (everyone) return [{ kind: "ready", text: skill.installless === false ? (en ? "No code needed" : "Sans coder") : (en ? "No install" : "Sans installation") }];
  // One line on a card: a former name in brackets (« Grok Build (ex-Cursor) ») stays for the sheet.
  const tools = skill.agents.filter((a) => a !== "any").map((a) => clientName(a, lang).replace(/ \(ex-.+\)$/, ""));
  // Four or fewer are all named; past that, three and how many more (« et 3 autres »).
  const more = tools.length - 3;
  const named = tools.length > 4 ? `${tools.slice(0, 3).join(", ")}${en ? ` and ${more} more` : ` et ${more} autres`}` : tools.join(", ");
  return [{ kind: "install", text: tools.length ? (en ? `In ${named}` : `Dans ${named}`) : (en ? "In a coding tool" : "Dans un outil de code") }];
}

export interface McpCard {
  slug: string; name: string; publisher: string; host_tool: string; host_name?: string; category: string | null; summary: Pair; card?: Pair;
  status?: "ga" | "beta"; transport?: "remote" | "local"; auth?: ("oauth" | "key" | "none")[]; access?: string; access_checked?: boolean;
  plan: McpSheet["plan"]; kinds: AgentCapabilityKind[]; capability_kinds: AgentCapabilityKind[]; one_click: Assistant[]; clients?: string[];
  setup?: McpSheet["setup"]; safeguards?: McpSheet["safeguards"]; for?: Pair; not_for?: Pair;
  tools: number; skills: number;
  /** How many of the catalogue's stacks hold the host tool (the hub's « À la une » order). */
  in_stacks: number;
  verified_on: string;
}

export interface SkillCard {
  slug: string; name: string; publisher: string; host_tool: string; server: string | null; category: string | null;
  summary: Pair; agents: string[]; verified_on: string; display_name?: Pair;
  /** Usable without a coding tool (forEveryone, projected). */
  everyone: boolean;
  /** R4: ToolTrim's grade, a free's « for whom » line, the date of the check. */
  safety?: SafetyLevel; for?: Pair; tagline?: Pair; recommended?: boolean; checked_on?: string;
  works_with?: ("claude_web" | "chatgpt" | "code_tool")[];
}

export type Lang = "fr" | "en";
/**
 * French typography for everything the section renders: a non-breaking space inside « » and before : ; ? !, so a
 * guillemet or a colon never ends up alone at a line's start or end (17/11). English text is left as it is.
 */
export const typo = (text: string) => text
  .replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»")
  .replace(/ ([:;?!])/g, "\u00a0$1");
export const say = (lang: Lang, pair: Pair | readonly [string, string]) =>
  typo(Array.isArray(pair) ? (lang === "en" ? pair[1] : pair[0]) : lang === "en" ? (pair as Pair).en : (pair as Pair).fr);

/** Names of the clients the vendors name; anything else is shown as written. */
const CLIENT_NAMES: Record<string, string> = {
  claude: "Claude", chatgpt: "ChatGPT", gemini: "Gemini", copilot: "Copilot", "claude-code": "Claude Code", cursor: "Grok Build (ex-Cursor)",
  "vs-code": "VS Code", codex: "Codex", replit: "Replit", linear: "Linear", warp: "Warp", devin: "Devin", antigravity: "Antigravity",
  lovable: "Lovable", perplexity: "Perplexity", grok: "Grok", notion: "Notion", zapier: "Zapier", slack: "Slack", clickup: "ClickUp",
};
export const clientName = (slug: string, lang: Lang) =>
  slug === "any" ? (lang === "en" ? "Any MCP client" : "Tout client MCP") : CLIENT_NAMES[slug] ?? slug;

export const KIND_WORDS: Record<AgentCapabilityKind, readonly [string, string]> = {
  read: ["Lire", "Read"], write: ["Créer et modifier", "Create and edit"], delete: ["Supprimer", "Delete"],
  send: ["Envoyer, publier", "Send, publish"], pay: ["Payer", "Pay"],
};
/** Riskiest first: what a freelancer checks before connecting. */
export const RISK_ORDER: AgentCapabilityKind[] = ["pay", "delete", "send", "write", "read"];

// Surface words without jargon (S1 bis): « en ligne », « connexion à ton compte », never « distant » or « OAuth ».
export const TRANSPORT_WORDS = { remote: ["En ligne", "Online"], local: ["Sur ton ordinateur", "On your computer"] } as const;
export const AUTH_WORDS = { oauth: ["Connexion à ton compte", "Sign in to your account"], key: ["Clé d'accès", "Access key"], none: ["Aucune", "None"] } as const;
export const PLAN_WORDS = {
  all: ["Tous les forfaits", "Every plan"], paid: ["Forfaits payants", "Paid plans"],
  specific: ["Certains forfaits", "Some plans"], unknown: ["Forfait non précisé", "Plan not stated"],
} as const;
export const HOW_WORDS = {
  connector: ["connecteur intégré", "built-in connector"], plugin: ["application à ajouter", "app to add"],
  url: ["adresse du serveur à coller", "server address to paste"], local: ["installation sur l'ordinateur", "install on your computer"],
} as const;
export const SAFEGUARD_WORDS = {
  human_confirmation: ["Confirmation avant certaines actions", "Asks before some actions"],
  admin_controls: ["Réglages pour l'administrateur", "Admin controls"],
  scoped_keys: ["Accès limitable à une partie du compte", "Access can be limited to part of the account"],
  no_delete: ["Aucune suppression possible", "Cannot delete"],
} as const;

/** A need of the hub (research/agents/needs.json, projected): it leads to a server sheet and quotes one of its requests. */
export interface Need { id: string; fr: string; en: string; server: string; example: Pair; also: string[] }
/** ToolTrim's words for one server, read by the tool page's gateway: one request, for whom. */
/** ToolTrim's words per server for the tool pages (src/data/agents/advice.json): the freelancer's verdict and the first
 *  situation of the sheet (R3, 20/11), and the older example request. */
export interface Advice { examples?: Pair[]; for?: Pair; verdict?: Pair; situation?: McpAdvice["situations"][number] }

const ASSISTANT_NAMES = { claude: "Claude", chatgpt: "ChatGPT", gemini: "Gemini", copilot: "Copilot" } as const;
const ASSISTANT_ORDER: Assistant[] = ["claude", "chatgpt", "gemini", "copilot", "other"];
type Setup = NonNullable<McpSheet["setup"]>;

/** The assistants the vendor documents, Claude and ChatGPT first, « another assistant » last. */
export const assistantsOf = (setup: Setup | undefined) => ASSISTANT_ORDER.filter((a) => setup?.some((way) => way.assistant === a));
export const assistantLabel = (assistant: Assistant, lang: Lang) =>
  assistant === "other" ? (lang === "en" ? "Another assistant" : "Un autre assistant") : ASSISTANT_NAMES[assistant];
/** « Claude, ChatGPT ou Gemini »: the named assistants only. */
export function assistantWords(setup: Setup | undefined, lang: Lang) {
  const named = assistantsOf(setup).filter((a) => a !== "other").map((a) => ASSISTANT_NAMES[a as keyof typeof ASSISTANT_NAMES]);
  if (!named.length) return setup?.length ? (lang === "en" ? "Any assistant that accepts a server address" : "Tout assistant qui accepte l'adresse d'un serveur") : null;
  const last = named.pop()!;
  return named.length ? `${named.join(", ")} ${lang === "en" ? "or" : "ou"} ${last}` : last;
}

/**
 * Plugging in three steps, composed from the documented way (connector, app, address, install) and sign-in.
 * Empty when the vendor documents no way for this assistant.
 */
export function plugSteps(sheet: Pick<McpSheet, "setup" | "auth">, assistant: Assistant, toolName: string, lang: Lang): string[] {
  const way = sheet.setup?.find((w) => w.assistant === assistant);
  if (!way) return [];
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  const who = assistant === "other" ? t("ton assistant", "your assistant") : ASSISTANT_NAMES[assistant];
  const first = {
    connector: t(`Dans ${who}, ouvre la liste des connecteurs et choisis ${toolName}.`, `In ${who}, open the list of connectors and pick ${toolName}.`),
    plugin: t(`Dans ${who}, ajoute l'application ${toolName} depuis la liste des applications.`, `In ${who}, add the ${toolName} app from the list of apps.`),
    url: t(`Copie l'adresse du serveur, en fin de fiche, et ajoute-la à ${who} comme connecteur personnalisé.`, `Copy the server address, at the end of this page, and add it to ${who} as a custom connector.`),
    local: t(`Installe le serveur sur ton ordinateur avec les instructions de fin de fiche, puis déclare-le dans ${who}.`, `Install the server on your computer with the instructions at the end of this page, then declare it in ${who}.`),
  }[way.how];
  const auth = sheet.auth ?? [];
  const second = auth.includes("oauth")
    ? t(`Connecte-toi à ton compte ${toolName} et lis les accès demandés avant d'accepter.`, `Sign in to your ${toolName} account and read the access requested before accepting.`)
    : auth.includes("key")
      ? t(`Crée une clé d'accès dans ${toolName} et colle-la quand ${who} la demande.`, `Create an access key in ${toolName} and paste it when ${who} asks for it.`)
      : t(`Autorise l'accès à ton compte ${toolName} quand ${who} le demande.`, `Allow access to your ${toolName} account when ${who} asks.`);
  const third = t("Commence par une demande qui ne fait que lire, puis élargis.", "Start with a request that only reads, then widen.");
  return [first, second, third];
}

type Guarded = { kinds: AgentCapabilityKind[]; safeguards?: McpSheet["safeguards"]; status?: "ga" | "beta" };
/** What the risk is said from: the capability lines a card shows (its tools only when it has none). */
export const guardOf = (card: McpCard): Guarded => ({ kinds: card.capability_kinds, safeguards: card.safeguards, status: card.status });
/** The risk in one sentence, from the riskiest documented action. */
export function riskSentence({ kinds, safeguards, status }: Guarded, lang: Lang) {
  const t = (fr: string, en: string) => (lang === "en" ? en : fr);
  const asks = safeguards?.includes("human_confirmation");
  let said: string;
  if (kinds.includes("pay")) said = asks ? t("Peut déplacer de l'argent, après ta confirmation.", "Can move money, after your confirmation.") : t("Peut payer en ton nom.", "Can pay in your name.");
  else if (kinds.includes("send")) said = asks ? t("Peut publier ou envoyer en ton nom ; il demande confirmation avant certaines actions.", "Can publish or send in your name; it asks before some actions.") : t("Peut publier ou envoyer en ton nom, sans confirmation documentée.", "Can publish or send in your name, with no documented confirmation.");
  else if (kinds.includes("delete")) said = t("Peut supprimer : commence par des demandes qui ne font que lire.", "Can delete: start with requests that only read.");
  else if (kinds.includes("write")) said = t("Peut créer et modifier, pas supprimer.", "Can create and edit, not delete.");
  else if (kinds.includes("read")) said = t("Ne fait que lire : rien n'est modifié.", "Only reads: nothing is changed.");
  else said = t("Ce qu'il peut faire n'est pas détaillé par l'éditeur.", "What it can do is not detailed by the vendor.");
  return status === "beta" ? `${said} ${t("En bêta.", "In beta.")}` : said;
}

/** Our call on a tool of the visitor's stack: plug it, plug it with care, or not yet. */
export type StackCall = "plug" | "careful" | "not_yet";
export function stackCall(card: Guarded | null): StackCall {
  if (!card) return "not_yet";
  if (card.status === "beta" || card.kinds.includes("pay")) return "careful";
  if (card.kinds.includes("send") && !card.safeguards?.includes("human_confirmation")) return "careful";
  return "plug";
}
export const STACK_CALL_WORDS: Record<StackCall, readonly [string, string]> = {
  plug: ["À brancher", "Plug it in"], careful: ["Avec prudence", "With care"], not_yet: ["Pas encore", "Not yet"],
};

/** « Connexion à ton compte ou clé d'accès »: the sign-in ways in one phrase. */
export const authWords = (auth: NonNullable<McpSheet["auth"]>, lang: Lang) =>
  auth.map((a, i) => { const word = say(lang, AUTH_WORDS[a]); return i ? word.charAt(0).toLowerCase() + word.slice(1) : word; }).join(lang === "en" ? " or " : " ou ");

/**
 * A fact at a card's foot; the card draws the icon of its kind. A server card says how it plugs into your assistant
 * and the gravest thing it can do (step 4, 17/11: no technical words such as « En ligne » or « Ton compte »).
 */
export type CardFact = { kind: "one_click" | "configure" | "elsewhere" | AgentCapabilityKind | "install" | "ready" | "tool"; text: string };
/** A card sentence fits two lines of the narrowest card, a media card in a row of four (step 8d); the research validator holds the same 50. */
export const CARD_MAX = 50;
/** A card says one sentence: the summary's first, never cut mid-sentence by the card. */
export const cardSentence = (text: string) => text.match(/^.+?[.!?](\s|$)/)?.[0].trim() ?? text;
/** A card's sentence from text not written for cards (a skill's summary, a tool's description): its first sentence when that fits, or none, never cut. */
export const cardLine = (text?: string) => { if (!text) return undefined; const first = cardSentence(text); return first.length <= CARD_MAX ? first : undefined; };
/** ToolTrim's name for a server: the tool's name, or « Figma, application de bureau » when the tool has two. */
export function serverName(card: Pick<McpCard, "transport" | "name">, toolName: string, hasSibling: boolean, lang: Lang) {
  if (!hasSibling) return toolName;
  if (card.transport === "local") return lang === "en" ? `${toolName}, desktop app` : `${toolName}, application de bureau`;
  if (card.transport === "remote") return lang === "en" ? `${toolName}, online` : `${toolName}, en ligne`;
  return card.name;
}
/** « Par Notion · Officiel ». */
export const byLine = (publisher: string, lang: Lang) => (lang === "en" ? `By ${publisher} · Official` : `Par ${publisher} · Officiel`);

/**
 * One vocabulary of consequence for the whole section, said from the person's side (Michael, 17/11): it replaces
 * « Lit / Modifie / Supprime / Envoie / Paie » everywhere (action list, « Garder la main », request cards, hub, gateway).
 */
export const CONSEQUENCE: Record<AgentCapabilityKind, readonly [string, string]> = {
  read: ["Lecture seule", "Read only"],
  write: ["Modifie tes données", "Edits your data"],
  send: ["Envoie en ton nom", "Sends in your name"],
  delete: ["Supprime des données", "Deletes data"],
  pay: ["Engage un paiement", "Makes a payment"],
};
/** Gravest first: what the list and the risk chapter show first. */
export const CONSEQUENCE_ORDER: AgentCapabilityKind[] = ["delete", "pay", "send", "write", "read"];


/**
 * The security level of a skill, in words (R4, 26/11/2026), read from ToolTrim's script analysis, no other criterion:
 * « careful » when an internet call is found (the licence never changes the level: it is shown apart); « review » when it runs scripts
 * or installs packages on your computer; « safe » when it does neither. A skill we have not analysed has no level.
 * A third-party audit that warns or fails (skills.sh: Snyk, Socket, Agent Trust Hub) forbids « safe »: the level is at least « review ».
 */
export type SafetyLevel = "safe" | "review" | "careful";
export function safetyLevel(analysis?: Pick<NonNullable<SkillSheet["analysis"]>, "scripts" | "packages" | "network">, audits?: { result: string }[]): SafetyLevel | undefined {
  if (!analysis) return undefined;
  if (analysis.network.length > 0) return "careful";
  if (analysis.scripts.length > 0 || analysis.packages.length > 0 || (audits ?? []).some((audit) => audit.result !== "pass")) return "review";
  return "safe";
}
export const SAFETY_WORDS: Record<SafetyLevel, { label: Pair; sentence: Pair }> = {
  safe: { label: { fr: "Sûr", en: "Safe" }, sentence: { fr: "Sûr : il ne lance aucun script et n'appelle pas internet.", en: "Safe: it runs no script and makes no internet call." } },
  review: { label: { fr: "À relire", en: "Review output" }, sentence: { fr: "À relire : il lance des scripts pour fabriquer le fichier, ou un service d'analyse a signalé une alerte. Relis le résultat.", en: "Review output: it runs scripts to build the file, or an analysis service raised an alert. Reread the result." } },
  careful: { label: { fr: "Prudence", en: "Caution" }, sentence: { fr: "Prudence : il appelle internet. Vérifie avant de l'utiliser.", en: "Caution: it calls the internet. Check before using it." } },
};


/**
 * One rule for figures (R4, 26/11/2026): a non-breaking space between a number and its unit (a visible one: the thin one all but vanished), « 226,7 k » and « 168 Ko », a decimal comma in
 * French, rounded down to the tenth so a count is never overstated.
 */
const THIN = "\u00a0";
export function formatCount(n: number, lang: Lang) {
  if (n < 1000) return String(n);
  const tenth = (Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, "");
  return `${lang === "en" ? tenth : tenth.replace(".", ",")}${THIN}k`;
}
export function formatBytes(bytes: number, lang: Lang) {
  return `${Math.max(1, Math.round(bytes / 1024))}${THIN}${lang === "en" ? "KB" : "Ko"}`;
}

/** The order of the skills shown first (the documents), then the others. */
const FIRST_SKILLS = ["docx", "pptx", "xlsx", "pdf"];

/** The skills shown by default, on the hub and on /agents: for everyone and analysed (a safety level). The one place that decides it; the guard in src/lib/shownSkills.test.ts reads it. */
export function shownSkills<T extends { slug: string; everyone?: boolean; listed?: boolean }>(index: T[]): T[] {
  return index.filter((skill) => skill.everyone && skill.listed !== false)
    .sort((a, b) => (FIRST_SKILLS.indexOf(a.slug) + 1 || 99) - (FIRST_SKILLS.indexOf(b.slug) + 1 || 99));
}
