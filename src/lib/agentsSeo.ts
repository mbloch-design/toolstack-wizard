/*
 * The agents section's SEO, one source (step 9, 19/11/2026): the prerender (vite.config.ts, under Node) and the pages
 * (after hydration) read the same titles, descriptions, breadcrumb trails and JSON-LD. Before, the two wrote different
 * ones and the client's titles ran past 80 signs. Pure: no React, no DOM, no alias import at runtime.
 */
import { fitBrandedTitle, TITLE_MAX_CHARS } from "./seoTitle";
import type { Lang, McpSheet, Pair, SkillSheet } from "./agents";
import { agentsFaqLd } from "./agentsFaq";
import { AI_TOOLS_FAQ, AI_TOOLS_GROUPS } from "../data/agents/aiToolsGuide";
import { CONNECT_CHECKED, CONNECT_FAQ } from "../data/agents/connectGuide";

export const AGENTS_SEO_BASE = "https://tooltrim.com";
export type AgentsView = "all" | "mcp" | "mcp-all" | "skills" | "skills-all";
/** « skills » is the guide's entry page (R4, 26/11/2026); « skills-all » is the list of the vendors' skills. */
export const AGENTS_PATHS: Record<AgentsView, string> = { all: "agents", mcp: "mcp", "mcp-all": "mcp/all", skills: "skills", "skills-all": "skills/all" };
/** The script ids the prerender writes and the pages replace. */
export const AGENTS_JSONLD_ID = "agents-jsonld";
export const AGENT_SHEET_JSONLD_ID = "agent-sheet-jsonld";

const pick = (lang: Lang, pair: Pair) => (lang === "en" ? pair.en : pair.fr);
const two = (lang: Lang, fr: string, en: string) => (lang === "en" ? en : fr);

/** The section's names: the H1 of each index and its step in the breadcrumb trail. */
export const AGENTS_LABELS: Record<AgentsView, Pair> = {
  all: { fr: "Outils pour l'IA", en: "Tools for AI" },
  mcp: { fr: "Serveurs MCP", en: "MCP servers" },
  skills: { fr: "Les skills", en: "Skills" },
  "skills-all": { fr: "Tous les skills", en: "All skills" },
  "mcp-all": { fr: "Tous les serveurs MCP", en: "All MCP servers" },
};

/** « de Notion », « d'Ahrefs »: French elision before a vowel or a mute h. */
export const deName = (name: string) => (/^[aeiouyhâàéèêîïôûAEIOUYHÂÀÉÈÊÎÏÔÛ]/.test(name) ? `d'${name}` : `de ${name}`);

/** The first candidate that fits the 60 signs, branded when the brand still fits. */
const firstFit = (candidates: string[]) => {
  for (const core of candidates) if (core.length <= TITLE_MAX_CHARS) return fitBrandedTitle(core);
  return fitBrandedTitle(candidates[candidates.length - 1]);
};

type IndexData = { servers: Pick<McpSheet, "slug" | "name" | "host_tool" | "host_name">[]; skills: Pick<SkillSheet, "slug" | "name" | "display_name">[] };

