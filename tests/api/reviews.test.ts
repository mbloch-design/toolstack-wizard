import { beforeEach, describe, expect, it, vi } from "vitest";
import { httpFixture } from "./http";
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn(), createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
import handler from "../../api/account-profile";

const owner = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const reviewId = "44444444-4444-4444-8444-444444444444";
const token = `header.${Buffer.from(JSON.stringify({ sub: owner, session_id: sessionId })).toString("base64url")}.signature`;
const review = { id: reviewId, rating: 4, body: "Très bien pour les notes.", lang: "fr", createdAt: "2026-12-04T09:00:00Z", updatedAt: "2026-12-04T09:00:00Z", hidden: false, writtenBy: "member", author: { name: "Alice", avatarUrl: null } };
const summary = { assistants: { count: 0, average: null }, count: 1, average: 4, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0 }, reviews: [review] };

function call(method: string, query: Record<string, string>, body?: unknown, signedIn = true) {
  const f = httpFixture(body, method);
  f.req.query = { resource: "reviews", ...query };
  if (signedIn) f.req.headers.authorization = `Bearer ${token}`;
  return f;
}
async function invoke(method: string, query: Record<string, string>, body?: unknown, signedIn = true) {
  const f = call(method, query, body, signedIn); await handler(f.req, f.res); return f;
}
const rpcNames = () => mocks.rpc.mock.calls.map(([name]) => name);

beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv("STACK_ACCOUNT_ENABLED", "true"); vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "fixture-service"); vi.stubEnv("BACKOFFICE_ADMIN_EMAILS", "admin@example.test");
  mocks.createClient.mockReturnValue({ auth: { getUser: mocks.getUser }, rpc: mocks.rpc });
  mocks.getUser.mockResolvedValue({ data: { user: { id: owner, email: "member@example.test", email_confirmed_at: "2026-10-19T12:00:00Z", is_anonymous: false } }, error: null });
  mocks.rpc.mockImplementation(async (name: string) => ({
    data: name === "require_account_session" ? null : name === "read_item_reviews" ? summary : name === "read_my_item_review" || name === "save_item_review" ? review
      : name === "delete_item_review" || name === "set_item_review_hidden" ? true : name === "list_item_reviews_for_moderation" ? { total: 1, reviews: [{ ...review, kind: "tool", slug: "notion" }] } : null,
    error: null,
  }));
});

describe("public reviews", () => {
  it("reads the summary without a session, through a short shared cache", async () => {
    const f = await invoke("GET", { kind: "tool", slug: "notion" }, undefined, false);
    expect(f.res.statusCode).toBe(200);
    expect(f.body).toEqual({ ...summary, page: 1 });
    expect(f.res.getHeader("Cache-Control")).toContain("s-maxage=60");
    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith("read_item_reviews", { p_kind: "tool", p_slug: "notion", p_limit: 5, p_offset: 0 });
  });
  it("adds the member's own review, never cached", async () => {
    const f = await invoke("GET", { kind: "mcp", slug: "notion-mcp", page: "2" });
    expect(f.body).toMatchObject({ mine: review, page: 2 });
    expect(f.res.getHeader("Cache-Control")).toBe("no-store");
    expect(mocks.rpc).toHaveBeenCalledWith("read_item_reviews", { p_kind: "mcp", p_slug: "notion-mcp", p_limit: 5, p_offset: 5 });
  });
  it.each([{ kind: "page", slug: "notion" }, { kind: "tool", slug: "../x" }, { kind: "tool", slug: "Notion" }, { kind: "tool" }, { kind: "tool", slug: "notion", page: "0" }, { kind: "tool", slug: "notion", page: "1.5" }])("refuses query %j", async (query) => {
    expect((await invoke("GET", query as Record<string, string>, undefined, false)).res.statusCode).toBe(400);
  });
  it("never passes a malformed database payload through", async () => {
    mocks.rpc.mockResolvedValue({ data: { ...summary, reviews: [{ ...review, author: { name: "x", email: undefined, avatarUrl: 2 } }] }, error: null });
    const f = await invoke("GET", { kind: "tool", slug: "notion" }, undefined, false);
    expect(f.res.statusCode).toBe(503); expect(f.body).toEqual({ error: { code: "REVIEWS_UNAVAILABLE" } });
  });
  it("is unavailable while accounts are off", async () => {
    vi.stubEnv("STACK_ACCOUNT_ENABLED", "false");
    const f = await invoke("GET", { kind: "tool", slug: "notion" }, undefined, false);
    expect(f.res.statusCode).toBe(503); expect(f.body).toEqual({ error: { code: "REVIEWS_UNAVAILABLE" } });
  });
});

