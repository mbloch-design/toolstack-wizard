import fs from "node:fs";
import { describe, expect, it } from "vitest";
import tools from "@/data/tools_v4.json";
import { MERGED_TOOL_SLUGS } from "./mergedTools";
import { normalizePersonalStack, validatePersonalStack } from "./personalStack";
import { normalizeToolCartState } from "./stackState";
import { DEPRECATED_TOOL_SLUGS } from "./toolVisibility";

const at = "2026-10-01T10:00:00.000Z";
const entry = (toolSlug: string, intent = "stack") => ({ toolSlug, needIds: ["organisation"], addedAt: at, assignmentMode: "manual", intent });
const choice = (amount: number) => ({ source: "plan", label: "Basic", amount, currency: "EUR", period: "monthly" });
const saved = (slugs: string[], more: Record<string, unknown> = {}) => ({
  version: 4,
  selection: { version: 3, needs: [], toolEntries: slugs.map((slug) => entry(slug)), pinnedToolSlugs: slugs },
  billing: { paid: [], reviewed: [], choices: {} },
  decisions: {},
  ...more,
});

describe("merged tool sheets", () => {
  it("carries the renewal date the person wrote", () => {
    const renewal = { date: "2027-02-01", repeat: "yearly" };
    expect(normalizePersonalStack(saved(["monday"], { renewals: { monday: renewal } })).renewals).toEqual({ "monday-com": renewal });
  });

  it("points to a sheet that exists, and redirects the old address for good", () => {
    const slugs = new Set((tools as { slug: string }[]).map((tool) => tool.slug));
    const { redirects } = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    for (const [from, to] of Object.entries(MERGED_TOOL_SLUGS)) {
      // Still readable at its old slug, the tool would not need this entry.
      expect(slugs.has(from) && !DEPRECATED_TOOL_SLUGS.has(from)).toBe(false);
      expect(slugs.has(to) && !DEPRECATED_TOOL_SLUGS.has(to)).toBe(true);
      for (const tail of ["", "/:path*"]) {
        expect(redirects).toContainEqual({ source: `/:lang(fr|en)/tool/${from}${tail}`, destination: `/:lang/tool/${to}${tail}`, permanent: true });
      }
    }
  });

  it("keeps the tool, its place, its plan, its usage and its decisions", () => {
    const state = validatePersonalStack(saved(["slack", "monday", "notion"], {
      billing: { paid: ["monday"], reviewed: ["monday"], choices: { monday: choice(27) } },
      usage: { monday: 4 },
      decisions: { "asana|monday": { kind: "keep-one", kept: "monday", removed: "asana", saving: 10, savingCurrency: "EUR", at } },
    }));
    expect(state.selection.pinnedToolSlugs).toEqual(["slack", "monday-com", "notion"]);
    expect(state.selection.toolEntries[1]).toEqual({ ...entry("monday-com") });
    expect(state.billing.paid).toEqual(["monday-com"]);
    expect(state.billing.reviewed).toEqual(["monday-com"]);
    expect(state.billing.choices["monday-com"].amount).toBe(27);
    expect(state.usage).toEqual({ "monday-com": 4 });
    expect(state.decisions).toEqual({ "asana|monday-com": expect.objectContaining({ kept: "monday-com", removed: "asana" }) });
    expect(normalizePersonalStack(state)).toEqual(state);
  });

  it.each(Object.entries(MERGED_TOOL_SLUGS))("keeps a stack saved with %s, now %s", (from, to) => {
    const state = validatePersonalStack(saved([from], {
      billing: { paid: [from], reviewed: [], choices: { [from]: choice(12) } },
      usage: { [from]: 3 },
    }));
    expect(state.selection.pinnedToolSlugs).toEqual([to]);
    expect(state.billing.paid).toEqual([to]);
    expect(state.billing.choices[to].amount).toBe(12);
    expect(state.usage).toEqual({ [to]: 3 });
  });

  it("counts the tool once when both sheets were saved, and keeps the answer given on the kept sheet", () => {
    const state = normalizePersonalStack(saved(["monday", "monday-com"], {
      billing: { paid: ["monday", "monday-com"], reviewed: [], choices: { monday: choice(27), "monday-com": choice(36) } },
      usage: { "monday-com": 2, monday: 5 },
      decisions: { "monday|monday-com": { kind: "keep-both", kept: "monday", saving: 0, at } },
    }));
    expect(state.selection.pinnedToolSlugs).toEqual(["monday-com"]);
    expect(state.billing.paid).toEqual(["monday-com"]);
    expect(state.billing.choices["monday-com"].amount).toBe(36);
    expect(state.usage).toEqual({ "monday-com": 2 });
    expect(state.decisions).toEqual({});
  });

  it("reads older selections, and never turns a used tool back into a wish", () => {
    expect(normalizeToolCartState({ pinnedToolSlugs: ["monday"] }).pinnedToolSlugs).toEqual(["monday-com"]);
    const both = normalizeToolCartState({ toolEntries: [entry("monday-com", "wishlist"), entry("monday")] });
    expect(both.toolEntries).toHaveLength(1);
    expect(both.toolEntries[0].intent).toBe("stack");
  });
});
