import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { connectLine } from "@/data/agents/connectGuide";
import ConnectAssistant from "./ConnectAssistant";

// The window that connects ToolTrim to an assistant, from the home page, « Outils pour l'IA » and « Ma stack ».
const meta: Meta<typeof ConnectAssistant> = { title: "Organismes/Connecter mon assistant", component: ConnectAssistant, tags: ["a-valider"] };
export default meta;
type Story = StoryObj<typeof ConnectAssistant>;

const Window = ({ lang, account, publish = false }: { lang: "fr" | "en"; account: boolean; publish?: boolean }) => {
  const [checked, setChecked] = useState(true);
  const [reviews, setReviews] = useState(false);
  return <ConnectAssistant inline open lang={lang} onClose={() => undefined} line={connectLine(lang, account && checked, reviews)} stack={account ? { checked, onChange: setChecked } : undefined} reviews={publish ? { checked: reviews, onChange: setReviews } : undefined}
    renderGuide={(className, content) => <a className={className} href={`/${lang}/agents/connect`}>{content}</a>} />;
};
const langOf = (lang: unknown) => (lang === "en" ? "en" : "fr");

/** Without an account: the catalogue alone, no box. */
export const SansCompte: Story = { render: (_args, { globals }) => <Window lang={langOf(globals.lang)} account={false} /> };

/** The account and Ma stack lead; the catalogue alone is one click away, and changes the line that is copied. */
export const AvecMaStack: Story = {
  render: (_args, { globals }) => <Window lang={langOf(globals.lang)} account />,
  play: async ({ canvas, globals }) => {
    const lang = langOf(globals.lang);
    const writeText = fn(async (_value: string) => {});
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    // The panel fades in as it opens: wait for the step to be seen.
    await waitFor(() => expect(canvas.getByText(lang === "en" ? "Sign in to ToolTrim" : /Connecte-toi à ToolTrim/)).toBeVisible());
    const copy = canvas.getByRole("button", { name: lang === "en" ? "Copy for my assistant" : "Copier pour mon assistant" });
    await userEvent.click(copy);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(connectLine(lang, true, false)));
    await userEvent.click(canvas.getByRole("button", { name: lang === "en" ? "Connect the catalogue only" : "Brancher seulement le catalogue" }));
    await expect(canvas.getByText(lang === "en" ? "Ask your question" : /Pose ta question/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: lang === "en" ? "Connect with My stack" : "Brancher avec Ma stack" }));
    // The main button is a new one once the choice changed, and leans towards the pointer: leave it, measure at rest.
    const back = canvas.getByRole("button", { name: lang === "en" ? "Copy for my assistant" : "Copier pour mon assistant" });
    await userEvent.unhover(back);
    await waitFor(() => expect(["none", "0px"]).toContain(getComputedStyle(back).translate));
  },
};

/** Both choices: « Publier des avis à ma place » is never ticked for the person, and changes the line on its own. */
export const AvecLesAvis: Story = {
  render: (_args, { globals }) => <Window lang={langOf(globals.lang)} account publish />,
  play: async ({ canvas, globals }) => {
    const lang = langOf(globals.lang);
    const writeText = fn(async (_value: string) => {});
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const box = canvas.getByRole("checkbox", { name: lang === "en" ? /publish reviews/ : /Publier aussi des avis/ });
    await expect(box).not.toBeChecked();
    await userEvent.click(box);
    const copy = canvas.getByRole("button", { name: lang === "en" ? "Copy for my assistant" : "Copier pour mon assistant" });
    await userEvent.click(copy);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(connectLine(lang, true, true)));
    // The main button leans towards the pointer: leave it, so that the layout is measured at rest.
    await userEvent.unhover(copy);
    await waitFor(() => expect(["none", "0px"]).toContain(getComputedStyle(copy).translate));
  },
};
