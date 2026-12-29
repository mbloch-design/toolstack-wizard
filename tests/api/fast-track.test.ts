import { createHmac } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { receiptFixture, startRedis } from "./redis-fixture";
import { httpFixture } from "./http";
import { SUBMISSION_HASH, getSubmission, reserveSubmission } from "../../api/_submission-store";
import type { SubmissionRecord } from "../../api/_submission-contract";
const mocks = vi.hoisted(() => ({ send: vi.fn(), moderator: vi.fn() }));
vi.mock("resend", () => ({ Resend: class { emails = { send: mocks.send }; } }));
vi.mock("../../src/lib/fastTrack.js", async (original) => ({ ...await original<object>(), FAST_TRACK_PRODUCT_ID: "prod_fast" }));
vi.mock("../../api/_reviews.js", () => ({ requireModerator: mocks.moderator, reviewsHandler: vi.fn() }));
import verifyPayment from "../../api/verify-payment";
import accountProfile from "../../api/account-profile";
import { fastTrackAdminHandler } from "../../api/_fast-track";
import { AccountApiError } from "../../api/_account-auth";
import { fastTrackDueOn } from "../../src/lib/fastTrack";

const id = receiptFixture.submissionId;
const free: SubmissionRecord = { ...receiptFixture, checkoutId: undefined, tool: { name: "Sample <b>", url: "https://example.com/", lang: "en" } };
const paid = { id: "ch_fast", mode: "prod", status: "completed", product: { id: "prod_fast" }, order: { status: "paid" }, metadata: { tooltrim_submission_id: id, tooltrim_tool_url: "https://example.com/" } };

it("counts ten business days from the Paris day of payment", () => {
  expect(fastTrackDueOn(Date.parse("2026-12-29T10:00:00Z"))).toBe("2027-01-12");
  expect(fastTrackDueOn(Date.parse("2027-01-02T10:00:00Z"))).toBe("2027-01-15"); // a Saturday
  expect(fastTrackDueOn(Date.parse("2026-12-29T23:30:00Z"))).toBe("2027-01-13"); // already the 30th in Paris
});