const INDEX_TITLES: Record<AgentsView, (n: number) => Pair> = {
  all: () => ({ fr: "Outils pour l'IA : ce que l'IA peut faire pour un freelance", en: "Tools for AI: what AI can do for a freelancer" }),
  mcp: (n) => ({ fr: `${n} serveurs MCP officiels pour Claude et ChatGPT`, en: `${n} official MCP servers for Claude and ChatGPT` }),
  skills: () => ({ fr: "Skills pour Claude : par tâche, avec un niveau de sécurité", en: "Claude skills: by task, with a security level" }),
  "skills-all": (n) => ({ fr: `${n} skills officiels pour Claude, classés par tâche`, en: `${n} official Claude skills, sorted by task` }),
  "mcp-all": (n) => ({ fr: `Tous les serveurs MCP : ${n} outils, avec leurs droits`, en: `All MCP servers: ${n} tools, with their rights` }),
};
const INDEX_DESCRIPTIONS: Record<AgentsView, (n: number) => Pair> = {
  all: () => ({
    fr: "Ce que l'IA peut faire pour un freelance : serveurs MCP pour brancher tes outils, skills pour lui apprendre tes tâches, lus avant d'être recommandés.",
    en: "What AI can do for a freelancer, with their tools: MCP servers to plug in your tools, skills to teach it your tasks, read before they are recommended.",
  }),
  mcp: (n) => ({
    fr: `${n} serveurs MCP officiels comparés : lecture, écriture, suppression, paiement, forfait requis et assistants compatibles, vérifiés chez l'éditeur.`,
    en: `${n} official MCP servers compared: read, write, delete, pay, required plan and supported assistants, each checked against the vendor's own docs.`,
  }),
  skills: () => ({
    fr: "Des skills pour que ton IA fasse mieux tes devis, comptes rendus et présentations : chaque skill est analysé et reçoit un niveau de sécurité.",
    en: "Skills so your AI does your quotes, reports and decks better: each skill is analysed and given a security level before it is shown.",
  }),
  "mcp-all": (n) => ({
    fr: `Cherche parmi les ${n} serveurs MCP officiels : ce que ton assistant peut y lire, modifier, supprimer ou payer, et comment les connecter.`,
    en: `Search the ${n} official MCP servers: what your AI assistant can read, change, delete or pay there, and how to connect them.`,
  }),
  "skills-all": (n) => ({
    fr: `${n} skills officiels publiés par les éditeurs : des modes d'emploi que Claude Code, Cursor ou Codex suivent pour mieux travailler dans leur outil.`,
    en: `${n} official skills published by vendors: instructions that Claude Code, Cursor or Codex follow to work better in their tool, with how to add each.`,
  }),
};

/** A step of the breadcrumb trail: `path` without the language prefix, absent on the page itself. */
export type TrailStep = { label: string; path?: string };

export function agentsTrail(lang: Lang, view: AgentsView, leaf?: string): TrailStep[] {
  const hub = { label: pick(lang, AGENTS_LABELS.all), path: "/agents" };
  if (view === "all") return [{ label: hub.label }];
  if (view === "mcp-all") return [hub, { label: pick(lang, AGENTS_LABELS.mcp), path: "/mcp" }, { label: pick(lang, AGENTS_LABELS["mcp-all"]) }];
  if (view === "skills-all") return [hub, { label: pick(lang, AGENTS_LABELS.skills), path: "/skills" }, { label: pick(lang, AGENTS_LABELS["skills-all"]) }];
  const index = { label: pick(lang, AGENTS_LABELS[view]), path: `/${AGENTS_PATHS[view]}` };
  return leaf ? [hub, index, { label: leaf }] : [hub, { label: index.label }];
}

const breadcrumbLd = (lang: Lang, trail: TrailStep[], here: string) => {
  const steps = [{ label: two(lang, "Accueil", "Home"), path: "" }, ...trail];
  return {
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, i) => ({
      "@type": "ListItem", position: i + 1, name: step.label,
      item: step.path !== undefined ? `${AGENTS_SEO_BASE}/${lang}${step.path}` : here,
    })),
  };
};

export type AgentsSeo = { title: string; description: string; url: string; jsonLd: Record<string, unknown>; ogImage?: string; trail: TrailStep[] };

export function agentsIndexSeo(view: AgentsView, lang: Lang, data: IndexData): AgentsSeo {
  const listsSkills = view === "skills" || view === "skills-all";
  const count = listsSkills ? data.skills.length : data.servers.length;
  const title = fitBrandedTitle(pick(lang, INDEX_TITLES[view](count)));
  const description = pick(lang, INDEX_DESCRIPTIONS[view](count));
  const url = `${AGENTS_SEO_BASE}/${lang}/${AGENTS_PATHS[view]}`;
  const items = view === "skills"
    ? [] as { name: string; url: string }[]
    : view === "skills-all"
    ? data.skills.map((k) => ({ name: k.display_name ? pick(lang, k.display_name) : k.name, url: `${AGENTS_SEO_BASE}/${lang}/skills/${k.slug}` }))
    : data.servers.map((s) => ({ name: s.name, url: `${AGENTS_SEO_BASE}/${lang}/mcp/${s.slug}` }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", name: pick(lang, AGENTS_LABELS[view]), description, url, inLanguage: lang,
        mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: item.url })) },
      },
      ...(view === "all" ? [{
        "@type": "FAQPage", inLanguage: lang,
        mainEntity: agentsFaqLd(lang).map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      }] : []),
      breadcrumbLd(lang, agentsTrail(lang, view), url),
    ],
  };
  return { title, description, url, jsonLd, trail: agentsTrail(lang, view) };
}

