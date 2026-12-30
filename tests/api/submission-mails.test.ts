import { describe, expect, it } from "vitest";
import { fastTrackMails } from "../../api/_fast-track";
import { submissionConfirmation } from "../../api/_submission-mail";
import { FAST_TRACK_PRODUCT_ID, PRIORITY_PROMO } from "../../src/lib/fastTrack";

const id = "7ec2090a-9157-43c9-9238-f8931667420d", toolName = `<b>A & B</b>`, toolUrl = "https://example.com/?a=1&b=2", now = Date.UTC(2026, 11, 30, 12);
const link = (html: string) => new URL(html.match(/class="tt-action" href="([^"]+)"/)![1].replace(/&amp;/g, "&"));
const free = (lang: "fr" | "en") => submissionConfirmation({ submissionId: id, name: "Ada", toolName, toolUrl, paid: false, lang, now }).html;
const paid = (lang: "fr" | "en") => submissionConfirmation({ submissionId: id, name: "Ada", toolName, toolUrl, paid: true, lang, now }).html;
const fast = (lang: "fr" | "en") => fastTrackMails({ version: 1, submissionId: id, checkoutId: "ch_1", toolName, toolUrl, email: "ada@example.com", lang, paidAt: now, dueOn: "2027-01-13" }).confirmation!.html;

describe.each(["fr", "en"] as const)("customer emails (%s)", (lang) => {
  it.each([["free", free], ["priority", paid], ["fast track", fast]] as const)("%s: one offer, a way to refuse offers, signed ToolTrim, safe names", (_, build) => {
    const html = build(lang);
    expect(html.match(/class="tt-action"/g)).toHaveLength(1);
    expect(html).toMatch(/stop/); expect(html).not.toMatch(/Michael|\bte?\b contact|undefined/);
    expect(html).toContain("&lt;b&gt;A &amp; B&lt;/b&gt;"); expect(html).not.toContain("<b>A");
    expect(html).not.toContain(".svg");
  });
  it("free: pays the fast track of this very request", () => {
    const url = link(free(lang));
    expect(url.pathname).toBe(`/payment/${FAST_TRACK_PRODUCT_ID}`);
    expect(url.searchParams.get("metadata[tooltrim_submission_id]")).toBe(id); expect(url.searchParams.get("metadata[tooltrim_tool_url]")).toBe(toolUrl);
    expect(free(lang)).toContain(lang === "fr" ? "10 février 2027" : "10 February 2027");
  });
  it("fast track: opens the priority review of this tool, at half price", () => {
    const url = link(fast(lang));
    expect(url.origin + url.pathname).toBe(`https://tooltrim.com/${lang}/submit`);
    expect(Object.fromEntries(url.searchParams)).toEqual({ from: "fast-track-email", product: toolName, url: toolUrl });
    expect(fast(lang)).toContain(PRIORITY_PROMO.code);
  });
});
