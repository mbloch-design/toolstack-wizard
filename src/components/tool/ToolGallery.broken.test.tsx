import { afterEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ToolGallery from "./ToolGallery";

afterEach(() => vi.restoreAllMocks());
const images = ["https://blocked.example/a.jpg", "/ok.jpg"];

it("drops a preview that failed before the page came alive, and keeps the others", () => {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockImplementation(function (this: HTMLImageElement) { return this.src.includes("blocked") ? 0 : 800; });
  render(<ToolGallery images={images} toolName="Sample" variant="hero" />);
  expect(screen.getAllByRole("img").map((img) => img.getAttribute("src"))).toEqual(["/ok.jpg"]);
});
it("keeps a preview that is still loading", () => {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(false);
  render(<ToolGallery images={images} toolName="Sample" variant="hero" />);
  expect(screen.getAllByRole("img")).toHaveLength(2);
});
