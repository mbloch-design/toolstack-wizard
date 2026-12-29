import { beforeEach, describe, expect, it, vi } from "vitest";
import { httpFixture } from "./http";
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn(), send: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ auth: { getUser: mocks.getUser }, rpc: mocks.rpc }) }));
// No test can reach the provider: the client is replaced before the handler loads.
vi.mock("resend", () => ({ Resend: class { emails = { send: mocks.send }; } }));
import handler from "../../api/account-profile";
import { DAILY_LIMIT } from "../../api/_stack-alerts";
import { buildAlertMail } from "../../api/_stack-alert-mail";

const owner = "11111111-1111-4111-8111-111111111111", stop = "33333333-3333-4333-8333-333333333333", secret = "fixture-cron-secret-0001";
const token = `header.${Buffer.from(JSON.stringify({ sub: owner, session_id: "22222222-2222-4222-8222-222222222222" })).toString("base64url")}.signature`;
const state = (date = "2027-01-03") => ({ version: 4, decisions: {}, billing: { paid: ["notion"], reviewed: [], choices: {} }, usage: {}, trade: null, dailyRate: null, renewals: { notion: { date, repeat: "yearly" } },
  selection: { version: 3, needs: [], pinnedToolSlugs: ["notion"], toolEntries: [{ toolSlug: "notion", needIds: [], intent: "stack", assignmentMode: "pending", addedAt: "2026-10-19T12:00:00.000Z" }] } });
const person = (n = 1, date?: string) => ({ owner: `11111111-1111-4111-8111-${String(n).padStart(12, "0")}`, email: `p${n}@example.test`, lang: "fr", token: stop, since: "2026-12-29", state: state(date) });
let recipients: unknown[], sent: Set<string>;
async function invoke(method: string, query: Record<string, string> = {}, body?: unknown, authorization = `Bearer ${token}`) {
  const f = httpFixture(body, method); f.req.query = { resource: "stack-alerts", ...query };
  if (authorization) f.req.headers.authorization = authorization;
  const html = vi.spyOn(f.res, "send"); await handler(f.req, f.res); return Object.assign(f, { html });
}
const daily = () => invoke("GET", { mode: "daily" }, undefined, `Bearer ${secret}`);
const names = () => mocks.rpc.mock.calls.map(([name]) => name);

beforeEach(() => {
  vi.resetAllMocks(); vi.unstubAllGlobals(); vi.useFakeTimers({ now: new Date("2026-12-29T08:00:00Z"), toFake: ["Date"] });
  for (const [key, value] of Object.entries({ STACK_ACCOUNT_ENABLED: "true", STACK_ALERTS_ENABLED: "true", SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "fixture", CRON_SECRET: secret, RESEND_API_KEY: "fixture" })) vi.stubEnv(key, value);
  recipients = [person()]; sent = new Set();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(`# x\n[{"slug":"notion","name":"Notion"}]`)));
  mocks.send.mockResolvedValue({ data: { id: "mail" }, error: null });
  mocks.getUser.mockResolvedValue({ data: { user: { id: owner, email: "member@example.test", email_confirmed_at: "2026-10-19T12:00:00Z", is_anonymous: false } }, error: null });
  mocks.rpc.mockImplementation(async (name: string, args: Record<string, unknown>) => {
    if (name === "list_stack_alert_recipients") { const from = args.p_after ? recipients.findIndex((r) => (r as { owner: string }).owner === args.p_after) + 1 : 0; return { data: recipients.slice(from, from + 100), error: null }; }
    if (name === "claim_stack_alerts") { const fresh = (args.p_keys as string[]).filter((key) => !sent.has(`${args.p_owner}${key}`)); fresh.forEach((key) => sent.add(`${args.p_owner}${key}`)); return { data: fresh, error: null }; }
    if (name === "release_stack_alerts") (args.p_keys as string[]).forEach((key) => sent.delete(`${args.p_owner}${key}`));
    return { data: name === "set_stack_alerts" ? args.p_enabled : name === "read_stack_alerts" ? false : null, error: null };
  });
});

