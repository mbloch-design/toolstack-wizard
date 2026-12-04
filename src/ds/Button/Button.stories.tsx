import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Pencil, Plus, Search } from "@/lib/icons";
import { expect, userEvent } from "storybook/test";
import Button, { ClipboardButton, FileButton, IconButton, OutboundLink, TextButton, linkClass } from "./Button";

const meta: Meta = { title: "Molécules/Boutons", tags: ["a-valider"] };
export default meta;
type Story = StoryObj;
type Lang = "fr" | "en";
const t = (lang: Lang, fr: string, en: string) => (lang === "fr" ? fr : en);

const row = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 } as const;
const grid = { display: "grid", gap: 24 } as const;

/** Each variant at rest, with an icon, pressed and disabled. Long labels come from the real site. */
export const Matrix: Story = {
  render: (_args, { globals: { lang } }) => <div style={grid}>
    <div style={row}>
      <Button variant="primary">{t(lang, "Ajouter à ma stack", "Add to my stack")}</Button>
      <Button variant="primary" icon={<Plus />}>{t(lang, "Ajouter", "Add")}</Button>
      <Button variant="primary" size="lg" arrow>{t(lang, "Voir mes économies", "See my savings")}</Button>
      <Button variant="primary" disabled>{t(lang, "Enregistré", "Saved")}</Button>
    </div>
    <div style={row}>
      <Button>{t(lang, "D’autres pistes", "More ideas")}</Button>
      <Button icon={<Pencil />}>{t(lang, "Modifier", "Edit")}</Button>
      <Button icon={<Check />} pressed>{t(lang, "Terminé", "Done")}</Button>
      <Button disabled>{t(lang, "Indisponible", "Unavailable")}</Button>
    </div>
    <div style={row}>
      <Button variant="quiet">{t(lang, "Plus tard", "Later")}</Button>
      <TextButton arrow>{t(lang, "Explorer les pistes", "Explore more ideas")}</TextButton>
      <TextButton>{t(lang, "Revoir ce choix", "Review this choice")}</TextButton>
      <a className={linkClass()} href="#explorer">{t(lang, "Explorer les pistes", "Explore more ideas")}</a>
      <TextButton tone="quiet">{t(lang, "Je n’utilise plus cet outil", "I no longer use this tool")}</TextButton>
      <span style={{ font: "var(--tt-text-font)", letterSpacing: "var(--tt-text-tracking)", color: "var(--tt-ink)" }}>{t(lang, "Formule Pro, 3 places. ", "Pro plan, 3 seats. ")}<TextButton tone="inline">{t(lang, "Changer", "Change")}</TextButton></span>
    </div>
    <div style={row}>
      <IconButton label={t(lang, "Ajouter Notion", "Add Notion")} icon={<Plus />} />
      <IconButton label={t(lang, "Ajouter Notion", "Add Notion")} icon={<Plus />} size={40} />
      <IconButton label={t(lang, "Rechercher", "Search")} icon={<Search />} tone="grey" size={40} />
      <IconButton label={t(lang, "Ajouté", "Added")} icon={<Check />} tone="grey" size={32} disabled />
    </div>
  </div>,
};

/** In a narrow column the label stays on one line: the button grows, it never breaks a word. */
export const Narrow: Story = {
  render: (_args, { globals: { lang } }) => <div style={{ ...grid, width: 280 }}>
    <Button variant="primary" size="lg">{t(lang, "Ajouter à ma stack", "Add to my stack")}</Button>
    <Button>{t(lang, "Comparer les alternatives", "Compare alternatives")}</Button>
  </div>,
};

/** Keyboard focus: the same ring on every button and link. */
export const Focus: Story = {
  render: (_args, { globals: { lang } }) => <div style={row}>
    <Button variant="primary" data-focus>{t(lang, "Ajouter", "Add")}</Button>
    <TextButton>{t(lang, "Revoir ce choix", "Review this choice")}</TextButton>
  </div>,
  play: async ({ canvasElement }) => { (canvasElement.querySelector("[data-focus]") as HTMLElement | null)?.focus({ focusVisible: true } as FocusOptions); },
};


/** The atoms of a sheet (R4, 26/11/2026): a file to take, the copy action with its state, a link that leaves the site. */
export const Atoms: Story = {
  render: (_args, { globals: { lang } }) => <div style={grid}>
    <div style={row}>
      <FileButton href="/skill-files/docx/docx.zip" label={t(lang, "Télécharger le skill", "Download the skill")} meta={`ZIP · 168\u00a0Ko`} />
      <ClipboardButton value="npx skills add anthropics/skills --skill docx" label={t(lang, "Copier le SKILL.md", "Copy the SKILL.md")} done={t(lang, "Copié", "Copied")} />
      <ClipboardButton iconOnly value="npx skills add anthropics/skills" label={t(lang, "Copier la commande", "Copy the command")} done={t(lang, "Copié", "Copied")} />
    </div>
    <p style={{ margin: 0 }}><OutboundLink href="https://github.com/anthropics/skills" where="GitHub">anthropics/skills</OutboundLink></p>
  </div>,
  play: async ({ canvas, canvasElement, globals }) => {
    const fr = globals.lang !== "en";
    // The file button: its pictogram, its label in 14 medium, its meta in 14 regular and quieter (the system has no grey text and no 12 outside capitals), the unit held to its number.
    const file = canvasElement.querySelector<HTMLAnchorElement>("a[download]")!;
    await expect(file.querySelector("svg")).not.toBeNull();
    await expect(getComputedStyle(file.querySelector("[class*=fileLabel]")!).fontSize).toBe("14px");
    await expect(getComputedStyle(file.querySelector("[class*=fileMeta]")!).fontSize).toBe("14px");
    // In full ink, never grey (axe, 02/12/2026: the quiet grey was 4.2:1 on the tile).
    await expect(Number(getComputedStyle(file.querySelector("[class*=fileMeta]")!).opacity)).toBe(1);
    await expect(file.textContent).toContain("168\u00a0Ko");
    // The outbound link: a 12 arrow and a title that names where it goes.
    const out = canvas.getByRole("link", { name: /anthropics\/skills/ });
    await expect(out.getAttribute("title")).toBe("GitHub");
    await expect(out.querySelector("svg")!.getAttribute("width")).toBe("12");
    // The copy action says « Copié » to screen readers.
    await userEvent.click(canvas.getByRole("button", { name: fr ? "Copier la commande" : "Copy the command" }));
    await expect(canvasElement.querySelector("[aria-live=polite]")).not.toBeNull();
  },
};
