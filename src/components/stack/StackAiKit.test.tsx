// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LangContext } from "@/hooks/useLang";
import StackAiKit from "./StackAiKit";
import stackKits from "@/data/agents/stack_kits.json";

vi.mock("@/components/ToolLogo", () => ({ default: () => <span aria-hidden="true" /> }));
afterEach(cleanup);

const view = (slug: string, lang: "fr" | "en" = "fr") => render(<LangContext.Provider value={{ lang, prefix: `/${lang}`, t: (fr, en) => (lang === "en" ? en : fr) }}><MemoryRouter initialEntries={[`/${lang}/stacks/${slug}`]}><Routes>
  <Route path="/:lang/stacks/:slug" element={<StackAiKit slug={slug} toolBySlug={new Map()} />} />
</Routes></MemoryRouter></LangContext.Provider>);

it("a stack without a kit shows nothing", () => {
  const { container } = view("game-artist");
  expect(container).toBeEmptyDOMElement();
});

it.each(Object.entries(stackKits))("%s: one skill to start with, then the rest, each row leading to its sheet", (slug, kit) => {
  view(slug);
  expect(screen.getAllByText("Commence ici")).toHaveLength(1);
  const rows = [...document.querySelectorAll(".sg-app")].map((row) => row.getAttribute("href"));
  expect(rows).toEqual([...kit.skills.map((s) => `/fr/skills/${s.slug}`), ...kit.servers.map((s) => `/fr/mcp/${s.slug}`)]);
  expect(document.body.textContent).not.toMatch(/\b(vous|votre|vos)\b/i);
});

it("reads in English under /en", () => {
  view("consultant-b2b-propre", "en");
  expect(screen.getByRole("heading", { level: 2, name: "What can it take on in this stack?" })).toBeInTheDocument();
  expect(document.querySelector('a[href="/en/agents/start"]')).not.toBeNull();
});
