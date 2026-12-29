import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AssistantConsentPage from "./AssistantConsentPage";
import ConnectedAssistants from "@/components/account/ConnectedAssistants";
import { assistantDestination } from "@/lib/assistantAccess";

const mocks = vi.hoisted(() => ({
  flags: { STACK_ASSISTANT_ENABLED: true }, account: {} as Record<string, unknown>, openAuth: vi.fn(), assign: vi.fn(),
  oauth: { getAuthorizationDetails: vi.fn(), approveAuthorization: vi.fn(), denyAuthorization: vi.fn(), listGrants: vi.fn(), revokeGrant: vi.fn() },
}));
vi.mock("@/config/features", async (original) => ({ ...await original<object>(), get STACK_ASSISTANT_ENABLED() { return mocks.flags.STACK_ASSISTANT_ENABLED; } }));
vi.mock("@/hooks/useStackAccount", () => ({ useStackAccount: () => mocks.account }));
vi.mock("@/components/account/AccountExperienceProvider", () => ({ useAccountExperience: () => ({ openAuth: mocks.openAuth }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { oauth: mocks.oauth } } }));

const details = { authorization_id: "abc", redirect_uri: "https://claude.ai/api/mcp/auth_callback", client: { id: "c1", name: "Claude", uri: "", logo_uri: "" }, user: { id: "A", email: "a@example.test" }, scope: "email" };
const view = (search = "?authorization_id=abc") => render(<MemoryRouter initialEntries={[`/fr/compte/assistant${search}`]}><AssistantConsentPage /></MemoryRouter>);

beforeEach(() => {
  vi.resetAllMocks();
  mocks.flags.STACK_ASSISTANT_ENABLED = true;
  mocks.account = { enabled: true, authInitialized: true, syncStatus: "synced", user: { id: "A", email: "a@example.test" } };
  mocks.oauth.getAuthorizationDetails.mockResolvedValue({ data: details, error: null });
  mocks.oauth.approveAuthorization.mockResolvedValue({ data: { redirect_url: "https://claude.ai/api/mcp/auth_callback?code=x" }, error: null });
  mocks.oauth.denyAuthorization.mockResolvedValue({ data: { redirect_url: "https://claude.ai/api/mcp/auth_callback?error=access_denied" }, error: null });
  vi.stubGlobal("location", { ...window.location, assign: mocks.assign });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("the page where a person lets an assistant read their stack", () => {
  it("says who asks, for which account and where the answer goes, and agrees only on a click", async () => {
    view();
    expect(await screen.findByText(/Claude.*a@example\.test/)).toBeTruthy();
    expect(screen.getByText(/claude\.ai/)).toBeTruthy();
    expect(mocks.oauth.approveAuthorization).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Autoriser la lecture" }));
    await waitFor(() => expect(mocks.assign).toHaveBeenCalledWith("https://claude.ai/api/mcp/auth_callback?code=x"));
    expect(mocks.oauth.approveAuthorization).toHaveBeenCalledWith("abc", { skipBrowserRedirect: true });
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
    expect(screen.queryByRole("button", { name: "Autoriser la lecture" })).toBeNull();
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

it("lists the connected assistants and removes one", async () => {
  mocks.oauth.listGrants.mockResolvedValue({ data: [{ client: details.client, scopes: ["email"], granted_at: "2026-12-29T10:00:00Z" }], error: null });
  mocks.oauth.revokeGrant.mockResolvedValue({ data: {}, error: null });
  render(<MemoryRouter initialEntries={["/fr/compte/parametres"]}><ConnectedAssistants /></MemoryRouter>);
  fireEvent.click(await screen.findByRole("button", { name: "Retirer l’accès de Claude" }));
  expect(await screen.findByText("Aucun assistant ne lit votre stack.")).toBeTruthy();
  expect(mocks.oauth.revokeGrant).toHaveBeenCalledWith({ clientId: "c1" });
});
