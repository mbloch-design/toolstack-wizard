import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Button, { buttonAttrs } from "@/ds/Button/Button";
import { Clock, Link2, Zap } from "@/lib/icons";
import HeadStart from "./HeadStart";
import { ways } from "./HeadStart.fixtures";

// After a free submission: the free queue and the fast track side by side, then one action.
const meta: Meta<typeof HeadStart> = { title: "Molécules/Prendre de l'avance", component: HeadStart, tags: ["a-valider"] };
export default meta;
type Story = StoryObj<typeof HeadStart>;

export const CoupeFile: Story = {
  render: (_args, { globals }) => {
    const fr = globals.lang !== "en";
    const { slow, fast } = ways[fr ? "fr" : "en"];
    return <HeadStart name="fast-track" label={fr ? "Coupe-file" : "Fast track"} slow={{ ...slow, icon: <Clock /> }} fast={{ ...fast, icon: <Zap /> }}
      action={<a {...buttonAttrs("primary", "lg")} href="#payer">{fr ? "Accélérer l’examen de ma fiche · 9 $" : "Speed up my review · $9"}</a>}
      promise={fr ? "Remboursé si nous ne retenons pas votre outil." : "Refunded if we do not select your tool."}
      terms={fr ? "La publication vient après notre réponse, seulement si votre outil est retenu. Badge toujours demandé, lien nofollow." : "Publication comes after our answer, only if your tool is selected. Badge still required, nofollow link."}
      exit={<Button variant="quiet">{fr ? "Rester dans la file gratuite" : "Stay in the free queue"}</Button>}
      other={{
        icon: <Link2 />, label: fr ? "Fiche prioritaire" : "Priority review", title: fr ? "Un lien dofollow vers votre site" : "A dofollow link to your site",
        text: fr ? "Depuis un site DR 43. Fiche en ligne sous 5 jours ouvrés, sans badge, sauf outil contraire à nos conditions." : "From a DR 43 site. Live within 5 business days, with no badge, unless the tool breaches our terms.",
        action: <Button variant="raised" size="lg">{fr ? "Choisir la fiche prioritaire · 29 $" : "Get the priority review · $29"}</Button>,
      }} />;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-lead]").length).toBe(1);
  },
};
