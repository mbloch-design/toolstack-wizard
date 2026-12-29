import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import guides from "@/data/bestOfGuides.json";
import { quickPicks, rankTools, type BestOfTool } from "./bestOfRanking";

// Read authoritative source material; the normal build also validates projected guide data.
const raw = JSON.parse(readFileSync("src/data/tools_v4.json", "utf8")) as BestOfTool[];
const bySlug = new Map(raw.map(tool => [tool.slug, tool]));

describe("best-of titles reflect actual comparable reference prices", () => {
  it("checks all twelve guides in both languages and keeps the lowest price even when already picked", () => {
    expect(guides.guides).toHaveLength(12);
    for (const guide of guides.guides) for (const lang of ["fr", "en"] as const) {
      const rows = rankTools(guide.tools.map(slug => bySlug.get(slug)!), lang);
      expect(rows).toHaveLength(guide.tools.length);
      const picks = quickPicks(rows);
      expect(picks.overall).toBe(rows[0]);
      expect(picks.free).toBe(rows.find(row => row.hasFreePlan) || null);
      const monthly = rows.filter(row => row.priceKind === "recurring" && row.sortPrice > 0);
      const once = rows.filter(row => row.priceKind === "one_time" && row.sortPrice > 0);
      const comparable = monthly.length >= once.length ? monthly : once;
      if (comparable.length >= 2) {
        expect(picks.budget?.sortPrice).toBe(Math.min(...comparable.map(row => row.sortPrice)));
        expect(comparable).toContain(picks.budget);
      } else expect(picks.budget).toBeNull();
      if (guide.id === "3d-render-engines") expect(picks.budget?.tool.slug).toBe("octane-render");
      if (guide.id === "after-effects-plugins") expect(rows.find(row => row.tool.slug === "aescripts-flow")?.priceKind).toBe("one_time");
      if (guide.id === "password-managers") expect(rows.find(row => row.tool.slug === "nordpass")?.sortPrice).toBeGreaterThan(0);
    }
  });
});
