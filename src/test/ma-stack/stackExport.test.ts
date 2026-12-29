import { describe, expect, it } from "vitest";
import type { ToolSummary } from "@/hooks/useSupabaseData";
import { stackForAssistant } from "@/lib/stackExport";

const tool = (slug: string, name: string) => ({ id: slug, slug, name }) as ToolSummary;
const stack = {
  total: 27, currency: "EUR" as const, date: new Date(2026, 11, 29), overlaps: [["Figma", "Canva"]] as [string, string][],
  tools: [
    { tool: tool("figma", "Figma"), area: "Créer", cost: { kind: "paid" as const, monthly: 15, currency: "EUR" as const, declared: true, source: "custom" as const }, usage: 4 as const },
    { tool: tool("canva", "Canva"), cost: { kind: "paid" as const, monthly: 12, currency: "EUR" as const, declared: false, source: "catalog" as const } },
    { tool: tool("tally", "Tally"), cost: { kind: "freemium-free" as const } },
    { tool: tool("milanote", "Milanote"), cost: { kind: "unknown" as const } },
  ],
};

describe("My stack, copied for an assistant", () => {
  it("says what I entered apart from a catalogue price", () => {
    const text = stackForAssistant({ ...stack, lang: "fr", trade: "Design" });
    expect(text).toContain("copiée depuis ToolTrim le 29 décembre 2026.\nMon métier : Design.\nCoût connu : environ 27 € par mois.");
    expect(text).toContain("- Figma (Créer) ; 15 €/mois, montant indiqué par moi ; usage 4 sur 5 ; https://tooltrim.com/fr/tool/figma");
    expect(text).toContain("- Canva ; 12 €/mois, prix du catalogue ToolTrim ; https://tooltrim.com/fr/tool/canva");
    expect(text).toContain("Outils gratuits :\n- Tally ; ");
    expect(text).toContain("Prix que je n'ai pas renseigné :\n- Milanote ; ");
    expect(text).toContain("- Figma et Canva");
    expect(text).not.toMatch(/[\u00a0\u202f]/);
  });

  it("speaks English on the English page, and leaves out what is empty", () => {
    const text = stackForAssistant({ ...stack, lang: "en", total: 0, tools: [stack.tools[2]], overlaps: [] });
    expect(text).toContain("copied from ToolTrim on 29 December 2026.\n\nFree tools:\n- Tally ; https://tooltrim.com/en/tool/tally");
    expect(text).not.toMatch(/Known cost|Paid tools|overlaps|My trade/);
  });
});
