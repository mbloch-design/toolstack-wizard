import { describe, expect, it } from "vitest";
import { lienAvecCommission, relPourLienOutil, safeExternalUrl } from "./externalLink";

describe("lienAvecCommission", () => {
  it.each([
    "https://try.gamma.app/bu5hfvmiagd8", "https://tidd.ly/4hRTGb1", "https://www.legalstart.fr/?ae=785",
    "https://lb.affilae.com/r/?p=6328&af=416", "https://unbounce.partnerlinks.io/qkwrva723hqq",
    "https://www.meshy.ai?via=tooltrim", "https://partners.kit.com/u037oht6r48p",
  ])("flags a link that earns a commission: %s", (url) => expect(lienAvecCommission(url)).toBe(true));
  it.each([
    "https://notion.so", "https://platform.claude.com/", "https://apollo.com", "https://motionarray.com/pricing/",
    "https://go.dev/doc/", "https://www.microsoft.com/microsoft-teams", "", undefined,
  ])("never announces a commission on a plain link: %s", (url) => expect(lienAvecCommission(url)).toBe(false));
});

describe("safeExternalUrl", () => {
  it("accepts absolute HTTP and HTTPS links", () => {
    expect(safeExternalUrl("https://example.com/pricing")).toBe("https://example.com/pricing");
    expect(safeExternalUrl("http://example.com")).toBe("http://example.com/");
  });

  it("rejects text, relative paths and unsafe protocols", () => {
    expect(safeExternalUrl(" rapports).")).toBeUndefined();
    expect(safeExternalUrl(" grammaire et clarté.")).toBeUndefined();
    expect(safeExternalUrl("/fr/tools")).toBeUndefined();
    expect(safeExternalUrl("javascript:alert(1)")).toBeUndefined();
  });
});

describe("relPourLienOutil", () => {
  it.each(["https://localdms.com/", "https://www.localdms.com/"])("keeps LocalDMS's official link dofollow: %s", (url) => {
    expect(relPourLienOutil(url, "", url)).toBe("noopener noreferrer");
  });
  it.each(["https://keybrum.com/", "https://www.keybrum.com/"])("keeps Keybrum's official link dofollow: %s", (url) => {
    expect(relPourLienOutil(url, "", url)).toBe("noopener noreferrer");
  });
  it.each(["https://sovkern.com/", "https://www.sovkern.com/"])("keeps Sovkern dofollow: %s", (url) => {
    expect(relPourLienOutil(url, "", url)).toBe("noopener noreferrer");
  });
  it.each(["https://chronokura.com/", "https://www.chronokura.com/"])(
    "keeps Chronokura's official link dofollow: %s",
    (url) => {
      expect(relPourLienOutil(url, "", url)).toBe("noopener noreferrer");
    },
  );
  it.each(["https://drone-ops-mission.fr/", "https://www.drone-ops-mission.fr/"])(
    "keeps the Drone Ops Mission official link dofollow: %s",
    (url) => {
      expect(relPourLienOutil(url, "", url)).toBe("noopener noreferrer");
    },
  );

  it.each(["https://novadesko.com/", "https://www.convoscore.com/", "https://getviralsnap.com/", "https://getsprokl.com/"])(
    "marks the official website link as nofollow: %s",
    (url) => {
      expect(relPourLienOutil(url, "", url)).toBe("nofollow noopener noreferrer");
    },
  );

  it("keeps Viso's direct official link dofollow when no affiliate URL is configured", () => {
    expect(relPourLienOutil("https://viso.ai/", "", "https://viso.ai/"))
      .toBe("noopener noreferrer");
  });

  it.each(["https://nicklaunches.com/", "https://www.nicklaunches.com/"])(
    "keeps the Nick Launches official link dofollow: %s",
    (url) => {
      expect(relPourLienOutil(url, "", url)).toBe("noopener noreferrer");
    },
  );

  it.each(["https://sovkern.com/", "https://www.sovkern.com/"])(
    "keeps Sovkern's official link dofollow: %s",
    (url) => {
      expect(relPourLienOutil(url, "", url)).toBe("noopener noreferrer");
    },
  );
});
