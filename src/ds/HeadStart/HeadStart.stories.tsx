import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Button, { buttonAttrs } from "@/ds/Button/Button";
import HeadStart from "./HeadStart";
import { ways } from "./HeadStart.fixtures";

// After a free submission: the free line and the fast track side by side, then one action.
const meta: Meta<typeof HeadStart> = { title: "Molécules/Prendre de l'avance", component: HeadStart, tags: ["a-valider"] };
export default meta;
type Story = StoryObj<typeof HeadStart>;

export const CoupeFile: Story = {
  render: (_args, { globals }) => {
    const fr = globals.lang !== "en";
    return <HeadStart name="fast-track" label={fr ? "Coupe-file" : "Fast track"} {...ways[fr ? "fr" : "en"]}
      action={<a {...buttonAttrs("primary", "lg")} href="#payer">{fr ? "Passer devant · 9 $" : "Skip the line · $9"}</a>}
      promise={fr ? "Remboursé si nous ne retenons pas votre outil." : "Refunded if we do not select your tool."}
      terms={fr ? "Réponse sous 10 jours ouvrés après paiement. Badge toujours demandé, lien nofollow, publication non garantie." : "Answer within 10 business days of payment. Badge still required, nofollow link, publication not guaranteed."}
      exit={<Button variant="quiet">{fr ? "Rester dans la file gratuite" : "Stay in the free line"}</Button>} />;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-lead]").length).toBe(1);
  },
};