const ASSISTANT_ORDER = ["claude", "chatgpt", "gemini", "copilot"] as const;
const ASSISTANT_NAMES: Record<(typeof ASSISTANT_ORDER)[number], string> = { chatgpt: "ChatGPT", claude: "Claude", gemini: "Gemini", copilot: "Copilot" };

/** « Claude ou ChatGPT »: the first two assistants the sheet can serve directly; « ton assistant IA » when none.
 *  Claude first (26/12/2026): Google completes « <tool> mcp » with Claude before any other assistant, in both languages. */
export function assistantsPhrase(sheet: Pick<McpSheet, "setup" | "claude_directory">, lang: Lang) {
  const served = ASSISTANT_ORDER.filter((a) => (sheet.setup ?? []).some((w) => w.assistant === a)).slice(0, 2).map((a) => ASSISTANT_NAMES[a]);
  // Listed in Claude's own directory (HubSpot, Slack, Canva): Claude connects it, even when the vendor's page names no assistant.
  if (!served.length && sheet.claude_directory) return ASSISTANT_NAMES.claude;
  if (!served.length) return two(lang, "ton assistant IA", "your AI assistant");
  return served.join(two(lang, " ou ", " or "));
}

/** The words people type when they are not the server's own name: « gmail mcp », not « google workspace mcp ». */
const SEARCH_NAMES: Record<string, Pair> = { "google-workspace-mcp": { fr: "Gmail et Google Drive", en: "Gmail and Google Drive" } };

type ServerInput = Pick<McpSheet, "slug" | "name" | "publisher" | "host_tool" | "host_name" | "og_image" | "transport" | "setup" | "meta_description" | "claude_directory" | "verified_on" | "capabilities" | "plan_words" | "plan_note" | "control" | "advice">;

