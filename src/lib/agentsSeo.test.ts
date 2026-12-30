import { describe, expect, it } from "vitest";
import catalog from "@/data/agents/catalog.json";
import guides from "@/data/agents/guides.json";
import { agentsIndexSeo, deName, serverSeo, skillGuideSeo, skillSeo } from "./agentsSeo";
import type { McpSheet, SkillSheet } from "./agents";

const servers = catalog.servers as unknown as McpSheet[];
const skills = catalog.skills as unknown as SkillSheet[];
const sibling = (s: McpSheet) => servers.some((o) => o.host_tool === s.host_tool && o.slug !== s.slug);

describe("the agents section's SEO, one source (step 9)", () => {
  it("keeps every title within 60 signs and every description within 120 to 155", () => {
    for (const lang of ["fr", "en"] as const) {
      const pages = [
        ...(["all", "mcp", "mcp-all", "skills", "skills-all"] as const).map((view) => agentsIndexSeo(view, lang, { servers, skills })),
        ...servers.map((s) => serverSeo(s, lang, sibling(s))),
        ...skills.map((k) => skillSeo(k, lang)),
      ];
      for (const page of pages) {
        expect(page.title.length, page.title).toBeLessThanOrEqual(60);
        expect(page.description.length, page.description).toBeGreaterThanOrEqual(120);
        expect(page.description.length, page.description).toBeLessThanOrEqual(155);
      }
      expect(new Set(pages.map((page) => page.title)).size).toBe(pages.length);
    }
  });

  it("opens the server sheet's title with the searched name, then the gesture and the assistants (26/12/2026)", () => {
    const notion = servers.find((s) => s.slug === "notion-mcp")!;
    expect(serverSeo(notion, "fr", false).title).toBe("MCP Notion : connecter Notion à Claude ou ChatGPT | ToolTrim");
    expect(serverSeo(notion, "en", false).title).toBe("Notion MCP: connect Notion to Claude or ChatGPT | ToolTrim");
    const desktop = servers.find((s) => s.slug === "figma-mcp-desktop")!;
    expect(serverSeo(desktop, "fr", true).title).toContain("MCP Figma de bureau");
    const google = servers.find((s) => s.slug === "google-workspace-mcp")!;
    expect(serverSeo(google, "en", false).title).toContain("Gmail and Google Drive MCP: connect them to Claude");
    for (const lang of ["fr", "en"] as const) for (const s of servers) expect(serverSeo(s, lang, sibling(s)).title, s.slug).toMatch(/\bMCP\b/);
  });

  it("gives the skills' guides a searched title, a full description and their list (26/12/2026)", () => {
    for (const lang of ["fr", "en"] as const) {
      for (const page of [...guides.needs.filter((n) => n.status === "ready").map((n) => skillGuideSeo("need", n, lang, skills)), ...guides.vendors.map((v) => skillGuideSeo("vendor", v, lang, skills))]) {
        expect(page.title.length, page.title).toBeLessThanOrEqual(60);
        expect(page.title).toMatch(/Claude/);
        expect(page.description.length, page.description).toBeGreaterThanOrEqual(120);
        expect(page.description.length, page.description).toBeLessThanOrEqual(155);
        const graph = page.jsonLd["@graph"] as { "@type": string; mainEntity?: { numberOfItems: number } }[];
        expect(graph.map((node) => node["@type"])).toEqual(["CollectionPage", "BreadcrumbList"]);
        expect(graph[0].mainEntity!.numberOfItems).toBeGreaterThan(1);
      }
    }
  });

  it("names the assistant in the skill's title and gives the sheet its application (04/12/2026)", () => {
    const word = skills.find((k) => k.slug === "docx")!;
    expect(skillSeo(word, "fr").title).toBe("Word : skill officiel Anthropic pour Claude | ToolTrim");
    expect(skillSeo(word, "en").title).toContain("skill for Claude");
    for (const lang of ["fr", "en"] as const) {
      for (const k of skills) {
        const graph = skillSeo(k, lang).jsonLd["@graph"] as { "@type": string; publisher?: { name: string }; dateModified?: string; license?: string }[];
        expect(graph.map((node) => node["@type"]), k.slug).toEqual(["SoftwareApplication", "BreadcrumbList"]);
        expect(graph[0].publisher?.name, k.slug).toBe(k.publisher);
        expect(graph[0].dateModified, k.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if (graph[0].license) expect(graph[0].license).toMatch(/^https:\/\/spdx\.org\/licenses\/[A-Za-z0-9.+-]+\.html$/);
      }
    }
  });

  it("elides before a vowel and never writes an English possessive", () => {
    expect(deName("Ahrefs")).toBe("d'Ahrefs");
    expect(deName("Notion")).toBe("de Notion");
    for (const k of skills) expect(skillSeo(k, "en").title).not.toMatch(/'s? /);
  });

  it("gives the server sheet its application, its trail and its FAQ, and the index its list", () => {
    const graph = (serverSeo(servers[0], "fr", false).jsonLd["@graph"] as { "@type": string }[]).map((node) => node["@type"]);
    expect(graph).toEqual(["SoftwareApplication", "BreadcrumbList", "FAQPage"]);
    const index = agentsIndexSeo("mcp", "fr", { servers, skills }).jsonLd["@graph"] as { "@type": string; mainEntity?: { numberOfItems: number } }[];
    expect(index[0]["@type"]).toBe("CollectionPage");
    expect(index[0].mainEntity?.numberOfItems).toBe(servers.length);
  });

  it("puts the freelancer's advice in the server sheet's FAQ: verdict, situations, tips and pitfalls (R2)", () => {
    type Faq = { "@type": string; inLanguage: string; mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    for (const lang of ["fr", "en"] as const) {
      for (const s of servers) {
        const advice = s.advice!;
        const faq = (serverSeo(s, lang, sibling(s)).jsonLd["@graph"] as Faq[]).find((node) => node["@type"] === "FAQPage")!;
        expect(faq.inLanguage).toBe(lang);
        const answers = faq.mainEntity.map((q) => q.acceptedAnswer.text);
        expect(answers[0], s.slug).toBe(advice.verdict[lang]);
        const all = answers.join(" ");
        for (const item of [...advice.situations.map((x) => x.ask), ...advice.tips, ...advice.pitfalls]) expect(all, s.slug).toContain(item[lang]);
        for (const p of advice.pitfalls) if (p.workaround) expect(all, s.slug).toContain(p.workaround[lang]);
        for (const q of faq.mainEntity) {
          expect(q.name, s.slug).toMatch(/\?$/);
          expect(q.acceptedAnswer.text.trim().length, `${s.slug}: ${q.name}`).toBeGreaterThan(0);
        }
        expect(all, s.slug).not.toMatch(/\btesté(e|s|es)?\b|\btested\b/i);
      }
    }
    const stripe = servers.find((s) => s.slug === "stripe-mcp")!;
    const names = (serverSeo(stripe, "fr", false).jsonLd["@graph"] as Faq[]).find((n) => n["@type"] === "FAQPage")!.mainEntity.map((q) => q.name);
    expect(names).toEqual([
      "Faut-il brancher Stripe à ton assistant IA ?",
      "À quoi Stripe sert-il au quotidien dans ton assistant ?",
      "Que peut faire ton assistant dans Stripe ?",
      "Comment garder la main ?",
      "Quels conseils pour bien utiliser Stripe avec ton assistant ?",
      "Quels pièges éviter avec Stripe dans ton assistant ?",
    ]);
  });
});
