import { describe, expect, it } from "vitest";
import skillsIndex from "@/data/agents/skills_index.json";
import { shownSkills, type SkillCard } from "./agents";

/* The skills shown by default (the hub's recommended, the /agents grid) are for everyone AND analysed: a safety level, never a bare card. */
describe("the skills shown by default", () => {
  const shown = shownSkills(skillsIndex as unknown as SkillCard[]);
  it("are for everyone, and each one carries a safety level", () => {
    expect(shown.length).toBeGreaterThan(0);
    for (const skill of shown) {
      expect(skill.everyone, skill.slug).toBe(true);
      expect(skill.safety, skill.slug).toBeTruthy();
    }
  });
  it("start with the documents, in the hub's order", () => {
    expect(shown.slice(0, 4).map((skill) => skill.slug)).toEqual(["docx", "pptx", "xlsx", "pdf"]);
  });
});