/** The tool's name for this server: « Figma », or « Figma » with « (MCP de bureau) » when it has a remote sibling. */
export function serverSeo(sheet: ServerInput, lang: Lang, hasSibling: boolean): AgentsSeo {
  const tool = sheet.host_name ?? sheet.publisher;
  const asst = assistantsPhrase(sheet, lang);
  const desktop = hasSibling && sheet.transport === "local";
  // 26/12/2026: the sheet's H1 first (« Notion MCP »), then the gesture. Google's suggestions, read in English and French,
  // complete « notion mcp », « notion mcp claude » and « connect notion to claude »; « brancher notion » brings none.
  const searched = SEARCH_NAMES[sheet.slug];
  const name = searched ? pick(lang, searched) : tool;
  const them = searched ? two(lang, "les connecter", "connect them") : two(lang, "le connecter", "connect it");
  const repeated = searched ? them : two(lang, `connecter ${tool}`, `connect ${tool}`);
  const head = desktop ? two(lang, `MCP ${name} de bureau : `, `${name} desktop MCP: `) : two(lang, `MCP ${name} : `, `${name} MCP: `);
  const to = two(lang, ` à ${asst}`, ` to ${asst}`);
  const title = firstFit([`${head}${repeated}${to}`, `${head}${them}${to}`, head.replace(/ ?: $/, "")]);
  const description = pick(lang, sheet.meta_description);
  const url = `${AGENTS_SEO_BASE}/${lang}/mcp/${sheet.slug}`;
  const leaf = desktop ? two(lang, `${tool}, application de bureau`, `${tool}, desktop app`) : tool;
  const trail = agentsTrail(lang, "mcp", leaf);

  // The FAQ answers only what the sheet shows: the freelancer's verdict and situations (R2, 19/11/2026), what it can
  // do, the plan, how to stay in control, then the advice's tips and pitfalls. FAQPage, not HowTo: Google shows neither
  // as a rich result any more (HowTo since 2023, FAQ since 7 May 2026), but FAQPage stays valid schema.org that Bing
  // and AI assistants read, and the sheet's advice is already questions a freelancer asks.
  const faq: { q: string; a: string }[] = [];
  const advice = sheet.advice;
  const sentence = (text: string) => (/[.!?…»”]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);
  if (advice) {
    faq.push({ q: two(lang, `Faut-il brancher ${tool} à ton assistant IA ?`, `Should you plug ${tool} into your AI assistant?`), a: pick(lang, advice.verdict) });
    if (advice.situations.length) faq.push({
      q: two(lang, `À quoi ${tool} sert-il au quotidien dans ton assistant ?`, `What does ${tool} do for you day to day in your assistant?`),
      a: advice.situations.map((s) => `${sentence(pick(lang, s.title))} ${sentence(pick(lang, s.gain))} ${two(lang, `Demande : « ${pick(lang, s.ask)} »`, `Ask: “${pick(lang, s.ask)}”`)}`).join(" "),
    });
  }
  if (sheet.capabilities?.length) faq.push({
    q: two(lang, `Que peut faire ton assistant dans ${tool} ?`, `What can your assistant do in ${tool}?`),
    a: `${sheet.capabilities.map((c, i) => (i ? pick(lang, c).charAt(0).toLowerCase() + pick(lang, c).slice(1) : pick(lang, c))).join(two(lang, " ; ", "; "))}.`,
  });
  const plan = sheet.plan_words ? [sheet.plan_words.common, sheet.plan_words.advanced].filter(Boolean).map((p) => pick(lang, p as Pair)).join(" ") : sheet.plan_note ? pick(lang, sheet.plan_note) : "";
  if (plan) faq.push({ q: two(lang, `Faut-il un forfait ${tool} payant ?`, `Do you need a paid ${tool} plan?`), a: plan });
  if (sheet.control?.length) faq.push({
    q: two(lang, "Comment garder la main ?", "How do you stay in control?"),
    a: sheet.control.map((c) => `${sentence(pick(lang, c.title))} ${sentence(pick(lang, c))}`).join(" "),
  });

  if (advice?.tips.length) faq.push({
    q: two(lang, `Quels conseils pour bien utiliser ${tool} avec ton assistant ?`, `What tips help you use ${tool} with your assistant?`),
    a: advice.tips.map((t) => `${sentence(pick(lang, t.title))} ${sentence(pick(lang, t))}`).join(" "),
  });
  if (advice?.pitfalls.length) faq.push({
    q: two(lang, `Quels pièges éviter avec ${tool} dans ton assistant ?`, `Which pitfalls should you avoid with ${tool} in your assistant?`),
    a: advice.pitfalls.map((p) => [sentence(pick(lang, p.title)), sentence(pick(lang, p)), p.workaround ? sentence(pick(lang, p.workaround)) : ""].filter(Boolean).join(" ")).join(" "),
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication", name: sheet.name, description, url, inLanguage: lang,
        applicationCategory: "DeveloperApplication", operatingSystem: sheet.transport === "local" ? "Windows, macOS" : "Web",
        publisher: { "@type": "Organization", name: sheet.publisher }, dateModified: sheet.verified_on,
      },
      breadcrumbLd(lang, trail, url),
      ...(faq.length ? [{
        "@type": "FAQPage", inLanguage: lang,
        mainEntity: faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      }] : []),
    ],
  };
  return { title, description, url, jsonLd, trail, ...(sheet.og_image ? { ogImage: `${AGENTS_SEO_BASE}${sheet.og_image}` } : {}) };
}

type SkillInput = Pick<SkillSheet, "slug" | "name" | "publisher" | "display_name" | "meta_description" | "summary"> &
  Partial<Pick<SkillSheet, "agents" | "works_with" | "verified_on" | "checked_on" | "analysis" | "metrics" | "docs_url">>;

/**
 * The assistant people type next to a skill's name (« skill Word Claude »): Claude when the skill works in the Claude
 * app, Claude Code when it needs that coding tool, nothing when neither is documented.
 */
export function skillAssistant(skill: Pick<SkillInput, "agents" | "works_with">): string | undefined {
  if (skill.works_with?.includes("claude_web")) return "Claude";
  if (skill.agents?.includes("claude-code")) return "Claude Code";
  return undefined;
}