describe("writing a review", () => {
  it("saves a valid review for the signed-in member", async () => {
    const f = await invoke("PUT", { kind: "tool", slug: "notion" }, { rating: 4, body: "  Très bien pour les notes.  ", lang: "fr" });
    expect(f.res.statusCode).toBe(200); expect(f.body).toEqual({ mine: review });
    expect(mocks.rpc).toHaveBeenCalledWith("save_item_review", { p_owner: owner, p_session: sessionId, p_kind: "tool", p_slug: "notion", p_rating: 4, p_body: "Très bien pour les notes.", p_lang: "fr" });
  });
  it("needs a session", async () => {
    const f = await invoke("PUT", { kind: "tool", slug: "notion" }, { rating: 4, body: "Très bien pour les notes.", lang: "fr" }, false);
    expect(f.res.statusCode).toBe(401); expect(rpcNames()).not.toContain("save_item_review");
  });
  it.each([
    { rating: 6, body: "Très bien pour les notes.", lang: "fr" }, { rating: 4.5, body: "Très bien pour les notes.", lang: "fr" },
    { rating: 4, body: "court", lang: "fr" }, { rating: 4, body: "x".repeat(2001), lang: "fr" }, { rating: 4, body: "Un \u0007 caché dans le texte", lang: "fr" },
    { rating: 4, body: "Très bien pour les notes.", lang: "de" }, { rating: 4, body: "Très bien pour les notes.", lang: "fr", ownerId: owner },
    { rating: 4, body: "Très bien pour les notes." }, null, [],
  ])("refuses %j before touching the database", async (body) => {
    const f = await invoke("PUT", { kind: "tool", slug: "notion" }, body);
    expect(f.res.statusCode).toBe(400); expect(rpcNames()).not.toContain("save_item_review");
  });
  it("maps a deleting account to 409", async () => {
    mocks.rpc.mockImplementation(async (name: string) => ({ data: null, error: name === "save_item_review" ? { code: "PT409", message: "ACCOUNT_DELETING" } : null }));
    const f = await invoke("PUT", { kind: "tool", slug: "notion" }, { rating: 4, body: "Très bien pour les notes.", lang: "fr" });
    expect(f.res.statusCode).toBe(409); expect(f.body).toEqual({ error: { code: "ACCOUNT_DELETING" } });
  });
  it("deletes the member's own review", async () => {
    const f = await invoke("DELETE", { kind: "tool", slug: "notion" });
    expect(f.res.statusCode).toBe(200); expect(f.body).toEqual({ mine: null });
    expect(mocks.rpc).toHaveBeenCalledWith("delete_item_review", { p_owner: owner, p_session: sessionId, p_kind: "tool", p_slug: "notion" });
  });
  it("refuses other methods", async () => { expect((await invoke("PATCH", { kind: "tool", slug: "notion" })).res.statusCode).toBe(405); });
});

describe("moderation", () => {
  const asAdmin = () => mocks.getUser.mockResolvedValue({ data: { user: { id: owner, email: "admin@example.test", email_confirmed_at: "2026-10-19T12:00:00Z", is_anonymous: false } }, error: null });
  it("is closed to members who are not on the list", async () => {
    expect((await invoke("GET", { mode: "moderation" })).res.statusCode).toBe(403);
    expect((await invoke("POST", { mode: "moderation" }, { id: reviewId, hidden: true })).res.statusCode).toBe(403);
    expect(rpcNames()).not.toContain("set_item_review_hidden");
  });
  it("is closed to an unconfirmed admin email", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: owner, email: "admin@example.test", email_confirmed_at: null, is_anonymous: false } }, error: null });
    expect((await invoke("GET", { mode: "moderation" })).res.statusCode).toBe(403);
  });
  it("lists the latest reviews for an admin", async () => {
    asAdmin();
    const f = await invoke("GET", { mode: "moderation" });
    expect(f.res.statusCode).toBe(200); expect(f.body).toEqual({ total: 1, page: 1, reviews: [{ ...review, kind: "tool", slug: "notion" }] });
  });
  it("hides and restores a review", async () => {
    asAdmin();
    const f = await invoke("POST", { mode: "moderation" }, { id: reviewId, hidden: true });
    expect(f.res.statusCode).toBe(200); expect(mocks.rpc).toHaveBeenCalledWith("set_item_review_hidden", { p_id: reviewId, p_hidden: true });
  });
  it.each([{ id: "x", hidden: true }, { id: reviewId }, { id: reviewId, hidden: "yes" }, { id: reviewId, hidden: true, extra: 1 }])("refuses %j", async (body) => {
    asAdmin(); expect((await invoke("POST", { mode: "moderation" }, body)).res.statusCode).toBe(400);
  });
  it("says when the review does not exist", async () => {
    asAdmin(); mocks.rpc.mockImplementation(async () => ({ data: false, error: null }));
    expect((await invoke("POST", { mode: "moderation" }, { id: reviewId, hidden: true })).res.statusCode).toBe(404);
  });
});
