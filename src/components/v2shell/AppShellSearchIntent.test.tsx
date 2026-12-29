import { cleanup, fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppShellV2 from "./AppShellV2";
import { LangContext } from "@/hooks/useLang";

const gate = vi.hoisted(() => ({ start: vi.fn(), resolve: undefined as undefined | (() => void) }));
vi.mock("@/components/SearchModal", async (original) => {
  gate.start();
  await new Promise<void>(resolve => { gate.resolve = resolve; });
  return original();
});
vi.mock("@/hooks/useSupabaseData", () => ({ useToolSummaries: () => ({tools: []}), useCategories: () => ({categories: []}), usePosts: () => ({posts: []}) }));
vi.mock("@/hooks/useStackPins", () => ({useStackPins: () => ({state:{pinnedToolSlugs:[]}})}));
vi.mock("@/components/v2shell/ShellMenuBody", () => ({default: () => null, RouterLink: ({to,children}:any) => <a href={to}>{children}</a>, ShellAccountMenu: () => null}));
vi.mock("@/components/Footer", () => ({default: () => null}));
vi.mock("@/components/v2shell/HomeGreeting", () => ({default: () => <span>Home</span>}));
vi.mock("@/lib/analytics", () => ({trackEvent:vi.fn()}));
const shell = (route = "/fr/search") => <MemoryRouter initialEntries={[route]}><AppShellV2><h1>Page intacte</h1></AppShellV2></MemoryRouter>;
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe("search module is deferred until explicit intent", () => {
  it("SSR and idle shell don't evaluate the search module; Ctrl+K opens real search and focus returns", async () => {
    expect(renderToString(shell())).toContain("Page intacte");
    expect(gate.start).not.toHaveBeenCalled();
    render(shell());
    expect(gate.start).not.toHaveBeenCalled();
    const trigger = screen.getByRole("button", {name:/Search|Rechercher/});
    trigger.focus();
    fireEvent.keyDown(window,{key:"k",ctrlKey:true});
    const loading = await screen.findByRole("dialog", {name:/Global search|Recherche globale/});
    expect(loading).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("status")).toHaveTextContent(/Loading|Chargement/);
    expect(screen.getByRole("heading", {name:"Page intacte"})).toBeVisible();
    await waitFor(() => expect(gate.start).toHaveBeenCalledTimes(1));
    const close = screen.getByRole("button", {name:/Cancel|Annuler/});
    expect(close).toHaveFocus();
    fireEvent.keyDown(document,{key:"Tab"}); expect(close).toHaveFocus();
    fireEvent.keyDown(document,{key:"Escape"});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).not.toBe("hidden");
    fireEvent.keyDown(window,{key:"k",metaKey:true});
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await act(async () => gate.resolve?.());
    const input=await screen.findByRole("combobox");
    await waitFor(()=>expect(input).toHaveFocus());
    fireEvent.keyDown(document,{key:"Escape"});
    await waitFor(()=>expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(window,{key:"k",metaKey:true});
    expect(await screen.findByRole("combobox")).toBeVisible();
    fireEvent.keyDown(document,{key:"Escape"});
    await waitFor(()=>expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    fireEvent.click(trigger);
    expect(await screen.findByRole("combobox")).toBeVisible();
    expect(gate.start).toHaveBeenCalledTimes(1);
  });

  it("keeps the mobile English trigger, cancellation and focus restoration", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({matches:query === "(max-width: 640px)", media:query, onchange:null, addListener:vi.fn(), removeListener:vi.fn(), addEventListener:vi.fn(), removeEventListener:vi.fn(), dispatchEvent:vi.fn()}));
    render(<LangContext.Provider value={{lang:"en",prefix:"/en",t:(_fr,en)=>en}}>{shell("/en/search")}</LangContext.Provider>);
    const trigger=screen.getByRole("button", {name:/Search/});
    // A mobile tap does not always focus its button (Safari).
    fireEvent.click(trigger);
    expect(await screen.findByRole("dialog", {name:"Global search"})).toBeVisible();
    const input=screen.getByRole("combobox", {name:"Search"});
    await waitFor(()=>expect(input).toHaveFocus());
    fireEvent.click(screen.getByRole("button", {name:"Cancel"}));
    await waitFor(()=>expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});
