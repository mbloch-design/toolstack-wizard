import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import DeferredSearchModal from "./DeferredSearchModal";
vi.mock("@/components/SearchModal", () => { throw new Error("Chunk unavailable"); });
afterEach(cleanup);
function CurrentPath() { return <output aria-label="Current path">{useLocation().pathname}</output>; }
it("offers a route fallback if the dynamically loaded modal fails", async () => {
  const close=vi.fn();
  render(<MemoryRouter initialEntries={["/fr/tool/example"]}><DeferredSearchModal onClose={close}/><CurrentPath/></MemoryRouter>);
  expect(await screen.findByRole("alert")).toHaveTextContent(/chargée|loaded/);
  const cancel=screen.getByRole("button", {name:/Annuler|Cancel/});
  const fallback=screen.getByRole("link", {name:/page de recherche|search page/});
  expect(cancel).toHaveFocus();
  fireEvent.keyDown(document,{key:"Tab",shiftKey:true});expect(fallback).toHaveFocus();
  fireEvent.click(fallback);
  await waitFor(()=>expect(screen.getByLabelText("Current path").textContent).toMatch(/\/search$/));
  expect(close).toHaveBeenCalledTimes(1);
});
