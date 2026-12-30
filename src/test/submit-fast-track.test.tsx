import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
const config = vi.hoisted(() => ({ product: "prod_fast" }));
vi.mock("../lib/fastTrack", async (original) => ({ ...await original<object>(), get FAST_TRACK_PRODUCT_ID() { return config.product; } }));
import { FastTrackReturn, FreeRequestSent } from "../components/FastTrack";
import { FAST_TRACK_SITE_KEY, waits } from "../lib/fastTrack";
import { isFastTrackReturn } from "../lib/fastTrackSite";

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const id = "7ec2090a-9157-43c9-9238-f8931667420d";
const mount = (url: string) => render(<MemoryRouter initialEntries={[url]}><FastTrackReturn priorityPrice="29 $" /></MemoryRouter>);

const sent = (url: string, onPriority = vi.fn()) => <MemoryRouter initialEntries={[url]}><FreeRequestSent submissionId={id} toolName="Sample" toolUrl="https://example.com/" priorityPrice="29 $" onPriority={onPriority} /></MemoryRouter>;

it("ties the payment link to the request already sent", () => {
  render(sent("/fr/submit"));
  const url = new URL(screen.getByRole("link", { name: /Accélérer l’examen/ }).getAttribute("href")!);
  expect(url.pathname).toBe("/payment/prod_fast");
  expect(url.searchParams.get("metadata[tooltrim_submission_id]")).toBe(id);
});
it("computes the two dates from today: ten business days, and the end of the announced 4 to 6 weeks", () => {
  expect(waits(Date.parse("2026-12-29T12:00:00Z"))).toEqual({ dueOn: "2027-01-12", freeUntil: "2027-02-09" });
});
it("stops offering the payment once the server has confirmed it for this request", async () => {
  const page = render(sent("/fr/submit"));
  const link = screen.getByRole("link", { name: /Accélérer l’examen/ });
  link.addEventListener("click", (event) => event.preventDefault()); fireEvent.click(link);
  page.unmount();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ verified: true, toolName: "Sample", dueOn: "2027-01-12", lang: "fr", duplicate: false }))));
  const back = mount("/fr/submit?fast_track=1&checkout_id=ch_1");
  await screen.findByText("Votre demande passe devant."); back.unmount();
  render(sent("/fr/submit"));
  expect(screen.queryByRole("link", { name: /Accélérer l’examen/ })).toBeNull();
  expect(screen.getByRole("heading", { name: "Votre demande passe devant." })).toBeInTheDocument();
});
it("says what the payment does not change, and lets the person stay in the free queue", () => {
  const priority = vi.fn(); render(sent("/fr/submit", priority));
  expect(screen.getByText(/Remboursé si nous ne retenons pas votre outil/)).toBeInTheDocument();
  expect(screen.getByText(/La publication vient ensuite, seulement si votre outil est retenu\. Badge toujours demandé, lien nofollow/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Choisir la fiche prioritaire/ })); expect(priority).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Rester dans la file gratuite" }));
  expect(screen.getByRole("heading", { name: "Sample reste dans la file gratuite." })).toHaveFocus();
  expect(screen.queryByRole("link", { name: /Accélérer l’examen/ })).toBeNull();
  expect(screen.getByText(/Gardez le badge sur votre site/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Voir la fiche prioritaire/ })); expect(priority).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("button", { name: /Revoir le coupe-file/ })); expect(screen.getByRole("link", { name: /Accélérer l’examen/ })).toBeInTheDocument();
});
it("tells a fast-track return from a priority-review return", () => {
  const is = (query: string) => isFastTrackReturn(new URLSearchParams(query));
  expect(is("checkout_id=ch_1&product_id=prod_fast")).toBe(true);
  expect(is("fast_track=1&checkout_id=ch_1")).toBe(true);
  expect(is("paid=1&checkout_id=ch_1&product_id=prod_2LMoN4zyRhNAb53r3rWpwX")).toBe(false);
  expect(is("fast_track=1")).toBe(false);
});
it("announces nothing before the server confirms, then retries", async () => {
  const request = vi.fn().mockResolvedValueOnce(new Response("{}", { status: 503 }))
    .mockResolvedValueOnce(new Response(JSON.stringify({ verified: true, toolName: "Sample", dueOn: "2027-01-12", lang: "fr", duplicate: false })));
  vi.stubGlobal("fetch", request);
  mount("/fr/submit?fast_track=1&checkout_id=ch_1");
  const retry = await screen.findByRole("button", { name: "Réessayer la vérification" });
  expect(screen.queryByText("Votre demande passe devant.")).toBeNull();
  fireEvent.click(retry);
  expect(await screen.findByText("Votre demande passe devant.")).toBeInTheDocument();
  expect(screen.getByText(/12 janvier 2027/)).toBeInTheDocument();
});
it("never offers to pay again when the payment cannot be matched", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 409 })));
  mount("/fr/submit?fast_track=1&checkout_id=ch_1");
  expect(await screen.findByText(/Ne payez pas une seconde fois/)).toBeInTheDocument();
  expect(screen.queryByRole("button")).toBeNull();
});

it("offers the priority review after the payment, as a separate purchase, without putting anything in the address", async () => {
  localStorage.setItem(FAST_TRACK_SITE_KEY, "https://example.com/");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ verified: true, toolName: "Sample", dueOn: "2027-01-12", lang: "fr", duplicate: false }))));
  const Where = () => { const at = useLocation(); return <output>{JSON.stringify([at.pathname, at.search, at.state])}</output>; };
  render(<MemoryRouter initialEntries={["/fr/submit?fast_track=1&checkout_id=ch_1"]}><FastTrackReturn priorityPrice="29 $" /><Where /></MemoryRouter>);
  expect(await screen.findByText(/S’ajoute au coupe-file déjà payé/)).toBeInTheDocument();
  expect(screen.getByText(/14,50\s\$ au lieu de 29\s\$ avec votre code T6OVH6I6B5/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Choisir la fiche · 14,50/ }));
  expect(JSON.parse(screen.getByRole("status").textContent!)).toEqual(["/fr/submit", "", { priority: { toolName: "Sample", toolUrl: "https://example.com/", promo: true } }]);
});
