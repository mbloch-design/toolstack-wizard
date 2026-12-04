import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import Fold from "./Fold";
import { atoms } from "../atoms";

const meta: Meta<typeof Fold> = { title: "Molécules/Pli", component: Fold, tags: ["a-valider"], decorators: [(Story) => <div style={{ maxWidth: 560 }}><Story /></div>] };
export default meta;
type Story = StoryObj<typeof Fold>;

/** A fold: the title and a chevron, closed by default; a click opens it and the chevron turns. */
export const Closed: Story = {
  render: (_args, { globals }) => <Fold label={globals.lang === "en" ? "How we classify" : "Comment on classe"}><p className={atoms.text}>{globals.lang === "en" ? "Three levels, drawn from what the file does." : "Trois niveaux, tirés de ce que fait le fichier."}</p></Fold>,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");
  },
};
