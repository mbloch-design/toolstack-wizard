import type { Meta, StoryObj } from "@storybook/react-vite";
import Medal from "./Medal";

const meta: Meta = { title: "Molécules/Médaille", tags: ["a-valider"] };
export default meta;
type Story = StoryObj;

/** Hover a medal to read its word; on a touch screen the word is always there. */
export const Variants: Story = {
  render: (_args, { globals: { lang } }) => <div style={{ display: "grid", gap: 16, padding: 16 }}>
    <Medal label={lang === "en" ? "Partner" : "Partenaire"} />
    <Medal label={lang === "en" ? "Sponsored" : "Sponsorisé"} />
  </div>,
};