const suite = process.env.SUBMISSION_TEST_REDIS_BIN ? describe : describe.skip;
suite("fast track against real Redis", () => {
  let redis: Awaited<ReturnType<typeof startRedis>>;
  let checkout: Record<string, unknown>;
  beforeAll(async () => { redis = await startRedis(); });
  afterAll(async () => { await redis.stop(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  beforeEach(async () => {
    await redis.command(["DEL", SUBMISSION_HASH]);
    checkout = structuredClone(paid);
    vi.stubEnv("SUBMISSION_REDIS_URL", "https://recipe.upstash.io"); vi.stubEnv("SUBMISSION_REDIS_TOKEN", "test"); vi.stubEnv("CREEM_API_KEY", "test"); vi.stubEnv("STACK_ACCOUNT_ENABLED", "true");
    mocks.send.mockReset().mockResolvedValue({ data: { id: "mail" }, error: null }); mocks.moderator.mockReset().mockResolvedValue({});
    vi.stubGlobal("fetch", async (url: unknown, init?: RequestInit) => String(url).includes(".upstash.io") ? redis.fetch(url, init)
      : new Response(JSON.stringify({ ...checkout, id: new URL(String(url)).searchParams.get("checkout_id") })));
  });
  const confirm = async (checkoutId = "ch_fast") => { const h = httpFixture({ kind: "fast_track", checkoutId }); await verifyPayment(h.req, h.res); return { status: h.res.statusCode, body: h.body as Record<string, unknown> }; };
  const admin = async (method: string, body?: unknown) => { const h = httpFixture(body, method); await fastTrackAdminHandler(h.req, h.res); return { status: h.res.statusCode, body: h.body as { requests: Record<string, unknown>[]; request: Record<string, unknown> } }; };

  it("records a paid fast track once, tells both sides, and leaves the free request untouched", async () => {
    await reserveSubmission(free); const before = await getSubmission(id);
    const first = await confirm(); const again = await confirm();
    expect(first).toEqual({ status: 200, body: { verified: true, toolName: "Sample <b>", dueOn: fastTrackDueOn(Date.now()), lang: "en", duplicate: false } });
    expect(again).toEqual(first);
    expect(mocks.send).toHaveBeenCalledTimes(2);
    expect(mocks.send.mock.calls.map(([mail]) => mail.to).sort()).toEqual(["ada@example.com", "contact@tooltrim.com"]);
    expect(mocks.send.mock.calls.map(([mail]) => mail.html).join()).not.toContain("<b>");
    expect(await getSubmission(id)).toEqual(before);
    expect((await admin("GET")).body.requests).toMatchObject([{ submissionId: id, email: "ada@example.com", handledAt: null, notified: true }]);
  });
  it.each([
    { status: "pending" }, { order: { status: "pending" } }, { order: { status: "refunded" } }, { mode: "test" }, { product: "prod_2LMoN4zyRhNAb53r3rWpwX" },
  ])("refuses anything but a live paid checkout of this product: %j", async (change) => {
    await reserveSubmission(free); Object.assign(checkout, change);
    expect((await confirm()).status).toBe(400); expect(mocks.send).not.toHaveBeenCalled(); expect((await admin("GET")).body.requests).toEqual([]);
  });
  it("does not attach a payment to an unknown or already priority request", async () => {
    expect((await confirm()).status).toBe(409);
    await reserveSubmission({ ...free, checkoutId: "ch_priority" }); expect((await confirm()).status).toBe(409);
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("keeps the first payment and asks for a refund of the second", async () => {
    await reserveSubmission(free); await confirm(); mocks.send.mockClear();
    expect((await confirm("ch_second")).body).toMatchObject({ duplicate: true });
    expect(mocks.send).toHaveBeenCalledTimes(1); expect(mocks.send.mock.calls[0][0]).toMatchObject({ to: "contact@tooltrim.com" }); expect(mocks.send.mock.calls[0][0].html).toContain("ch_second");
  });
  it("stays visible when emails fail, and sends them on the next return", async () => {
    await reserveSubmission(free); mocks.send.mockResolvedValue({ data: null, error: { message: "down" } });
    expect((await confirm()).status).toBe(200); expect((await admin("GET")).body.requests[0].notified).toBe(false);
    mocks.send.mockResolvedValue({ data: { id: "mail" }, error: null }); await confirm();
    expect((await admin("GET")).body.requests[0].notified).toBe(true);
  });
  const webhook = async (event: unknown, signature?: string) => {
    const raw = JSON.stringify(event), h = httpFixture(undefined);
    delete (h.req as { body?: unknown }).body; h.req.query = { resource: "creem-webhook" };
    h.req.headers["creem-signature"] = signature ?? createHmac("sha256", "hook").update(raw).digest("hex");
    h.req.push(raw); h.req.push(null);
    await accountProfile(h.req, h.res); return h.res.statusCode;
  };
  const completed = { id: "evt_1", eventType: "checkout.completed", object: { id: "ch_fast", product: { id: "prod_fast" } } };
  it("records a payment whose page was closed, and the later return adds nothing", async () => {
    vi.stubEnv("CREEM_WEBHOOK_SECRET", "hook"); await reserveSubmission(free);
    expect(await webhook(completed)).toBe(200); expect(await webhook(completed)).toBe(200);
    expect((await confirm()).body).toMatchObject({ duplicate: false });
    expect((await admin("GET")).body.requests).toHaveLength(1); expect(mocks.send).toHaveBeenCalledTimes(2);
  });
  it("rejects a forged notification and never trusts its content", async () => {
    vi.stubEnv("CREEM_WEBHOOK_SECRET", "hook"); await reserveSubmission(free);
    expect(await webhook(completed, "0".repeat(64))).toBe(401); expect(await webhook(completed, "")).toBe(401);
    checkout.order = { status: "pending" }; expect(await webhook(completed)).toBe(503);
    vi.stubEnv("CREEM_WEBHOOK_SECRET", ""); expect(await webhook(completed)).toBe(503);
    expect((await admin("GET")).body.requests).toEqual([]);
  });
  it("ignores the other product and warns once about a payment without a request", async () => {
    vi.stubEnv("CREEM_WEBHOOK_SECRET", "hook");
    expect(await webhook({ ...completed, object: { id: "ch_fast", product: { id: "prod_2LMoN4zyRhNAb53r3rWpwX" } } })).toBe(200); expect(mocks.send).not.toHaveBeenCalled();
    expect(await webhook(completed)).toBe(200); expect(mocks.send).toHaveBeenCalledTimes(1);
    mocks.send.mockResolvedValue({ data: null, error: { message: "down" } }); expect(await webhook(completed)).toBe(503);
  });
  it("marks a request answered and reopens it, for administrators only", async () => {
    await reserveSubmission(free); await confirm();
    expect((await admin("POST", { id, handled: true })).body.request.handledAt).toBeGreaterThan(0);
    expect((await admin("POST", { id, handled: false })).body.request.handledAt).toBeNull();
    expect((await admin("POST", { id: "x", handled: true })).status).toBe(400);
    mocks.moderator.mockRejectedValue(new AccountApiError(403, "BACKOFFICE_FORBIDDEN"));
    expect((await admin("GET")).status).toBe(403); expect((await admin("POST", { id, handled: true })).status).toBe(403);
  });
});
