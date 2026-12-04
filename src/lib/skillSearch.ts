/*
 * The skills' search (R4, 03/12/2026): never literal. It ignores accents and case, looks in the name, the description,
 * the publisher, the category and the tags in both languages (a French word finds on the English page, and the other
 * way round), and knows the words a freelancer uses for a task: « présentation », « deck », « pitch » all lead to
 * PowerPoint. The same dictionary feeds the « Essaie » chips of the hub, each of which must return a result.
 */

export const norm = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

/** The words for one task, in French and English, and the skills that answer it. */
export const TASK_SYNONYMS: { terms: string[]; skills: string[] }[] = [
  { terms: ["presentation", "presentations", "deck", "pitch", "slides", "slide", "diapositive", "diaporama", "powerpoint", "client deck", "presentation client"], skills: ["pptx"] },
  { terms: ["devis", "facture", "factures", "invoice", "invoices", "quote", "quotes", "proposition", "proposal", "contrat", "contract", "budget"], skills: ["docx", "xlsx"] },
  { terms: ["compte rendu", "reunion", "notes", "note", "report", "meeting", "status", "point d'avancement", "minutes", "avancement"], skills: ["status-report", "notion-knowledge-capture"] },
  { terms: ["flyer", "flyers", "affiche", "affiches", "visuel", "visuels", "visual", "poster", "reseaux sociaux", "social media"], skills: ["canva-create-flyer", "canva-resize-for-social-media"] },
  { terms: ["seo", "referencement", "audit", "mots-cles", "keywords"], skills: ["seo-audit"] },
  { terms: ["excel", "tableau", "tableur", "spreadsheet", "classeur", "workbook", "excel sheet", "tableau excel"], skills: ["xlsx"] },
  { terms: ["pdf", "formulaire", "form", "scan"], skills: ["pdf"] },
  { terms: ["word", "document", "documents", "lettre", "letter"], skills: ["docx"] },
  { terms: ["theme", "themes", "couleurs", "colors", "charte", "brand", "design", "maquette", "mockup", "mise en forme", "formatting"], skills: ["theme-factory", "design-critique"] },
  { terms: ["publier", "mise en ligne", "publishing", "publish", "webflow"], skills: ["webflow-safe-publish"] },
];

/** The order of « Recommended »: what a freelancer needs first (the documents, as on the hub), then the rest. */
export const RECOMMENDED_ORDER = ["docx", "pptx", "xlsx", "pdf", "status-report", "notion-knowledge-capture", "canva-create-flyer", "design-critique", "seo-audit", "theme-factory", "canva-resize-for-social-media"];
export const recommendedRank = (slug: string) => { const at = RECOMMENDED_ORDER.indexOf(slug); return at === -1 ? RECOMMENDED_ORDER.length : at; };

/** The « Essaie » chips of the hub: the label and the search sent, in each language. Every one must find at least one skill. */
export const TRY_CHIPS = [
  { fr: "devis", en: "quote", qFr: "devis", qEn: "quote" },
  { fr: "facture", en: "invoice", qFr: "facture", qEn: "invoice" },
  { fr: "compte rendu", en: "report", qFr: "compte rendu", qEn: "report" },
  { fr: "présentation client", en: "client deck", qFr: "présentation", qEn: "presentation" },
  { fr: "tableau Excel", en: "Excel sheet", qFr: "excel", qEn: "excel" },
  { fr: "PDF", en: "PDF", qFr: "pdf", qEn: "pdf" },
  { fr: "contrat", en: "contract", qFr: "contrat", qEn: "contract" },
  { fr: "thème de marque", en: "brand theme", qFr: "thème", qEn: "theme" },
] as const;

type Searchable = { slug: string; name: string; display_name?: { fr: string; en: string }; publisher: string; category: string | null; summary: { fr: string; en: string }; tags?: { fr: string; en: string }[] };

/** Does this skill answer the search? Every word must be found in what the skill says, or be a synonym of a task the skill answers. */
export function matchesSkill(query: string, skill: Searchable, categoryTitles: { fr: string; en: string }[] = []): boolean {
  const q = norm(query);
  if (!q) return true;
  const hay = norm([skill.slug, skill.name, skill.display_name?.fr, skill.display_name?.en, skill.summary.fr, skill.summary.en, skill.publisher, skill.category ?? "",
    ...categoryTitles.flatMap((c) => [c.fr, c.en]), ...(skill.tags ?? []).flatMap((tag) => [tag.fr, tag.en])].filter(Boolean).join(" "));
  const answers = (phrase: string) => TASK_SYNONYMS.some((group) => group.skills.includes(skill.slug) && group.terms.some((term) => term === phrase || (phrase.length >= 3 && (term.startsWith(phrase) || phrase.startsWith(term) && term.length >= 3))));
  if (hay.includes(q) || answers(q)) return true;
  return q.split(/\s+/).every((word) => hay.includes(word) || answers(word));
}

