import { describe, expect, it } from "vitest";
import { publishedToolTrimScore } from "./toolTrimScore";
import { toolSoftwareApplicationSchema } from "./toolSchema";

const axes = { valeurAjoutee: 4, simplicite: 4, utilisation: 3, puissance: 4, reversibilite: 4 };

describe("published ToolTrim score", () => {
  it("publishes the average of the five axes", () => {
    expect(publishedToolTrimScore({ toolTrimRating: axes })?.score).toBe(3.8);
  });
  it("publishes nothing without evidence on every axis", () => {
    expect(publishedToolTrimScore({ tool_type: "ia", pros: ["a", "b", "c", "d"] })).toBeNull();
    expect(publishedToolTrimScore({ toolTrimRating: { ...axes, puissance: null } })).toBeNull();
  });
  it("sends no review to search engines for an unscored tool", () => {
    const schema = (tool: object) => toolSoftwareApplicationSchema({ tool: { id: "x", slug: "x", name: "X", ...tool }, lang: "en", canonicalUrl: "https://tooltrim.com/en/tool/x" } as never);
    expect(schema({ tool_type: "ia" })).not.toHaveProperty("review");
    expect(schema({ toolTrimRating: axes })).toHaveProperty("review");
  });
});
