import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Check, Languages } from "@/lib/icons";
import Footer, { FooterActionArrow, footerActionAttrs } from "./Footer";
import { footerBadges, footerContent } from "./Footer.fixtures";

/*
 * The footer (04/12/2026), « La feuille »: the page ends as a white sheet, the footer lies on the grey of the navigation.
 * The cut (the wordmark already trimmed on the blue dashed line) signs it on a computer only, still (Michael:
 * « go pour la coupe ordinateur; sans animation »). Badges on the home page only.
 */
const meta: Meta<typeof Footer> = { title: "Coquille/Pied de page", component: Footer, tags: ["a-valider"], parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj<typeof Footer>;
type Lang = "fr" | "en";

/** The folded end of the site's gesture (FooterTrim, client-only, drawn by the site): one white tile and its check. */
function Kept() {
  return (
    <span aria-hidden="true" style={{ display: "inline-grid", placeItems: "center", width: 40, height: 40, marginLeft: 18, verticalAlign: "middle", borderRadius: 10, background: "var(--tt-bg)", color: "var(--tt-ink)", boxShadow: "var(--tt-card-edge), var(--tt-card-lift)" }}>
      <Check width={18} height={18} />
    </span>
  );
}

/** The end of a page, then its footer, as on the site. */
function Page({ lang, home = false, action = true }: { lang: Lang; home?: boolean; action?: boolean }) {
  const c = footerContent(lang);
  return (
    <div style={{ background: "var(--tt-bg)" }}>
      <main style={{ maxWidth: "var(--tt-page-max)", margin: "0 auto", padding: "var(--tt-space-12) var(--tt-page-pad) 0" }}>
        <h1 style={{ margin: 0, font: "var(--tt-title-xl-font)", letterSpacing: "var(--tt-title-xl-tracking)" }}>{home ? "ToolTrim" : "Guides"}</h1>
        <p style={{ margin: "var(--tt-space-3) 0 0", font: "var(--tt-text-font)", letterSpacing: "var(--tt-text-tracking)" }}>
          {lang === "fr" ? "La fin de la page, juste au-dessus du pied de page." : "The end of the page, right above the footer."}
        </p>
      </main>
      <Footer cut home={c.home} homeLabel={c.homeLabel} signature={c.signature} gesture={<Kept />} voice={c.voice}
        action={action ? <a {...footerActionAttrs()} href={c.actionTo}><span>{c.actionLabel}</span><FooterActionArrow /></a> : undefined}
        indexLabel={c.indexLabel} groups={c.groups} badges={home ? footerBadges : undefined} badgesLabel={c.badgesLabel}
        copyright={c.copyright} legal={c.legal} languages={c.languages} languagesLabel={c.languagesLabel} languageIcon={<Languages />} />
    </div>
  );
}

const computer = () => window.matchMedia("(width >= 1024px)").matches;
const phone = () => window.matchMedia("(width <= 640px)").matches;

/**
 * What every footer says: the index in five places (folded on a phone), the rail, the cut on a computer only.
 * `unfold`: open and close each group on a phone, then let go of the focus, so the story ends as it began (one story
 * does it: its capture never shows a group half open or a focus ring).
 */
async function assertFooter(root: HTMLElement, lang: Lang, unfold = false) {
  const c = footerContent(lang);
  const footer = within(root).getByRole("contentinfo");
  const index = within(footer).getByRole("navigation", { name: c.indexLabel });
  for (const group of c.groups) {
    const place = within(index).getByRole("region", { name: group.title });
    await expect(within(place).getByRole("heading", { level: 2, name: group.title })).toBeVisible();
    if (phone()) {
      // A row of 44 that opens: closed at first, its links out of sight.
      const toggle = within(place).getByRole("button", { name: group.title });
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(within(place).queryAllByRole("link")).toHaveLength(0);
      if (unfold) {
        await userEvent.click(toggle);
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await expect(within(place).getAllByRole("link").map((link) => link.textContent)).toEqual(group.links.map((link) => link.label));
        await userEvent.click(toggle);
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        toggle.blur();
      }
    } else {
      await expect(within(place).queryByRole("button")).toBeNull();
      await expect(within(place).getAllByRole("link").map((link) => link.textContent)).toEqual(group.links.map((link) => link.label));
    }
  }
  // The rail: the legal pages, the cookies (a button: it opens a panel), the language in words.
  await expect(within(footer).getByRole("button", { name: c.legal[3].label })).toBeVisible();
  const languages = within(footer).getByRole("navigation", { name: c.languagesLabel });
  await expect(languages.querySelector("[aria-current='true']")).toHaveTextContent(lang === "fr" ? "Français" : "English");
  await expect(within(languages).getByRole("link")).toHaveAttribute("hreflang", lang === "fr" ? "en" : "fr");
  // The cut: a link home on a computer, the footer's last word; gone below.
  const cut = within(footer).queryByRole("link", { name: c.homeLabel });
  if (computer()) {
    await expect(cut).toBeVisible();
    await expect([...footer.querySelectorAll("a")].at(-1)).toBe(cut);
  } else await expect(cut).toBeNull();
}

/** Every page but the home page and Ma stack. */
export const Signature: Story = {
  name: "Toutes les pages",
  render: (_args, { globals: { lang } }) => <Page lang={lang} />,
  play: async ({ canvasElement, globals }) => {
    await assertFooter(canvasElement, globals.lang, true);
    const c = footerContent(globals.lang);
    await expect(within(canvasElement).getByRole("link", { name: c.actionLabel })).toBeVisible();
    await expect(within(canvasElement).queryByRole("region", { name: c.badgesLabel })).toBeNull();
  },
};

/** The home page: the directories check their badge there, in a quiet strip above the rail. */
export const Home: Story = {
  name: "Accueil, avec les badges",
  render: (_args, { globals: { lang } }) => <Page lang={lang} home />,
  play: async ({ canvasElement, globals }) => {
    await assertFooter(canvasElement, globals.lang);
    const strip = within(canvasElement).getByRole("region", { name: footerContent(globals.lang).badgesLabel });
    await expect(within(strip).getAllByRole("link").map((link) => link.getAttribute("aria-label"))).toEqual(footerBadges.map((badge) => badge.label));
  },
};

/** Ma stack: « Construire ma stack » would point at the page being read, so the footer has no action there. */
export const OnMyStack: Story = {
  name: "Ma stack, sans action",
  render: (_args, { globals: { lang } }) => <Page lang={lang} action={false} />,
  play: async ({ canvasElement, globals }) => {
    await assertFooter(canvasElement, globals.lang);
    await expect(within(canvasElement).queryByRole("link", { name: footerContent(globals.lang).actionLabel })).toBeNull();
  },
};
