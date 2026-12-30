import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AssistantConsentPage from "./AssistantConsentPage";
import ConnectedAssistants from "@/components/account/ConnectedAssistants";
import { assistantDestination } from "@/lib/assistantAccess";

const mocks = vi.hoisted(() => ({
  flags: { STACK_ASSISTANT_ENABLED: true, ASSISTANT_REVIEWS_ENABLED: true }, fetch: vi.fn(), getSession: vi.fn(), account: {} as Record<string, unknown>, openAuth: vi.fn(), assign: vi.fn(), track: vi.fn(),
  oauth: { getAuthorizationDetails: vi.fn(), approveAuthorization: vi.fn(), denyAuthorization: vi.fn(), listGrants: vi.fn(), revokeGrant: vi.fn() },
}));
vi.mock("@/config/features", async (original) => ({ ...await original<object>(), get STACK_ASSISTANT_ENABLED() { return mocks.flags.STACK_ASSISTANT_ENABLED; }, get ASSISTANT_REVIEWS_ENABLED() { return mocks.flags.ASSISTANT_REVIEWS_ENABLED; } }));
vi.mock("@/lib/analytics", async (original) => ({ ...await original<object>(), trackEvent: mocks.track }));
vi.mock("@/hooks/useStackAccount", () => ({ useStackAccount: () => mocks.account }));
vi.mock("@/components/account/AccountExperienceProvider", () => ({ useAccountExperience: () => ({ openAuth: mocks.openAuth }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { oauth: mocks.oauth, getSession: mocks.getSession } } }));

const details = { authorization_id: "abc", redirect_uri: "https://claude.ai/api/mcp/auth_callback", client: { id: "c1", name: "Claude", uri: "", logo_uri: "" }, user: { id: "A", email: "a@example.test" }, scope: "email" };
const view = (search = "?authorization_id=abc") => render(<MemoryRouter initialEntries={[`/fr/compte/assistant${search}`]}><AssistantConsentPage /></MemoryRouter>);

