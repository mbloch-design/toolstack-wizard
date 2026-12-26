// Fixed non-catalog baseline, measured on main 2026-12-25:
// 1,384 catalogue records generated 15,946 files; 10 files of headroom.
// The 2026-12-26 LocalDMS release adds 13 generated files (routes/CSS).
// Allow up to 16 files per additional distinct entry, but never let
// deleted entries or malformed records increase the baseline allowance.
export function catalogueFileBudget(tools) {
  if (!Array.isArray(tools)) throw new TypeError("Tool catalogue must be an array");
  const slugs = new Set(tools.map((tool) => {
    if (typeof tool?.slug !== "string" || tool.slug.trim() === "") {
      throw new TypeError("Each catalogue record must have a nonempty slug");
    }
    return tool.slug;
  }));
  return 15_956 + Math.max(0, slugs.size - 1_384) * 16;
}