/* ── The MCP servers, on the same engine (accents, both languages, the words of a task) ─────────────────────────────── */

export const MCP_TASK_SYNONYMS: { terms: string[]; servers: string[] }[] = [
  { terms: ["paiement", "paiements", "payment", "payments", "facture", "factures", "invoice", "invoices", "encaisser", "remboursement", "refund", "abonnement", "subscription"], servers: ["stripe-mcp"] },
  { terms: ["rendez-vous", "rdv", "calendrier", "agenda", "calendar", "meeting", "meetings", "booking", "reservation", "creneau", "slot"], servers: ["calendly-mcp"] },
  { terms: ["design", "visuel", "visuels", "visual", "maquette", "mockup", "affiche", "flyer", "poster", "presentation", "logo"], servers: ["canva-mcp", "figma-mcp", "figma-mcp-desktop", "miro-mcp"] },
  { terms: ["trafic", "traffic", "statistiques", "stats", "analytics", "audience", "seo", "referencement", "mots-cles", "keywords", "backlinks"], servers: ["google-analytics-mcp", "ahrefs-mcp"] },
  { terms: ["client", "clients", "crm", "prospect", "prospects", "contact", "contacts", "vente", "ventes", "sales", "deal", "deals"], servers: ["hubspot-mcp", "airtable-mcp"] },
  { terms: ["notes", "note", "wiki", "documents", "document", "base de donnees", "database", "knowledge"], servers: ["notion-mcp", "airtable-mcp"] },
  { terms: ["reseaux sociaux", "social", "posts", "post", "publication", "publier", "linkedin", "instagram"], servers: ["buffer-mcp", "hubspot-mcp"] },
  { terms: ["automatisation", "automation", "workflow", "workflows", "zap", "scenario", "scenarios", "integration", "integrations"], servers: ["zapier-mcp", "make-mcp"] },
  { terms: ["formulaire", "formulaires", "form", "forms", "sondage", "survey", "questionnaire"], servers: ["tally-mcp"] },
  { terms: ["site", "sites", "website", "web", "cms", "boutique en ligne"], servers: ["webflow-mcp", "shopify-mcp"] },
  { terms: ["boutique", "shop", "store", "e-commerce", "ecommerce", "commande", "commandes", "orders", "produit", "produits", "products"], servers: ["shopify-mcp"] },
  { terms: ["message", "messages", "chat", "equipe", "team", "discussion", "slack"], servers: ["slack-mcp"] },
  { terms: ["tache", "taches", "tasks", "projet", "projets", "projects", "gestion de projet", "project management"], servers: ["clickup-mcp", "notion-mcp", "airtable-mcp", "miro-mcp"] },
];

/** The « Essaie » chips of the MCP hub: the label and the search sent, in each language. Every one must find at least one server. */
export const MCP_TRY_CHIPS = [
  { fr: "Notion", en: "Notion", qFr: "notion", qEn: "notion" },
  { fr: "paiements", en: "payments", qFr: "paiements", qEn: "payments" },
  { fr: "rendez-vous", en: "meetings", qFr: "rendez-vous", qEn: "meetings" },
  { fr: "visuels", en: "visuals", qFr: "visuels", qEn: "visuals" },
  { fr: "stats de trafic", en: "traffic stats", qFr: "trafic", qEn: "traffic" },
  { fr: "clients", en: "clients", qFr: "clients", qEn: "clients" },
] as const;

type SearchableServer = { slug: string; name: string; publisher: string; host_tool: string; category?: string | null; summary: { fr: string; en: string }; card?: { fr: string; en: string } };

/** Does this server answer the search? Same rule as for the skills: every word is in what the server says, or is a synonym of a task it answers. */
export function matchesServer(query: string, server: SearchableServer, toolName = ""): boolean {
  const q = norm(query);
  if (!q) return true;
  const hay = norm([server.slug, server.name, server.publisher, server.host_tool, toolName, server.category ?? "", server.summary.fr, server.summary.en, server.card?.fr, server.card?.en].filter(Boolean).join(" "));
  const answers = (phrase: string) => MCP_TASK_SYNONYMS.some((group) => group.servers.includes(server.slug) && group.terms.some((term) => term === phrase || (phrase.length >= 3 && (term.startsWith(phrase) || (phrase.startsWith(term) && term.length >= 3)))));
  if (hay.includes(q) || answers(q)) return true;
  return q.split(/\s+/).every((word) => hay.includes(word) || answers(word));
}
