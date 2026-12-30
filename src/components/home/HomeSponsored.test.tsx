import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import { CATALOG_PLACEMENTS, type CatalogPlacement } from "@/data/catalogPlacements";
import HomeSponsored from "./HomeSponsored";

const tools = [{ id: "kit", slug: "kit", name: "Kit", shortDescription: "Newsletters", shortDescriptionEn: "Newsletters" }];
const added: CatalogPlacement[] = [];
const place = (entry: CatalogPlacement) => { CATALOG_PLACEMENTS.push(entry); added.push(entry); };
afterEach(() => { for (const entry of added.splice(0)) CATALOG_PLACEMENTS.splice(CATALOG_PLACEMENTS.indexOf(entry), 1); });
const show = () => render(<MemoryRouter><HomeSponsored tools={tools} lang="fr" prefix="/fr" t={(fr) => fr} /></MemoryRouter>);

it("leaves no trace on the homepage while nobody has paid", () => {
  expect(show().container.innerHTML).toBe("");
});
it("labels a paid tool and says the score does not depend on it", () => {
  place({ placement: "home", slug: "kit", sponsored: true, until: "2999-01-01", pitchFr: "Pour ta newsletter." });
  show();
  expect(screen.getByRole("heading", { name: "Sponsorisé" })).toBeTruthy();
  expect(screen.getByRole("link", { name: /Kit Sponsorisé/ }).getAttribute("href")).toBe("/fr/tool/kit");
  expect(screen.getByText(/Leur note n’en dépend pas/)).toBeTruthy();
});
it("drops an ended deal, an unlabelled entry and an unknown tool", () => {
  place({ placement: "home", slug: "kit", sponsored: true, until: "2020-01-01" });
  place({ placement: "home", slug: "kit" });
  place({ placement: "home", slug: "nope", sponsored: true });
  expect(show().container.innerHTML).toBe("");
});
it("gives a partner a medal instead of the tag, and keeps the word when the place is paid", () => {
  place({ placement: "home", slug: "kit", medal: true, sponsored: true, until: "2999-01-01" });
  const { container } = show();
  expect(screen.getByRole("heading", { name: "Partenaire" })).toBeTruthy();
  expect(screen.getByRole("link", { name: /Kit Sponsorisé/ })).toBeTruthy();
  expect(container.querySelector("[data-tone]")).toBeNull();
});
it("shows the medal alone for a partner who did not pay", () => {
  place({ placement: "home", slug: "kit", medal: true });
  show();
  expect(screen.getByRole("link", { name: /Kit Partenaire/ })).toBeTruthy();
  expect(screen.queryByText(/Sponsorisé/)).toBeNull();
});
