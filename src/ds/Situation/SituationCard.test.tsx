import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import notion from "../../../research/mcp/notion-mcp.json";
import type { McpAdvice } from "@/lib/agents";
import { SituationCard } from "./SituationCard";

// R5 (04/12/2026): the page counts which requests are copied; the card only says when its request reached the clipboard.
describe("SituationCard, « Copier la demande » (R5)", () => {
  const situation = (notion.advice as unknown as McpAdvice).situations[0];

  it("tells the page once the request is in the clipboard, and copies the words themselves", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const onCopied = vi.fn();
    render(<ul><SituationCard situation={situation} lang="fr" onCopied={onCopied} /></ul>);
    fireEvent.click(screen.getByRole("button", { name: "Copier la demande" }));
    await waitFor(() => expect(onCopied).toHaveBeenCalledTimes(1));
    expect(writeText).toHaveBeenCalledWith(situation.ask.fr);
  });

  it("tells nothing when the copy fails", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    const onCopied = vi.fn();
    render(<ul><SituationCard situation={situation} lang="fr" onCopied={onCopied} /></ul>);
    fireEvent.click(screen.getAllByRole("button", { name: "Copier la demande" }).at(-1)!);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onCopied).not.toHaveBeenCalled();
  });
});