/** Cut at a word under `max` signs, with an ellipsis. */
const clip = (text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[ ,;:.]+$/, "")}…`;
};

export function skillSeo(skill: SkillInput, lang: Lang): AgentsSeo {
  const name = skill.display_name ? pick(lang, skill.display_name) : skill.name;
  // 04/12/2026: the assistant goes in the title, as people search it (« skill Word Claude », « Figma skill Claude
  // Code »). Longest first; the old wording stays as the fallback when the name is long.
  const asst = skillAssistant(skill);
  const title = firstFit(lang === "en"
    ? [...(asst ? [`${name}: official ${skill.publisher} skill for ${asst}`, `${name}: ${skill.publisher} skill for ${asst}`, `${name}: skill for ${asst}`] : []), `${name}: official ${skill.publisher} skill`, `${name}: ${skill.publisher} skill`, name]
    : [...(asst ? [`${name} : skill officiel ${skill.publisher} pour ${asst}`, `${name} : skill ${skill.publisher} pour ${asst}`, `${name} : skill pour ${asst}`] : []), `${name} : skill officiel ${skill.publisher}`, `${name} : skill ${skill.publisher}`, name]);
  // Without its own snippet, a template from the summary, kept within 120 to 155 signs.
  let description = skill.meta_description ? pick(lang, skill.meta_description) : "";
  if (!description) {
    const lead = two(lang, `Skill officiel ${deName(skill.publisher)} : `, `Official ${skill.publisher} skill: `);
    const summary = pick(lang, skill.summary);
    description = clip(`${lead}${summary.charAt(0).toLowerCase()}${summary.slice(1)}`, 155);
    if (description.length < 120) description = clip(`${description} ${two(lang, "Installation, assistants compatibles, niveau de sécurité et sources.", "How to add it, supported assistants, security level and sources.")}`, 155);
  }
  const url = `${AGENTS_SEO_BASE}/${lang}/skills/${skill.slug}`;
  const trail = agentsTrail(lang, "skills", name);
  // 04/12/2026: the skill as an application, like the server sheets (it had only its trail): its publisher, the date
  // ToolTrim last checked it, its licence, and its documentation, facts the sheet shows. No rating:
  // the ToolTrim grade is a safety analysis, not a review, and member reviews are not in the prerendered page.
  const modified = skill.checked_on ?? skill.analysis?.checked_on ?? skill.verified_on;
  const licence = skill.analysis?.license?.id;
  const application = {
    "@type": "SoftwareApplication", name, ...(name !== skill.name ? { alternateName: skill.name } : {}), description, url, inLanguage: lang,
    applicationCategory: "DeveloperApplication", applicationSubCategory: two(lang, "Skill pour assistant IA", "AI assistant skill"),
    publisher: { "@type": "Organization", name: skill.publisher },
    ...(modified ? { dateModified: modified } : {}),
    ...(licence && licence !== "unknown" && /^[A-Za-z0-9.+-]+$/.test(licence) ? { license: `https://spdx.org/licenses/${licence}.html` } : {}),
    ...(skill.docs_url ? { softwareHelp: { "@type": "CreativeWork", url: skill.docs_url } } : {}),
  };
  const jsonLd = { "@context": "https://schema.org", "@graph": [application, breadcrumbLd(lang, trail, url)] };
  return { title, description, url, jsonLd, trail };
}

/** « Les outils IA, en clair » (/agents/start): the words around AI assistants, for beginners. A glossary
 * (DefinedTermSet) and its questions (FAQPage), under the hub in the trail. */
export function aiToolsGuideSeo(lang: Lang): AgentsSeo {
  const title = fitBrandedTitle(two(lang, "Outils IA pour débutants : MCP, skills, agents, en clair", "AI tools for beginners: MCP, skills, agents, plainly"));
  const description = two(lang,
    "Assistant, connecteur MCP, skill, agent : les mots des outils IA expliqués simplement, avec un exemple de freelance pour chacun et par où commencer.",
    "Assistant, MCP connector, skill, agent, plugin: the words of AI tools explained simply, with a freelance example for each and where to start.");
  const url = `${AGENTS_SEO_BASE}/${lang}/agents/start`;
  const name = two(lang, "Les outils IA, en clair", "AI tools, plainly");
  const trail: TrailStep[] = [{ label: pick(lang, AGENTS_LABELS.all), path: "/agents" }, { label: name }];
  const terms = AI_TOOLS_GROUPS.flatMap((group) => group.concepts);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: name, description, url, inLanguage: lang, dateModified: "2026-12-03", author: { "@type": "Organization", name: "ToolTrim" }, publisher: { "@type": "Organization", name: "ToolTrim" } },
      {
        "@type": "DefinedTermSet", name, url, inLanguage: lang,
        hasDefinedTerm: terms.map((term) => ({ "@type": "DefinedTerm", name: pick(lang, term.name), description: pick(lang, term.what), url: `${url}#${term.id}` })),
      },
      { "@type": "FAQPage", inLanguage: lang, mainEntity: AI_TOOLS_FAQ.map((item) => ({ "@type": "Question", name: pick(lang, item.q), acceptedAnswer: { "@type": "Answer", text: pick(lang, item.a) } })) },
      breadcrumbLd(lang, trail, url),
    ],
  };
  return { title, description, url, jsonLd, trail };
}

