import { describe, expect, it } from "vitest";
import mcpIndex from "@/data/agents/mcp_index.json";
import { CARD_MAX, type McpCard, type SkillSheet } from "@/lib/agents";
import { serverFoot } from "./agentReport";

const CARDS = mcpIndex as McpCard[];

describe("server cards (step 4)", () => {
  it("say one whole sentence that fits two lines of the narrowest card", () => {
    for (const card of CARDS) {
      expect(card.card, card.slug).toBeTruthy();
      expect(card.card!.fr.length, `${card.slug} fr`).toBeLessThanOrEqual(CARD_MAX);
      expect(card.card!.en.length, `${card.slug} en`).toBeLessThanOrEqual(CARD_MAX);
      expect(card.card!.fr, card.slug).toMatch(/[.!?]$/);
    }
  });

  it("end on how it plugs into your assistant and the gravest consequence", () => {
    const stripe = CARDS.find((card) => card.slug === "stripe-mcp")!;
    expect(serverFoot(stripe, "claude", "fr")).toEqual([{ kind: "one_click", text: "En un clic avec Claude" }, { kind: "pay", text: "Engage un paiement" }]);
    const ga = CARDS.find((card) => card.slug === "google-analytics-mcp")!;
    expect(serverFoot(ga, "claude", "fr")[0]).toEqual({ kind: "configure", text: "À configurer" });
    expect(serverFoot(ga, "gemini", "fr")[0].kind).toBe("elsewhere");
  });
});

describe("skills (step 5)", () => {
  it("are for everyone when nothing is to install or when the sheet says so (no-code skills analysed: Figma, Webflow audits, safe-publish)", async () => {
    const { default: catalog } = await import("@/data/agents/catalog.json");
    const { forEveryone } = await import("@/lib/agents");
    const skills = (catalog as unknown as { skills: SkillSheet[] }).skills;
    const everyone = skills.filter(forEveryone).map((skill) => skill.slug).sort();
    // R4 (26/11/2026): Word, Excel and PowerPoint are for everyone too: nothing to install.
    // The eight skills of the scouting (26/11/2026) have nothing to install either.
    // 28/12/2026: nine more official Anthropic skills for everyone.
    // 03/12/2026: the analysed no-code skills carry audience "everyone" even with an install row.
    expect(everyone).toEqual(["accessibility-audit", "bulk-cms-update", "call-prep", "canva-create-flyer", "canva-resize-for-social-media", "competitive-brief", "contract-review", "design-critique", "docx", "draft-content", "email-sequence", "figma-create-new-file", "figma-generate-diagram", "figma-spec", "figma-use-figjam", "figma-use-slides", "frontend-design", "invoice-chase", "make-scenario-building", "make-scenario-explore", "make-scenario-operations", "make-scenario-reference", "notion-knowledge-capture", "notion-skills", "pdf", "pptx", "proposal-builder", "seo-audit", "site-audit", "skill-creator", "social-content-engine", "status-report", "theme-factory", "webflow-asset-audit", "webflow-cms-best-practices", "webflow-cms-collection-setup", "webflow-custom-code-management", "webflow-flowkit-naming", "webflow-link-checker", "webflow-safe-publish", "webflow-site-activity-log", "xlsx", "zapier-build-workflows", "zapier-onboarding"]);
  });
});

describe("skill cards (step 5)", () => {
  it("end on where the skill goes, never on « Savoir-faire » or the vendor", async () => {
    const { default: index } = await import("@/data/agents/skills_index.json");
    const { skillFoot } = await import("@/lib/agents");
    const skills = index as unknown as { slug: string; everyone: boolean; agents: string[]; publisher: string }[];
    const foot = (slug: string) => skillFoot(skills.find((skill) => skill.slug === slug)!, "fr");
    expect(foot("notion-skills")).toEqual([{ kind: "ready", text: "Sans installation" }]);
    expect(foot("figma-use")).toEqual([{ kind: "install", text: "Dans Claude Code, Codex, Grok Build" }]);
    for (const skill of skills) {
      const text = skillFoot(skill, "fr").map((fact) => fact.text).join(" ");
      expect(text).not.toMatch(/Savoir-faire/);
      expect(text).not.toContain(skill.publisher === "Figma" ? "Par Figma" : `Par ${skill.publisher}`);
    }
  });
});
