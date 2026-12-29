import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type Redirect = { source: string; destination: string; permanent: boolean };

const config = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "vercel.json"), "utf8"),
) as { redirects: Redirect[] };

const redirectMap = new Map(config.redirects.map((redirect) => [redirect.source, redirect]));

describe("legacy article redirects", () => {
  it("redirects generic article and blog routes directly to guides", () => {
    expect(redirectMap.get("/article/:slug")?.destination).toBe("/fr/guide/:slug");
    expect(redirectMap.get("/:lang/article/:slug")?.destination).toBe("/:lang/guide/:slug");
    expect(redirectMap.get("/blog/:slug")?.destination).toBe("/fr/guide/:slug");
  });

  it("maps known renamed slugs directly to their canonical destination", () => {
    expect(redirectMap.get("/fr/article/chatgpt-plus-utile")?.destination).toBe(
      "/fr/guide/chatgpt-plus-utile-ou-inutile",
    );
    expect(redirectMap.get("/en/article/minimal-freelance-stack-2026")?.destination).toBe(
      "/en/guide/minimalist-saas-stack-freelancer-2026-under-50-euros",
    );
  });

  it("keeps every legacy redirect permanent", () => {
    const legacyRedirects = config.redirects.filter(({ source }) =>
      source.includes("/article/") || source.startsWith("/blog/"),
    );
    expect(legacyRedirects.length).toBeGreaterThan(0);
    expect(legacyRedirects.every(({ permanent }) => permanent)).toBe(true);
  });

  it("consolidates duplicate product identities in one hop", () => {
    expect(redirectMap.get("/:lang(fr|en)/tool/motion-app")?.destination).toBe("/:lang/tool/motion");
    expect(redirectMap.get("/:lang(fr|en)/tool/anchor-spotify")?.destination).toBe(
      "/:lang/tool/spotify-for-podcasters",
    );
  });

  it("redirects duplicate tool FAQ pages to their canonical fiche", () => {
    const redirect = redirectMap.get("/:lang(fr|en)/tool/:slug/faq");
    expect(redirect?.destination).toBe("/:lang/tool/:slug");
    expect(redirect?.permanent).toBe(true);
  });

  it("keeps redirected audit landing aliases out of sitemap sources", () => {
    const sitemapSources = ["vite.config.ts", "supabase/functions/sitemap/index.ts"]
      .map((file) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8"))
      .join("\n");

    expect(sitemapSources).not.toContain('addUrl(`${BASE}/fr/audit-saas-gratuit`');
    expect(sitemapSources).not.toContain('addUrl(`${BASE}/en/free-saas-audit`');
    expect(sitemapSources).not.toContain('fr: "/fr/audit-saas-gratuit"');
    expect(sitemapSources).not.toContain('path: "/fr/audit-saas-gratuit"');
    expect(sitemapSources).not.toContain('path: "/en/free-saas-audit"');
  });
});

describe("GSC 404 aliases observed on 25 Dec 2026 and rechecked live", () => {
  const cases = [
    ["/fr/tool/convertkit", "/fr/tool/kit"],
    ["/fr/tool/convertkit/prix", "/fr/tool/kit/prix"],
    ["/en/tool/convertkit/reviews", "/en/tool/kit/reviews"],
    ["/fr/tool/aircall-inc", "/fr/tool/aircall"],
    ["/en/tool/aircall-inc/alternatives", "/en/tool/aircall/alternatives"],
    ["/en/tool/aircall-inc/prix", "/en/tool/aircall/pricing"],
    ["/fr/explorer/around/ae-newton3", "/fr/explorer/around/ae-newton4"],
    ["/en/explorer/around/ae-newton3", "/en/explorer/around/ae-newton4"],
    ["/en/explorer/around/apollo", "/en/explorer/around/apollo-io"],
    ["/en/explorer/around/anchor-spotify", "/en/explorer/around/spotify-for-podcasters"],
    ["/guide/claude-opus-4-6-guide-freelances", "/fr/guide/claude-opus-4-6-guide-complet-freelances"],
    ["/guide/notion-gratuit-ou-payant", "/fr/guide/notion-gratuit-ou-payant"],
    ["/guide/chatgpt-plus-utile-ou-inutile", "/fr/guide/chatgpt-plus-utile-ou-inutile"],
    ["/guide/stack-minimaliste-freelance-2026", "/fr/guide/stack-minimaliste-freelance-2026"],
    ["/guide/perplexity-vs-chatgpt-recherche", "/fr/guide/perplexity-vs-chatgpt-recherche"],
    ["/methodologie", "/fr/transparency"],
    ["/tool/cargo-site/", "/en/tool/cargo-site"],
  ];
  it.each(cases)("%s resolves to the same product or guide", (source, destination) => {
    expect(redirectMap.get(source)).toEqual({source, destination, permanent: true});
    expect(redirectMap.has(destination)).toBe(false);
  });
  it("puts the observed wrong-language Aircall subroute before general pricing normalization", () => {
    const exact = config.redirects.findIndex(r=>r.source==="/en/tool/aircall-inc/prix");
    const generic = config.redirects.findIndex(r=>r.source==="/en/tool/:slug/prix");
    expect(exact).toBeGreaterThanOrEqual(0);
    expect(exact).toBeLessThan(generic);
  });
});
