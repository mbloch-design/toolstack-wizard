import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
const config = vi.hoisted(() => ({ product: "prod_fast" }));
vi.mock("../lib/fastTrack", async (original) => ({ ...await original<object>(), get FAST_TRACK_PRODUCT_ID() { return config.product; } }));
import { FastTrackOffer, FastTrackReturn } from "../components/FastTrack";
import { isFastTrackReturn } from "../lib/fastTrackSite";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const id = "7ec2090a-9157-43c9-9238-f8931667420d";
const mount = (url: string) => render(<MemoryRouter initialEntries={[url]}><FastTrackReturn /></MemoryRouter>);

it("ties the payment link to the request already sent", () => {
  render(<MemoryRouter><FastTrackOffer submissionId={id} toolUrl="https://example.com/" /></MemoryRouter>);
  const url = new URL(screen.getByRole("link").getAttribute("href")!);
  expect(url.pathname).toBe("/payment/prod_fast");
  expect(url.searchParams.get("metadata[tooltrim_submission_id]")).toBe(id);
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
