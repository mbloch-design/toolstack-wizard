import { describe, expect, it } from "vitest";
import mcpIndex from "@/data/agents/mcp_index.json";
import skillsIndex from "@/data/agents/skills_index.json";
import type { McpCard, SkillCard } from "./agents";
import { ringAfter, serversNearServer, serversNearSkill, skillsNearServer, skillsNearSkill } from "./agentRelated";

const servers = mcpIndex as unknown as McpCard[];
const skills = skillsIndex as unknown as SkillCard[];
const listed = (skill: SkillCard) => (skill as { listed?: boolean }).listed !== false;

describe("the sheets offered at the foot of a sheet (26/12/2026)", () => {
  it("turns from the sheet itself", () => {
    const ring = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];
    expect(ringAfter(ring, "b").map((x) => x.slug)).toEqual(["c", "a"]);
    expect(ringAfter(ring, "z")).toBe(ring);
  });

  it("offers three other sheets, never the sheet itself, never twice the same", () => {
    const rows = [
      ...servers.map((s) => [s.slug, serversNearServer(servers, s)] as const), ...servers.map((s) => [s.slug, skillsNearServer(skills, s)] as const),
      ...skills.map((k) => [k.slug, skillsNearSkill(skills, k)] as const), ...skills.map((k) => [k.slug, serversNearSkill(servers, k)] as const),
    ];
    for (const [slug, near] of rows) {
      expect(near.length, slug).toBe(3);
      expect(new Set(near.map((x) => x.slug)).size, slug).toBe(3);
      expect(near.map((x) => x.slug), slug).not.toContain(slug);
    }
  });

  it("leaves no skill of a tool with several skills without a link from another sheet", () => {
    const reached = new Set(skills.flatMap((k) => skillsNearSkill(skills, k).map((x) => x.slug)));
    const alone = skills.filter((k) => !skills.some((o) => o.slug !== k.slug && o.host_tool === k.host_tool && listed(o) === listed(k)));
    for (const k of skills) if (!alone.includes(k)) expect(reached.has(k.slug), k.slug).toBe(true);
  });

  it("shows the skill's own server first, and never a developers' skill under a server (step 5, 17/11)", () => {
    const stripe = skills.find((k) => k.slug === "stripe-best-practices")!;
    expect(serversNearSkill(servers, stripe)[0].slug).toBe("stripe-mcp");
    for (const s of servers) for (const k of skillsNearServer(skills, s)) expect(listed(k), `${s.slug}: ${k.slug}`).toBe(true);
  });
});
