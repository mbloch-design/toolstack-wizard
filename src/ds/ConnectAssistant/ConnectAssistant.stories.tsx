import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { CONNECT_LINE, CONNECT_STACK_LINE } from "@/data/agents/connectGuide";
import ConnectAssistant from "./ConnectAssistant";

// The window that connects ToolTrim to an assistant, from the home page, « Outils pour l'IA » and « Ma stack ».
const meta: Meta<typeof ConnectAssistant> = { title: "Organismes/Connecter mon assistant", component: ConnectAssistant, tags: ["a-valider"] };
export default meta;
type Story = StoryObj<typeof ConnectAssistant>;

const Window = ({ lang, account }: { lang: "fr" | "en"; account: boolean }) => {
  const [checked, setChecked] = useState(false);
  return <ConnectAssistant inline open lang={lang} onClose={() => undefined} line={(checked ? CONNECT_STACK_LINE : CONNECT_LINE)[lang]} stack={account ? { checked, onChange: setChecked } : undefined}
    renderGuide={(className, content) => <a className={className} href={`/${lang}/agents/connect`}>{content}</a>} />;
};
const langOf = (lang: unknown) => (lang === "en" ? "en" : "fr");

/** Without an account: the catalogue alone, no box. */
export const SansCompte: Story = { render: (_args, { globals }) => <Window lang={langOf(globals.lang)} account={false} /> };

/** Ticking « Inclure Ma stack » changes the third step and the line that is copied. */
export const AvecMaStack: Story = {
  render: (_args, { globals }) => <Window lang={langOf(globals.lang)} account />,
  play: async ({ canvas, globals }) => {
    const lang = langOf(globals.lang);
    const writeText = fn(async (_value: string) => {});
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await userEvent.click(canvas.getByRole("checkbox"));
    // The panel fades in as it opens: wait for the step to be seen.
    await waitFor(() => expect(canvas.getByText(lang === "en" ? "Sign in to ToolTrim" : /Connecte-toi à ToolTrim/)).toBeVisible());
    const copy = canvas.getByRole("button", { name: lang === "en" ? "Copy for my assistant" : "Copier pour mon assistant" });
    await userEvent.click(copy);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(CONNECT_STACK_LINE[lang]));
    // The main button leans towards the pointer: leave it, so that the layout is measured at rest.
    await userEvent.unhover(copy);
    await waitFor(() => expect(["none", "0px"]).toContain(getComputedStyle(copy).translate));
  },
};
