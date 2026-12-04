import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkPages, dueSheets, lineDiff, loadSheets, pageFile, pageText, report } from "../check-agent-freshness.mjs";

describe("check-agent-freshness (R5)", () => {
  it("counts a server sheet from the oldest of its facts and its advice, due after 90 days", () => {
    const sheets = [
      { slug: "a", checked: "2026-11-16" },
      { slug: "b", checked: "2026-09-01" },
      { slug: "c", checked: undefined },
    ];
    expect(dueSheets(sheets, "2026-12-04").map((s) => s.slug)).toEqual(["c", "b"]);
    expect(dueSheets(sheets, "2027-02-14").map((s) => s.slug)).toEqual(["c", "b", "a"]);
  });

  it("reads every sheet of the repository, each with a date and the pages it cites", () => {
    const sheets = loadSheets();
    expect(sheets.filter((s) => s.kind === "mcp").length).toBeGreaterThanOrEqual(19);
    for (const s of sheets) {
      expect(s.checked, s.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.urls.length, s.slug).toBeGreaterThan(0);
    }
  });

  it("keeps the text a reader sees, without scripts, menus or footers", () => {
    const html = `<html><head><title>x</title></head><body><nav>Menu</nav><h1>Tools</h1><script>var a=1</script>
      <p>Read&nbsp;reports &amp; audiences</p><p>Read reports &amp; audiences</p><footer>© 2026</footer></body></html>`;
    expect(pageText(html)).toBe("Tools\nRead reports & audiences");
  });

  it("says which lines appeared and disappeared", () => {
    expect(lineDiff("Read reports\nList accounts", "Read reports\nCreate audiences")).toEqual({ added: ["Create audiences"], removed: ["List accounts"] });
  });

  it("finds a changed page, keeps its new text, then finds nothing on the next reading", async () => {
    const store = fs.mkdtempSync(path.join(os.tmpdir(), "freshness-"));
    const url = "https://developers.example.com/mcp/tools";
    const sheets = [{ slug: "example-mcp", urls: [url, "https://example.com/gone"] }];
    let page = "<h1>Tools</h1><p>Read reports</p>".repeat(30);
    const read = async (u) => (u === url ? { text: pageText(page) } : { error: "HTTP 404" });
    const first = await checkPages(sheets, { today: "2026-12-04", update: true, read, store });
    expect(first.fresh.map((p) => p.url)).toEqual([url]);
    expect(first.failed.map((p) => p.error)).toEqual(["HTTP 404"]);
    expect(fs.existsSync(path.join(store, "pages", pageFile(url)))).toBe(true);
    page += "<p>Create audiences</p>";
    const second = await checkPages(sheets, { today: "2027-01-04", update: true, read, store });
    expect(second.changed).toHaveLength(1);
    expect(second.changed[0].added).toEqual(["Create audiences"]);
    expect(report({ today: "2027-01-04", sheets, due: [], pages: second })).toContain("Nouveau sur la page :\n- Create audiences");
    const third = await checkPages(sheets, { today: "2027-02-04", update: true, read, store });
    expect(third.changed).toHaveLength(0);
    expect(third.same).toBe(1);
  });
});
