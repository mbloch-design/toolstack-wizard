import type { Meta, StoryObj } from "@storybook/react-vite";
import Medal from "./Medal";

const meta: Meta = { title: "Molécules/Médaille", tags: ["a-valider"] };
export default meta;
type Story = StoryObj;

/** Alone after a name, then with its word when the place is paid. */
export const Variants: Story = {
  render: (_args, { globals: { lang } }) => <div style={{ display: "grid", gap: 16, padding: 16 }}>
    <Medal label={lang === "en" ? "Partner" : "Partenaire"} />
    <Medal label={lang === "en" ? "Sponsored" : "Sponsorisé"} showLabel />
  </div>,
};
