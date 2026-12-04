import { describe, expect, it } from "vitest";
import skillsIndex from "@/data/agents/skills_index.json";
import guides from "@/data/agents/guides.json";
import { TRY_CHIPS, matchesSkill, norm } from "./skillSearch";

type Row = { slug: string; name: string; display_name?: { fr: string; en: string }; publisher: string; category: string | null; summary: { fr: string; en: string }; listed?: boolean };
const SKILLS = skillsIndex as unknown as Row[];
const CATEGORIES = (guides as unknown as { categories: { skills: string[]; legacy: string[]; title: { fr: string; en: string } }[] }).categories;
const titlesOf = (skill: Row) => CATEGORIES.filter((c) => c.skills.includes(skill.slug) || (skill.category !== null && c.legacy.includes(skill.category))).map((c) => c.title);
const find = (query: string) => SKILLS.filter((skill) => skill.listed !== false && matchesSkill(query, skill, titlesOf(skill))).map((skill) => skill.slug);

describe("the skills' search", () => {
  it("ignores accents and case", () => {
    expect(norm("Présentation")).toBe("presentation");
    expect(find("PRÉSENTATION")).toContain("pptx");
    expect(find("presentation")).toContain("pptx");
  });

  it("knows the words of a task, in both languages", () => {
    expect(find("deck")).toContain("pptx");
    expect(find("pitch")).toContain("pptx");
    expect(find("facture")).toEqual(expect.arrayContaining(["docx", "xlsx"]));
    expect(find("invoice")).toEqual(expect.arrayContaining(["docx", "xlsx"]));
    expect(find("réunion")).toEqual(expect.arrayContaining(["status-report", "notion-knowledge-capture"]));
    expect(find("affiche")).toContain("canva-create-flyer");
    expect(find("référencement")).toContain("seo-audit");
  });

  it("finds a French word on the English page and the other way round", () => {
    expect(find("présentation").length).toBeGreaterThan(0);
    expect(find("presentation").length).toBeGreaterThan(0);
  });

  it.each(["fr", "en"] as const)("every « Essaie » chip of the hub returns at least one skill (%s)", (lang) => {
    for (const chip of TRY_CHIPS) {
      const query = lang === "en" ? chip.qEn : chip.qFr;
      expect(find(query), `« ${query} » (${lang}) finds nothing`).not.toHaveLength(0);
    }
  });

  it("the English chips send English terms", () => {
    for (const chip of TRY_CHIPS) if (chip.qEn !== chip.qFr) expect(chip.qEn).not.toMatch(/[éèêàçôù]/);
  });
});

import mcpIndex from "@/data/agents/mcp_index.json";
import { MCP_TRY_CHIPS, matchesServer } from "./skillSearch";

type Server = { slug: string; name: string; publisher: string; host_tool: string; category?: string | null; summary: { fr: string; en: string }; card?: { fr: string; en: string } };
const SERVERS = mcpIndex as unknown as Server[];
const findServers = (query: string) => SERVERS.filter((server) => matchesServer(query, server)).map((server) => server.slug);

describe("the MCP servers' search (same engine)", () => {
  it("ignores accents and finds the words of a task in both languages", () => {
    expect(findServers("Paiements")).toContain("stripe-mcp");
    expect(findServers("payments")).toContain("stripe-mcp");
    expect(findServers("rendez-vous")).toContain("calendly-mcp");
    expect(findServers("meetings")).toContain("calendly-mcp");
    expect(findServers("référencement")).toContain("ahrefs-mcp");
  });

  it.each(["fr", "en"] as const)("every « Essaie » chip of the MCP hub returns at least one server (%s)", (lang) => {
    for (const chip of MCP_TRY_CHIPS) {
      const query = lang === "en" ? chip.qEn : chip.qFr;
      expect(findServers(query), `« ${query} » (${lang}) finds nothing`).not.toHaveLength(0);
    }
  });

  it("an unknown tool finds nothing (the empty state then advises)", () => {
    expect(findServers("adobe")).toHaveLength(0);
  });
});