describe("asking for alerts", () => {
  it("reads and saves the choice of the signed-in person only", async () => {
    expect((await invoke("GET")).body).toEqual({ enabled: false });
    expect((await invoke("PUT", {}, { enabled: true, lang: "fr" })).body).toEqual({ enabled: true });
    expect(mocks.rpc).toHaveBeenCalledWith("set_stack_alerts", expect.objectContaining({ p_owner: owner, p_enabled: true, p_lang: "fr" }));
    expect((await invoke("PUT", {}, { enabled: true, lang: "fr" }, "")).res.statusCode).toBe(401);
  });
  it("needs a confirmed address to start, not to stop", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: owner, email: "member@example.test", email_confirmed_at: null } }, error: null });
    expect((await invoke("PUT", {}, { enabled: true, lang: "fr" })).body).toEqual({ error: { code: "EMAIL_NOT_CONFIRMED" } });
    expect((await invoke("PUT", {}, { enabled: false, lang: "fr" })).res.statusCode).toBe(200);
  });
  it.each([{ enabled: "yes", lang: "fr" }, { enabled: true, lang: "de" }, { enabled: true, lang: "fr", owner: "x" }, null])("refuses %j", async (body) => {
    expect((await invoke("PUT", {}, body)).res.statusCode).toBe(400);
  });
  it("is unavailable while switched off", async () => {
    vi.stubEnv("STACK_ALERTS_ENABLED", "");
    expect((await invoke("GET")).res.statusCode).toBe(503); expect((await daily()).res.statusCode).toBe(503);
    expect(mocks.send).not.toHaveBeenCalled();
  });
});

describe("stopping from the message", () => {
  it("opening the link stops nothing, the button does, without a session", async () => {
    const page = await invoke("GET", { stop, lang: "fr" }, undefined, "");
    expect(page.html.mock.calls[0][0]).toContain("Arrêter les alertes ?"); expect(mocks.rpc).not.toHaveBeenCalled();
    const done = await invoke("POST", { stop, lang: "fr" }, undefined, "");
    expect(done.html.mock.calls[0][0]).toContain("C'est arrêté"); expect(mocks.rpc).toHaveBeenCalledWith("stop_stack_alerts", { p_token: stop });
  });
  it("still works when the alerts are switched off, and refuses a malformed link", async () => {
    vi.stubEnv("STACK_ALERTS_ENABLED", "");
    expect((await invoke("POST", { stop }, undefined, "")).res.statusCode).toBe(200);
    expect((await invoke("POST", { stop: "x" }, undefined, "")).res.statusCode).toBe(400);
  });
});

describe("the daily sending", () => {
  it("is closed without the secret", async () => {
    expect((await invoke("GET", { mode: "daily" })).res.statusCode).toBe(401);
    vi.stubEnv("CRON_SECRET", ""); expect((await invoke("GET", { mode: "daily" }, undefined, "Bearer ")).res.statusCode).toBe(401);
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("writes once, even when run twice", async () => {
    expect((await daily()).body).toEqual({ read: 1, sent: 1, failed: 0, skipped: 0 });
    expect((await daily()).body).toMatchObject({ sent: 0 });
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send.mock.calls[0][0]).toMatchObject({ from: "ToolTrim <alertes@tooltrim.com>", to: "p1@example.test", subject: "Notion se renouvelle le 3 janvier" });
  });
  it("says nothing when no date is near", async () => {
    recipients = [person(1, "2027-06-01")]; await daily();
    expect(mocks.send).not.toHaveBeenCalled(); expect(names()).not.toContain("claim_stack_alerts");
  });
  it("tries again tomorrow after a refusal, never after an unknown outcome", async () => {
    mocks.send.mockResolvedValueOnce({ data: null, error: { message: "quota" } }); expect((await daily()).body).toMatchObject({ failed: 1 }); expect(sent.size).toBe(0);
    mocks.send.mockRejectedValueOnce(new Error("timeout")); expect((await daily()).body).toMatchObject({ failed: 1 }); expect(sent.size).toBe(1);
  });
  it("stops at the daily limit and leaves the others for the next day; a broken stack blocks nobody", async () => {
    recipients = [{ ...person(0), state: {} }, ...Array.from({ length: 150 }, (_, i) => person(i + 1))];
    expect((await daily()).body).toMatchObject({ sent: DAILY_LIMIT, skipped: 1 });
    expect((await daily()).body).toMatchObject({ sent: 150 - DAILY_LIMIT });
  });
});

it("the message escapes names and carries the one-click stop", () => {
  const mail = buildAlertMail({ to: "a@example.test", lang: "en", token: stop, name: () => `<b>"X"</b>`, items: [{ kind: "renewal", key: "k", slug: "x", date: "2027-01-03", days: 5, repeat: "once" }] });
  expect(mail.html).not.toContain("<b>"); expect(mail.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
  expect(mail.headers["List-Unsubscribe"]).toContain(stop); expect(mail.text).toContain("Stop these alerts");
});
