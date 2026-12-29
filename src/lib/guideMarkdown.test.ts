import { describe, expect, it } from "vitest";
import { buildGuideToc, renderGuideMarkdown } from "./guideMarkdown";

describe("article heading hierarchy", () => {
  it("preserves a distinct markdown title without creating a second page H1", () => {
    const markdown = "# An editorial heading\n\n## Details\nBody";
    const html = renderGuideMarkdown(markdown, buildGuideToc(markdown), "The page title");
    expect(html).not.toContain("<h1");
    expect(html).toContain("<h2>An editorial heading</h2>");
  });
  it("omits the repeated page title", () => {
    expect(renderGuideMarkdown("# The page title", [], "The page title")).toBe("");
  });

  it("announces every link that earns a commission, written in markdown or as an HTML button", () => {
    const source = '[Kit](https://partners.kit.com/u037oht6r48p) puis [Gamma](https://try.gamma.app/bu5hfvmiagd8)\n\n<p><a class="ga-cta-btn" href="https://tidd.ly/4hRTGb1" target="_blank" rel="nofollow">FlexClip</a></p>';
    const fr = renderGuideMarkdown(source, [], "Guide");
    expect(fr.match(/rel="sponsored noopener noreferrer"/g)).toHaveLength(3);
    expect(fr.match(/\(lien affilié\)/g)).toHaveLength(3);
    expect(fr.match(/on touche une commission/g)).toHaveLength(1);
    expect(renderGuideMarkdown(source, [], "Guide", { lang: "en" })).toContain("we earn a commission");
  });

  it("says nothing about a commission when no link earns one", () => {
    expect(renderGuideMarkdown("[Notion](https://notion.so)", [], "Guide")).not.toMatch(/affilié|commission/);
  });
});