/** « ToolTrim dans ton assistant » (/agents/connect, 26/12/2026). */
export function connectSeo(lang: Lang): AgentsSeo {
  const title = fitBrandedTitle(two(lang, "Brancher ToolTrim à Claude ou ChatGPT (MCP)", "Connect ToolTrim to Claude or ChatGPT (MCP)"));
  const description = two(lang,
    "Branche ToolTrim à Claude ou ChatGPT et demande quel outil choisir : nos avis, des prix datés et des pièges sourcés. Gratuit, sans compte.",
    "Connect ToolTrim to Claude or ChatGPT and ask which tool to pick: our verdicts, dated prices and sourced pitfalls. Free, with no account.");
  const url = `${AGENTS_SEO_BASE}/${lang}/agents/connect`;
  const name = two(lang, "ToolTrim dans ton assistant", "ToolTrim in your assistant");
  const trail: TrailStep[] = [{ label: pick(lang, AGENTS_LABELS.all), path: "/agents" }, { label: name }];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", name, description, url, inLanguage: lang, dateModified: CONNECT_CHECKED, publisher: { "@type": "Organization", name: "ToolTrim" } },
      { "@type": "FAQPage", inLanguage: lang, mainEntity: CONNECT_FAQ.map((item) => ({ "@type": "Question", name: pick(lang, item.q), acceptedAnswer: { "@type": "Answer", text: pick(lang, item.a) } })) },
      breadcrumbLd(lang, trail, url),
    ],
  };
  return { title, description, url, jsonLd, trail };
}

/** The guides' pages (R4, 26/11/2026): a need (« Documents et livrables ») and a vendor's guide, trail hub > skills > page. */
export function skillGuideSeo(kind: "need" | "vendor", guide: { id: string; title: Pair; lead?: Pair; tagline?: Pair; publisher?: string; search_title?: Pair; meta_description?: Pair; skills?: string[]; groups?: { skills: string[] }[] }, lang: Lang, catalogue: Pick<SkillSheet, "slug" | "name" | "display_name">[] = []): AgentsSeo {
  const name = pick(lang, guide.title);
  // 26/12/2026: what is inside, as it is typed (« claude skill for powerpoint », « webflow mcp skills »), not the shelf's name alone.
  const title = firstFit([...(guide.search_title ? [pick(lang, guide.search_title)] : []), name]);
  const description = clip(pick(lang, (guide.meta_description ?? (kind === "vendor" ? guide.tagline : guide.lead)) as Pair), 155);
  const url = `${AGENTS_SEO_BASE}/${lang}/skills/${kind === "need" ? "needs" : "vendors"}/${guide.id}`;
  const trail = agentsTrail(lang, "skills", name);
  // The page is a list of skills, and says so like the section's other lists (26/12/2026; it had only its trail).
  const items = [...new Set(guide.skills ?? guide.groups?.flatMap((group) => group.skills) ?? [])].flatMap((slug) => catalogue.filter((skill) => skill.slug === slug));
  const collection = {
    "@type": "CollectionPage", name, description, url, inLanguage: lang,
    mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.display_name ? pick(lang, item.display_name) : item.name, url: `${AGENTS_SEO_BASE}/${lang}/skills/${item.slug}` })) },
  };
  const jsonLd = { "@context": "https://schema.org", "@graph": [...(items.length ? [collection] : []), breadcrumbLd(lang, trail, url)] };
  return { title, description, url, jsonLd, trail };
}
