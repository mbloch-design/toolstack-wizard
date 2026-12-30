// Fixed non-catalog baseline, measured on main 2026-12-25:
// 1,384 catalogue records generated 15,946 files; 10 files of headroom.
// The 2026-12-26 LocalDMS release adds 13 generated files (routes/CSS).
// Allow up to 16 files per additional distinct entry, but never let
// deleted entries or malformed records increase the baseline allowance.
// The 2026-12-26 agents batches: an MCP or skill sheet writes its FR and EN
// pages plus, for a skill, its SKILL.md; a guide writes FR, EN and at most one
// CSS variant. Same rule as the tools: growth above the baseline is allowed,
// a deletion never raises the ceiling. Measured: +31 files for 9 sheets and 2 guides.
// 2026-12-29, baseline +10 (15,956 to 15,966): « Connecter mon assistant » adds 9 files that belong to no catalogue entry.
// They are /fr and /en/agents/connect (2 index.html), their connect.md and connect-stack.md (4), mcp-catalogue.json (1),
// and the ConnectAssistantWindow and AssistantConsentPage chunks (2). Measured: 16,251 files for a ceiling of 16,248.
const SHEETS_BASELINE = 100;
const GUIDES_BASELINE = 10;
const FILES_PER_PAGE_PAIR = 3;

export function catalogueFileBudget(tools, { sheets = SHEETS_BASELINE, guides = GUIDES_BASELINE } = {}) {
  if (!Array.isArray(tools)) throw new TypeError("Tool catalogue must be an array");
  const slugs = new Set(tools.map((tool) => {
    if (typeof tool?.slug !== "string" || tool.slug.trim() === "") {
      throw new TypeError("Each catalogue record must have a nonempty slug");
    }
    return tool.slug;
  }));
  return 15_966 + Math.max(0, slugs.size - 1_384) * 16
    + (Math.max(0, sheets - SHEETS_BASELINE) + Math.max(0, guides - GUIDES_BASELINE)) * FILES_PER_PAGE_PAIR;
}
