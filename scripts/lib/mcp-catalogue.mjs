import { verdictRecord } from "./llms-catalogue.mjs";

/*
 * The data the ToolTrim MCP server answers from (S3, 26/12/2026): the published tools, official MCP servers and skills,
 * in both languages, cut down to what an assistant quotes. Written to dist/mcp-catalogue.json by
 * scripts/emit-mcp-catalogue.mjs and read by api/_mcp.ts. Facts only: every word comes from the site's own data.
 */
const LANGS = ["fr", "en"];
const text = (value) => (typeof value === "string" ? value.trim() || undefined : undefined);
const texts = (values) => (Array.isArray(values) ? values.map(text).filter(Boolean) : []);
const drop = (record) => Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined && value !== null && !(Array.isArray(value) && !value.length)));
const priceOf = (pricing) => (pricing && typeof pricing === "object" ? drop({ free: text(pricing.free), paid: text(pricing.paid) }) : text(pricing) ? { paid: text(pricing) } : undefined);

export function publishedPaths(sitemap) {
  return new Set([...sitemap.matchAll(/<loc>https:\/\/tooltrim\.com(\/[^<]*)<\/loc>/g)].map((match) => match[1]));
}

function toolRecord(tool, published, servers) {
  const traps = (verdict) => (verdict?.billingTraps ?? []).map((trap) => text(trap?.text)).filter(Boolean);
  const lang = (fr) => {
    const verdict = verdictRecord(tool, fr ? "fr" : "en");
    return drop({
      summary: text(fr ? tool.shortDescription : tool.shortDescriptionEn), price: priceOf(fr ? tool.pricing : tool.pricingEn),
      score_label: verdict?.label, keep_if: verdict?.keep_if, avoid_if: verdict?.avoid_if, strengths: verdict?.strengths, weaknesses: verdict?.weaknesses,
      traps: traps(fr ? tool.verdict : tool.verdictEn),
    });
  };
  return drop({
    slug: tool.slug, name: tool.name, category: tool.category, topics: [...new Set([...texts(tool.covers), ...texts(tool.functional_needs)])],
    score: verdictRecord(tool, "fr")?.score, price_checked_on: text(tool.pricing_v5?.verified_on)?.slice(0, 10),
    alternatives: texts(tool.alternatives).filter((slug) => published.has(`/en/tool/${slug}`)),
    servers: servers.filter((server) => server.host_tool === tool.slug).map((server) => server.slug), fr: lang(true), en: lang(false),
  });
}

const sourced = (entry, lang) => drop({ title: entry.title?.[lang], text: entry[lang], workaround: entry.workaround?.[lang], source: entry.source, community: entry.community || undefined });

function serverRecord(server) {
  const lang = (l) => drop({
    summary: server.summary[l], card: server.card?.[l], for: server.for?.[l], not_for: server.not_for?.[l],
    plan: texts([server.plan_words?.common?.[l], server.plan_words?.advanced?.[l]]).join(" ") || server.plan_note?.[l],
    actions: (server.capabilities ?? []).map((capability) => ({ kind: capability.kind, text: capability[l] })),
    verdict: server.advice?.verdict?.[l],
    situations: (server.advice?.situations ?? []).map((s) => ({ title: s.title[l], ask: s.ask[l], gain: s.gain[l], source: s.source })),
    tips: (server.advice?.tips ?? []).map((tip) => sourced(tip, l)),
    pitfalls: (server.advice?.pitfalls ?? []).map((pitfall) => sourced(pitfall, l)),
    install: (server.install ?? []).map((row) => ({ client: row.client, type: row.type, value: typeof row.value === "string" ? row.value : row.value[l] })),
  });
  return drop({
    slug: server.slug, name: server.name, tool: server.host_tool, tool_name: server.host_name ?? server.publisher, publisher: server.publisher,
    checked_on: server.verified_on, beta: server.status === "beta" || undefined, transport: server.transport, access: server.access, auth: server.auth,
    assistants: [...new Set((server.setup ?? []).map((way) => way.assistant))], safeguards: server.safeguards, docs: server.docs_url, fr: lang("fr"), en: lang("en"),
  });
}

function skillRecord(skill) {
  const lang = (l) => drop({
    name: skill.display_name?.[l] ?? skill.name, summary: skill.use_case?.[l] ?? skill.summary[l], verdict: skill.advice?.verdict?.[l],
    for: skill.advice?.for?.[l], not_for: skill.advice?.not_for?.[l], example: skill.example?.[l], requires: skill.requires?.[l], risk: skill.risk?.[l],
    pitfalls: (skill.advice?.pitfalls ?? []).map((pitfall) => sourced(pitfall, l)),
  });
  return drop({ slug: skill.slug, publisher: skill.publisher, tool: skill.host_tool, checked_on: skill.checked_on ?? skill.verified_on, risk_level: skill.risk?.level, works_with: skill.works_with, docs: skill.docs_url, fr: lang("fr"), en: lang("en") });
}

export function mcpCatalogue({ tools, agents, sitemap }) {
  const published = publishedPaths(sitemap);
  const live = (path) => LANGS.every((lang) => published.has(`/${lang}${path}`));
  const servers = agents.servers.filter((server) => live(`/mcp/${server.slug}`));
  const catalogue = {
    tools: tools.filter((tool) => tool?.slug && live(`/tool/${tool.slug}`)).map((tool) => toolRecord(tool, published, servers)),
    servers: servers.map(serverRecord),
    skills: agents.skills.filter((skill) => live(`/skills/${skill.slug}`)).map(skillRecord),
  };
  for (const [kind, records] of Object.entries(catalogue)) if (!records.length) throw new Error(`mcp-catalogue : aucune fiche publiée (${kind}).`);
  return catalogue;
}