beforeEach(() => {
  vi.resetAllMocks();
  mocks.flags.STACK_ASSISTANT_ENABLED = true; mocks.flags.ASSISTANT_REVIEWS_ENABLED = true;
  mocks.getSession.mockResolvedValue({ data: { session: { access_token: "person" } } });
  mocks.fetch.mockImplementation(async () => new Response(JSON.stringify({ rights: [{ clientId: "c1", readStack: true, writeReviews: true }] })));
  vi.stubGlobal("fetch", mocks.fetch);
  mocks.account = { enabled: true, authInitialized: true, syncStatus: "synced", user: { id: "A", email: "a@example.test" } };
  mocks.oauth.getAuthorizationDetails.mockResolvedValue({ data: details, error: null });
  mocks.oauth.approveAuthorization.mockResolvedValue({ data: { redirect_url: "https://claude.ai/api/mcp/auth_callback?code=x" }, error: null });
  mocks.oauth.denyAuthorization.mockResolvedValue({ data: { redirect_url: "https://claude.ai/api/mcp/auth_callback?error=access_denied" }, error: null });
  vi.stubGlobal("location", { ...window.location, assign: mocks.assign });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const sent = () => mocks.fetch.mock.calls.filter(([, init]) => init.method === "PUT").map(([, init]) => JSON.parse(init.body));

describe("the page where a person lets an assistant into their account", () => {
  it("says who asks, for which account and where the answer goes, and agrees only on a click", async () => {
    view();
    expect(await screen.findByText(/Claude.*a@example\.test/)).toBeTruthy();
    expect(screen.getByText(/claude\.ai/)).toBeTruthy();
    expect(mocks.oauth.approveAuthorization).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Autoriser" }));
    await waitFor(() => expect(mocks.assign).toHaveBeenCalledWith("https://claude.ai/api/mcp/auth_callback?code=x"));
    expect(mocks.oauth.approveAuthorization).toHaveBeenCalledWith("abc", { skipBrowserRedirect: true });
    // Publishing was offered, unticked: it is not given.
    expect(sent()).toEqual([{ clientId: "c1", readStack: true, writeReviews: false }]);
  });

  it("gives the right to publish only when ticked here, apart from the stack", async () => {
    view();
    const publish = await screen.findByRole("checkbox", { name: /Publier des avis/ }) as HTMLInputElement;
    expect(publish.checked).toBe(false);
    fireEvent.click(publish);
    fireEvent.click(screen.getByRole("checkbox", { name: /Lire Ma stack/ }));
    fireEvent.click(screen.getByRole("button", { name: "Autoriser" }));
    await waitFor(() => expect(mocks.assign).toHaveBeenCalled());
    expect(sent()).toEqual([{ clientId: "c1", readStack: false, writeReviews: true }]);
  });

  it("does not connect when the choice could not be saved, nor with nothing chosen", async () => {
    mocks.fetch.mockResolvedValue(new Response("{}", { status: 503 }));
    view();
    const stack = await screen.findByRole("checkbox", { name: /Lire Ma stack/ });
    fireEvent.click(stack);
    expect((screen.getByRole("button", { name: "Autoriser" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(stack);
    fireEvent.click(screen.getByRole("button", { name: "Autoriser" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(mocks.oauth.approveAuthorization).not.toHaveBeenCalled();
  });

  it("counts the steps, never which assistant", async () => {
    mocks.account = { ...mocks.account, user: { id: "A", email: "a@example.test", created_at: new Date().toISOString() } };
    view();
    fireEvent.click(await screen.findByRole("button", { name: "Autoriser" }));
    await waitFor(() => expect(mocks.assign).toHaveBeenCalled());
    expect(mocks.track.mock.calls).toEqual([["assistant_consent_view", { new_account: true }], ["assistant_stack_connected", { new_account: true, stack: true, reviews: false }]]);
  });

  it("does not offer to publish while reviews are closed", async () => {
    mocks.flags.ASSISTANT_REVIEWS_ENABLED = false;
    view();
    await screen.findByRole("checkbox", { name: /Lire Ma stack/ });
    expect(screen.queryByRole("checkbox", { name: /Publier des avis/ })).toBeNull();
  });

  it("sends a refusal back too", async () => {
    view();
    fireEvent.click(await screen.findByRole("button", { name: "Refuser" }));
    await waitFor(() => expect(mocks.assign).toHaveBeenCalledWith(expect.stringContaining("access_denied")));
    expect(mocks.oauth.approveAuthorization).not.toHaveBeenCalled();
  });

  it("asks to sign in first, without reading the request", () => {
    mocks.account = { ...mocks.account, user: null };
    view();
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));
    expect(mocks.openAuth).toHaveBeenCalledWith("signin");
    expect(mocks.oauth.getAuthorizationDetails).not.toHaveBeenCalled();
  });

  it("never offers to agree when the answer would run a script", async () => {
    mocks.oauth.getAuthorizationDetails.mockResolvedValue({ data: { ...details, redirect_uri: "javascript:alert(1)" }, error: null });
    view();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Autoriser" })).toBeNull();
    expect(mocks.assign).not.toHaveBeenCalled();
  });

  it("stays closed, and asks Supabase nothing, while the option is off", () => {
    mocks.flags.STACK_ASSISTANT_ENABLED = false;
    view();
    expect(screen.queryByRole("button")).toBeNull();
    expect(mocks.oauth.getAuthorizationDetails).not.toHaveBeenCalled();
  });
});

it("accepts a site, this computer or an application, and nothing else", () => {
  expect(assistantDestination("https://chatgpt.com/cb")).toMatchObject({ host: "chatgpt.com", local: false });
  expect(assistantDestination("http://127.0.0.1:5000/cb")).toMatchObject({ local: true });
  expect(assistantDestination("cursor://auth/cb")).toMatchObject({ host: "cursor" });
  for (const url of ["http://example.test/cb", "data:text/html,x", "JavaScript:alert(1)", "file:///etc", "nope"]) expect(assistantDestination(url)).toBeNull();
});

it("lists the connected assistants, changes a right and removes one", async () => {
  mocks.oauth.listGrants.mockResolvedValue({ data: [{ client: details.client, scopes: ["email"], granted_at: "2026-12-29T10:00:00Z" }], error: null });
  mocks.oauth.revokeGrant.mockResolvedValue({ data: {}, error: null });
  render(<MemoryRouter initialEntries={["/fr/compte/parametres"]}><ConnectedAssistants /></MemoryRouter>);
  fireEvent.click(await screen.findByRole("checkbox", { name: /Publier des avis/ }));
  await waitFor(() => expect(sent()).toEqual([{ clientId: "c1", readStack: true, writeReviews: false }]));
  await waitFor(() => expect((screen.getByRole("button", { name: "Retirer l’accès de Claude" }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "Retirer l’accès de Claude" }));
  expect(await screen.findByText("Aucun assistant n’est connecté.")).toBeTruthy();
  expect(sent().at(-1)).toEqual({ clientId: "c1", readStack: false, writeReviews: false });
  expect(mocks.oauth.revokeGrant).toHaveBeenCalledWith({ clientId: "c1" });
});
