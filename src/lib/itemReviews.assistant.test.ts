import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseItemReview, parseItemReviewsPage, withOwnReview } from "./itemReviews";
import { assistantReview, mixedPage, myReview, reviewsEmpty } from "@/ds/Reviews/Reviews.fixtures";

/** Michael, 29/12/2026: an assistant may publish a review, always marked, never in the members' rating nor in what Google reads. */
describe("reviews written by an assistant", () => {
  it("stay marked and counted apart when read", () => {
    const page = parseItemReviewsPage(JSON.parse(JSON.stringify(mixedPage)));
    expect(page).toMatchObject({ count: 12, average: 4.17, assistants: { count: 1, average: 2 } });
    expect(page.reviews.at(-1)?.writtenBy).toBe("assistant");
    expect(() => parseItemReview({ ...assistantReview, writtenBy: "robot" })).toThrow();
  });

  it("read as before while the migration is not applied", () => {
    const { assistants: _a, ...before } = reviewsEmpty;
    const { writtenBy: _w, ...old } = myReview;
    expect(parseItemReviewsPage({ ...before, reviews: [old] })).toMatchObject({ assistants: { count: 0, average: null }, reviews: [{ writtenBy: "member" }] });
  });

  it("move only their own figures, and join the rating once the member rewrites them", () => {
    const start = { ...reviewsEmpty, assistants: { count: 1, average: 2 }, reviews: [assistantReview] };
    expect(withOwnReview(start, assistantReview, null)).toMatchObject({ count: 0, average: null, assistants: { count: 0, average: null }, reviews: [] });
    const taken = withOwnReview(start, assistantReview, { ...assistantReview, rating: 4, writtenBy: "member" });
    expect(taken).toMatchObject({ count: 1, average: 4, assistants: { count: 0 } });
    expect(taken.distribution[4]).toBe(1);
  });

  it("are not in the data sent to Google", () => {
    for (const file of ["src/lib/toolSeo.ts", "src/lib/agentsSeo.ts", "src/pages/ToolDetailPage.tsx", "src/pages/AgentSheetPage.tsx", "vite.config.ts"]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/item_reviews|itemReviewsApi|lib\/itemReviews|api\/reviews/);
    }
  });
});
