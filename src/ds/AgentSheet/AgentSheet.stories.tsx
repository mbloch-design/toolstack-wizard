import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import Logo from "../Logo/Logo";
import { CONSEQUENCE, say } from "@/lib/agents";
import { CatalogSection } from "../Catalog/Catalog";
import MediaCard, { MediaCards } from "../MediaCard/MediaCard";
import { McpSheetView, SkillSheetView } from "./AgentSheet";
import { sheetStates, skillStates } from "./AgentSheet.fixtures";

// The sheet as /mcp/:slug and /skills/:slug show it, in the reading column: a story in chapters.
const meta: Meta<typeof McpSheetView> = {
  title: "Agents/Fiche",
  component: McpSheetView,
  // No reference until Michael validates the agents section (S1 bis).
  tags: ["a-valider"],
  decorators: [(Story) => <div style={{ maxWidth: 880 }}><Story /></div>],
  // The client choice follows the reader from sheet to sheet: every story starts without one.
  beforeEach: () => { try { window.localStorage.removeItem("tooltrim.agents.client"); } catch { /* none */ } },
};
export default meta;

type Story = StoryObj<typeof McpSheetView>;

/** A consequence's head row in the actions table, asked as « Supprime des données · 4 »: the label in its words, the
 *  count in superscript (19/11, the site's charter). */
const sectionHead = (root: HTMLElement, text: string) => {
  const [label, count] = text.split(" · ");
  return [...root.querySelectorAll<HTMLElement>("th[scope=rowgroup]")].find((head) => head.textContent!.includes(label) && head.querySelector("sup")?.textContent === count)!;
};
const REPORT = "/fr/contact?subject=correction";
const server = (name: keyof typeof sheetStates, toolName: string): Story => ({
  render: (_args, context) => <McpSheetView sheet={sheetStates[name]} toolName={toolName} lang={context.globals.lang}
    title={context.globals.lang === "en" ? `Plug ${toolName} into your assistant` : `Brancher ${toolName} à ton assistant`}
    logo={<Logo tool={{ name: toolName, slug: sheetStates[name].host_tool }} size={40} localOnly />}
    pageUrl={`https://tooltrim.com/fr/mcp/${sheetStates[name].slug}`} reportHref={REPORT} />,
});
const chapters = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => el.dataset.chapter);

/** Count a phrase in the rendered sheet: a fact has one place (17/11). */
/** The actions list sits under a fold (« Voir les 70 actions »): the stories that read it open it first. */
const openActions = async (root: HTMLElement) => {
  const fold = [...root.querySelectorAll<HTMLButtonElement>("button[aria-expanded]")].find((b) => /Voir les \d+ actions|See the \d+ actions/.test(b.textContent ?? ""));
  if (fold && fold.getAttribute("aria-expanded") === "false") { await userEvent.click(fold); await new Promise((resolve) => setTimeout(resolve, 600)); }
};

/** The titles keep their architecture (R4, lot 9): no level is skipped, and a sub-part (H3) is never bigger than the section (H2) it belongs to. */
const assertHeadings = async (root: HTMLElement) => {
  const heads = [...root.querySelectorAll<HTMLElement>("h1, h2, h3, h4")].filter((h) => h.getBoundingClientRect().width > 0);
  let level = 0, h2Size = Infinity;
  for (const h of heads) {
    const n = Number(h.tagName[1]), size = parseFloat(getComputedStyle(h).fontSize);
    await expect(n - level, `« ${h.textContent} » skips a level`).toBeLessThanOrEqual(1);
    level = n;
    if (n === 2) h2Size = size;
    if (n === 3) await expect(size, `« ${h.textContent} » (H3, ${size}px) is bigger than its H2 (${h2Size}px)`).toBeLessThanOrEqual(h2Size);
  }
};

const times = (root: HTMLElement, text: RegExp) => ((root.textContent ?? "").match(new RegExp(text.source, "g")) ?? []).length;

/** The head, then plugging, before any technique; each fact said once; the steps for Claude, then Cursor. */
export const Notion: Story = {
  ...server("notion", "Notion"),
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    const fr = globals.lang !== "en";
    // Content contract (19/11): the verdict leads, the situations, a freelancer's advice, then « Brancher » before the technique.
    await expect(chapters(canvasElement)).toEqual(["head", "fit", "ask", "plug", "tips", "control", "annex"]);
    await assertHeadings(canvasElement);
    await expect(canvasElement.querySelector("[data-verdict]")).not.toBeNull();
    await expect(canvasElement.querySelectorAll("[data-chapter=ask] [data-situation]").length).toBeGreaterThanOrEqual(2);
    const advice = canvasElement.querySelector<HTMLElement>("[data-chapter=tips]")!;
    await expect(advice.querySelectorAll("[data-column=tips] li").length).toBeGreaterThanOrEqual(3);
    // Every pitfall says its way around; the advice says where it comes from.
    const pitfalls = advice.querySelectorAll("[data-column=pitfalls] li");
    await expect(pitfalls.length).toBeGreaterThanOrEqual(2);
    for (const pitfall of pitfalls) await expect(pitfall.textContent).toMatch(fr ? /La parade/ : /Workaround/);
    // Every tip and pitfall says where it comes from, at its foot.
    for (const card of advice.querySelectorAll("li")) await expect(card.querySelector("a[target=_blank]")).not.toBeNull();
    // The sources are a section: a row per source, each name once (« Présentation 4 fois », 19/11).
    const names = [...canvasElement.querySelectorAll<HTMLElement>("[data-chapter=annex] li a[target=_blank] span:first-child")].map((name) => name.textContent);
    await expect(names.length).toBeGreaterThanOrEqual(3);
    await expect(new Set(names).size).toBe(names.length);
    // Each point is a card: its icon, its title, its sentence.
    for (const card of advice.querySelectorAll("li")) await expect(card.querySelector("svg")).not.toBeNull();
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(/^Notion/);
    // A fact has one place: the date, « official ». The plan is summed up in the hook and detailed once, on purpose.
    await expect(times(canvasElement, fr ? /16\s+nov\.\s+2026/ : /16\s+Nov\s+2026/)).toBe(1);
    await expect(canvas.queryByText(fr ? "Fiche technique" : "Technical sheet")).toBeNull();
    // One action in the head: no « Voir les étapes » (17/11).
    await expect(canvas.queryByRole("link", { name: fr ? /voir les étapes/i : /see the steps/i })).toBeNull();
    // Every action that deletes, pays or sends is in view without a click.
    for (const row of canvasElement.querySelectorAll<HTMLElement>("tr[data-kind=delete]:not(tbody[hidden] tr), tr[data-kind=pay]:not(tbody[hidden] tr), tr[data-kind=send]:not(tbody[hidden] tr)")) await expect(row).toBeVisible();
    await expect(canvas.getByRole("link", { name: fr ? "Ouvrir dans Claude" : "Open in Claude" })).toHaveAttribute("href", "https://claude.ai/directory/notion");
    // One fact in one place: a short section shows its list, not a sentence that repeats it; a long one sums up what is folded.
    await expect(canvas.queryByText(fr ? "Mettre à la corbeille des pages, des bases et des commentaires." : "Move pages, databases and comments to trash.")).toBeNull();
    // No sentence listing what is folded (step 8c): the fold is the table's last row and counts the hidden rows only.
    await expect(canvas.queryByText(fr ? /^Et aussi\s:/ : /^And also:/)).toBeNull();
    await expect(canvas.getByRole("button", { name: fr ? /^Voir les 20 autres actions/ : /^Show the 20 other actions/ }).closest("table")).not.toBeNull();
    // The plan detail lives in the « Si ça ne marche pas » fold, said once.
    await expect(canvas.getByText(fr ? /Tu ne peux pas lancer la connexion/ : /Can't start the connection/)).toBeInTheDocument();
    // Each situation says what it gains (19/11), in place of the first requests and their check.
    // A situation (19/11, after Apple's cards): a light grey box, the situation as eyebrow, the headline (h3), the
    // request at the foot and a round copy button that has a name.
    for (const card of canvasElement.querySelectorAll<HTMLElement>("[data-situation]")) {
      await expect(card.querySelector("h3")).not.toBeNull();
      await expect(card.querySelector("button")!.getAttribute("aria-label")).toContain(fr ? "Copier la demande" : "Copy the request");
      await expect(getComputedStyle(card).boxShadow).toBe("none");
      // Its pencil scene (19/11, « parfait, go sur ça »), in place of the icon round: a band of 96 on the text's left
      // edge, 24 above the eyebrow, hidden from assistive technology, no text in it.
      const art = card.querySelector<SVGSVGElement>(":scope > svg[aria-hidden='true']")!;
      await expect(art).not.toBeNull();
      await expect(card.querySelector("[data-palette]")).toBeNull();
      await expect(art.querySelector("text")).toBeNull();
      const box = art.getBoundingClientRect(), eyebrow = card.querySelector("p")!.getBoundingClientRect();
      await expect(Math.round(box.height)).toBe(96);
      // In a column of 840 or more the drawing sits above the text (24 over the eyebrow, on its edge); in a narrower one it is beside it.
      if (eyebrow.top >= box.bottom) { await expect(Math.round(eyebrow.top - box.bottom)).toBe(24); await expect(Math.abs(box.left - eyebrow.left)).toBeLessThan(3); }
      else await expect(eyebrow.left).toBeGreaterThan(box.right);
    }
    // Tabs (step 8c): the assistants, then « Outil de code ▾ » and its menu.
    await expect(canvas.getByRole("tab", { name: /Claude/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("tab", { name: fr ? /Outil de code/ : /Coding tool/ }));
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Cursor" }));
    await waitFor(() => expect(document.body.style.pointerEvents).not.toBe("none"));
    // A direct link is the step's main action; the copy goes just under it.
    await expect(canvas.getByRole("link", { name: fr ? "Ouvrir dans Cursor" : "Open in Cursor" })).toHaveAttribute("href", expect.stringMatching(/^cursor:\/\/anysphere\.cursor-deeplink\/mcp\/install/));
    await expect(canvas.getByRole("button", { name: fr ? "ou copier la configuration" : "or copy the configuration" })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: /Cursor/ }));
    await userEvent.click(screen.getByRole("menuitemradio", { name: fr ? "Adresse du serveur (autre outil)" : "Server address (another tool)" }));
    await waitFor(() => expect(document.body.style.pointerEvents).not.toBe("none"));
    await expect(canvas.getByRole("button", { name: fr ? "Copier l'adresse" : "Copy the address" })).toBeVisible();

    const menu = canvas.getByRole("button", { name: fr ? /copier les instructions/i : /copy the instructions/i });
    await userEvent.click(menu);
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    // On a phone the menu is the system's sheet, outside the canvas: search the document.
    await expect(await screen.findByRole("button", { name: fr ? /^Copier la fiche en Markdown/ : /^Copy the sheet as Markdown/ })).toBeVisible();
    await expect(screen.getByRole("button", { name: fr ? /^Commande Claude Code/ : /^Claude Code command/ })).toBeVisible();
    const list = screen.getByRole("button", { name: fr ? /^Copier la fiche en Markdown/ : /^Copy the sheet as Markdown/ }).closest("ul")!;
    // No empty icon on opening: every logo drawn has loaded, every other mark shows its pictogram.
    // (A drawn logo may still be decoding under a loaded run: wait for it, never accept one that fails.)
    await waitFor(() => { for (const image of list.querySelectorAll("img")) expect(image.complete && image.naturalWidth > 0).toBe(true); });
    for (const mark of list.querySelectorAll<HTMLElement>("[data-mark]")) await expect(mark.querySelector("img, svg")).not.toBeNull();
    // The menu stays inside the content area, never under the sidebar or off screen.
    if (list.dataset.menu !== undefined) {
      const box = list.getBoundingClientRect(), area = canvasElement.querySelector<HTMLElement>("[data-agent-sheet]")!.getBoundingClientRect();
      await expect(box.left).toBeGreaterThanOrEqual(area.left - 1);
      await expect(box.right).toBeLessThanOrEqual(area.right + 1);
    }
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(menu).toHaveAttribute("aria-expanded", "false"));
    // The phone sheet (a modal) frees the page's pointer once it has closed.
    await waitFor(() => expect(getComputedStyle(document.body).pointerEvents).not.toBe("none"));
    // The primary button follows the pointer (magnetic hover): let it go before the layout invariants run.
    await userEvent.unhover(menu);

    // Editing past six and reading fold out in place.
    await expect(canvas.getByRole("button", { name: fr ? /^Voir les 20 autres actions/ : /^Show the 20 other actions/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: fr ? /^Voir les 32 autres actions/ : /^Show the 32 other actions/ })).toBeVisible();
    await expect(canvas.getAllByRole("link", { name: fr ? /liste des outils/i : /list of tools/i })).toHaveLength(1);
    await expect(canvas.getByRole("link", { name: fr ? /signaler une erreur/i : /report an error/i })).toHaveAttribute("href", REPORT);
  },
};
/** The actions inside « Garder la main », gravest first: deleting and sending in view, editing past 6 and reading folded. */
export const NotionActions: Story = {
  ...server("notion", "Notion"),
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    const fr = globals.lang !== "en";
    const control = canvasElement.querySelector<HTMLElement>("[data-chapter=control]")!;
    await expect(control.querySelectorAll("tr[data-kind]").length).toBe(70);
    await expect(sectionHead(canvasElement, fr ? "Supprime des données · 4" : "Deletes data · 4")).toBeVisible();
    await expect(sectionHead(canvasElement, fr ? "Envoie en ton nom · 2" : "Sends in your name · 2")).toBeVisible();
    await expect(sectionHead(canvasElement, fr ? "Modifie tes données · 26" : "Edits your data · 26")).toBeVisible();
    await expect(sectionHead(canvasElement, fr ? "Lecture seule · 38" : "Read only · 38")).toBeVisible();
    await expect(control.querySelectorAll("tr[data-kind=write]:not(tbody[hidden] tr)").length).toBe(6);
    await userEvent.click(canvas.getByRole("button", { name: fr ? /^Voir les 20 autres actions/ : /^Show the 20 other actions/ }));
    await waitFor(() => expect(control.querySelectorAll("tr[data-kind=write]:not(tbody[hidden] tr)").length).toBe(26));
    // Opened in place: the foot now folds it back, the topics head their rows (more than 12 rows).
    await expect(canvas.getAllByRole("button", { name: fr ? /^Réduire/ : /^Show less/ })[0]).toHaveAttribute("aria-expanded", "true");
    await expect(control.querySelectorAll("th[scope=rowgroup]").length).toBeGreaterThan(0);
    await userEvent.click(canvas.getAllByRole("button", { name: fr ? /^Réduire/ : /^Show less/ })[0]);
    await expect(control.querySelectorAll("tr[data-kind=write]:not(tbody[hidden] tr)").length).toBe(6);
    await expect(canvasElement.querySelector("[data-chapter=annex] tr[data-kind]")).toBeNull();
  },
};
/** A payment: « Engage un paiement » with its actions in view, its icon in the alert colour. */
export const StripeActions: Story = {
  ...server("stripe", "Stripe"),
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    await expect(sectionHead(canvasElement, globals.lang === "en" ? "Makes a payment · 3" : "Engage un paiement · 3")).toBeVisible();
    for (const row of canvasElement.querySelectorAll<HTMLElement>("tr[data-kind=pay]:not(tbody[hidden] tr)")) await expect(row).toBeVisible();
  },
};
/** Reading only: « Lecture seule · 9 », « Sans effet sur tes données », the actions folded. */
export const GoogleAnalyticsReadOnly: Story = {
  ...server("googleAnalytics", "Google Analytics"),
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    const fr = globals.lang !== "en";
    // « Sans effet sur tes données » sits in the section's head, at the label's right (step 8d).
    await expect(sectionHead(canvasElement, fr ? "Lecture seule · 9" : "Read only · 9").textContent).toContain(fr ? "Sans effet sur tes données" : "No effect on your data");
    await expect(canvas.getByRole("button", { name: fr ? /^Voir les 3 autres actions/ : /^Show the 3 other actions/ })).toBeVisible();
    // The facts column: read yes, edit no.
    const facts = canvasElement.querySelector("dl")!.textContent ?? "";
    await expect(facts).toContain(fr ? "Modification" : "Edit");
    await expect(canvas.queryByText(fr ? /À vérifier/ : /Check:/)).toBeNull();
  },
};
/** The vendor gives a directory link: « Ouvrir dans Claude »; paying comes first in control. */
export const StripePays: Story = {
  ...server("stripe", "Stripe"),
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    const fr = globals.lang !== "en";
    await expect(canvas.getByRole("link", { name: fr ? "Ouvrir dans Claude" : "Open in Claude" })).toHaveAttribute("href", "https://claude.ai/directory/stripe");
    for (const row of canvasElement.querySelectorAll<HTMLElement>("[data-chapter=control] tr[data-kind=pay]:not(tbody[hidden] tr)")) await expect(row).toBeVisible();
    await expect(canvas.getByText(fr ? /attendent ton accord dans le Dashboard Stripe/ : /wait for your approval in the Stripe Dashboard/)).toBeVisible();
  },
};
/** ChatGPT through the server address: where to paste it, from ChatGPT's own documentation. */
export const BufferChatGPT: Story = {
  ...server("buffer", "Buffer"),
  play: async ({ canvas, globals }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /ChatGPT/ }));
    await expect(canvas.getByRole("button", { name: globals.lang === "en" ? "Copy the address" : "Copier l'adresse" })).toBeVisible();
    await expect(canvas.getByText(/Add custom MCP server/)).toBeVisible();
  },
};
/** Nothing readable from the chosen assistant: the card says so and sends to the vendor's documentation. */
export const MiroNoEntryForGemini: Story = {
  ...server("miro", "Miro"),
  play: async ({ canvas, globals }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Gemini/ }));
    await expect(canvas.getByText(globals.lang === "en" ? /Gemini does not document where to paste it/ : /Gemini ne documente pas où la coller/)).toBeVisible();
  },
};
/** No tool list published: the action fold says so instead of showing an empty list; no write request to try. */
export const AhrefsNoToolList = server("ahrefs", "Ahrefs");
/** Installed on the computer: the prerequisite comes first. */
export const FigmaDesktop: Story = {
  ...server("figmaDesktop", "Figma"),
  play: async ({ canvas, globals }) => {
    await expect(canvas.getByText(globals.lang === "en" ? /You need a Figma plan that includes it/ : /Il faut un forfait Figma qui l'inclut/)).toBeVisible();
  },
};
/** A skill through a coding tool: « pour développeurs » in the title and the hook; the step 1 bis chapters. */
export const SkillFigmaUse: Story = {
  render: (_args, context) => <SkillSheetView skill={skillStates.figmaUse} lang={context.globals.lang} reportHref={REPORT}
    logo={<Logo tool={{ name: "Figma", slug: "figma" }} size={40} localOnly />} />,
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    const fr = globals.lang !== "en";
    await expect(chapters(canvasElement)).toEqual(["head", "teach", "plug", "annex"]);
    await expect(canvas.getByRole("heading", { level: 1, name: fr ? /, pour développeurs$/ : /, for developers$/ })).toBeVisible();
    await expect(canvas.getByText(fr ? /^Pour développeurs\s:/ : /^For developers:/)).toBeVisible();
  },
};
/** A skill that ships with the server (Notion Skills): nothing to install, no « pour développeurs ». */
export const SkillNothingToInstall: Story = {
  render: (_args, context) => <SkillSheetView skill={skillStates.notionSkills} lang={context.globals.lang} reportHref={REPORT} />,
  play: async ({ canvas, globals }) => {
    const fr = globals.lang !== "en";
    await expect(canvas.queryByText(fr ? /pour développeurs/i : /for developers/i)).toBeNull();
    await expect(canvas.getAllByText(fr ? /^Rien à installer/ : /^Nothing to install/).length).toBeGreaterThan(0);
  },
};

/** The whole Notion sheet as Michael reviews it (step 1 bis), at 1440 and 375: six chapters on alternating bands. */
export const FicheComplete: Story = {
  render: (_args, { globals }) => {
    const lang = globals.lang;
    const alt = sheetStates.buffer;
    return <McpSheetView sheet={sheetStates.notion} toolName="Notion" lang={lang}
      title={lang === "en" ? "Plug Notion into your assistant" : "Brancher Notion à ton assistant"}
      logo={<Logo tool={{ name: "Notion", slug: "notion" }} size={40} localOnly />}
      pageUrl="https://tooltrim.com/fr/mcp/notion-mcp" reportHref={REPORT}
      related={<CatalogSection as="h3" id="story-further" title={lang === "en" ? "Going further" : "Pour aller plus loin"}>
        <MediaCards size="s" label={lang === "en" ? "Going further" : "Pour aller plus loin"}>
          <MediaCard size="s" lang={lang} localLogosOnly tool={{ name: "Notion", slug: "notion" }} category={lang === "en" ? "The tool's page" : "La fiche de l'outil"}
            reason={lang === "en" ? "Notes, docs, wikis and databases." : "Notes, docs, wikis et bases de données."}
            add={{ state: "idle", onAdd: () => {} }} renderLink={(className, content) => <a className={className} href="/fr/tool/notion">{content}</a>} />
          <MediaCard size="s" lang={lang} localLogosOnly tool={{ name: "Buffer", slug: "buffer" }} category={lang === "en" ? "Plugs in too" : "Se branche aussi"}
            reason={alt.card ? say(lang, alt.card) : undefined} renderLink={(className, content) => <a className={className} href="/fr/mcp/buffer-mcp">{content}</a>} />
          <MediaCard size="s" lang={lang} localLogosOnly tool={{ name: "Notion Skills", slug: "notion" }} category={lang === "en" ? "Skill" : "Skill"}
            renderLink={(className, content) => <a className={className} href="/fr/skills/notion-skills">{content}</a>} />
        </MediaCards>
      </CatalogSection>} />;
  },
  play: async ({ canvasElement }) => {
    await openActions(canvasElement);
    // Content contract: six chapters on the white sheet, then the annexes as footnotes.
    await expect(chapters(canvasElement)).toEqual(["head", "fit", "ask", "plug", "tips", "control", "annex"]);
    const tones = [...canvasElement.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => el.dataset.tone);
    await expect(tones).toEqual(["white", "white", "white", "white", "white", "white", "notes"]);
    // One vocabulary of consequence: no « Lit / Modifie / Supprime / Envoie / Paie » tag left anywhere.
    const words = new Set(Object.values(CONSEQUENCE).flatMap((pair) => [...pair]));
    for (const tag of canvasElement.querySelectorAll("span[data-tone]")) await expect(words.has((tag.textContent ?? "").trim())).toBe(true);
  },
};

/** The step holds its action: « Copier l'adresse » in step 1 copies the value, and « Copié » shows. */
export const CopierDepuisLEtape: Story = {
  ...server("notion", "Notion"),
  beforeEach: () => {
    try { window.localStorage.removeItem("tooltrim.agents.client"); } catch { /* none */ }
    const writeText = fn(async (_value: string) => {});
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    (globalThis as { __writeText?: typeof writeText }).__writeText = writeText;
  },
  play: async ({ canvas, globals }) => {
    const fr = globals.lang !== "en";
    await userEvent.click(canvas.getByRole("tab", { name: fr ? /Outil de code/ : /Coding tool/ }));
    await userEvent.click(screen.getByRole("menuitemradio", { name: fr ? "Adresse du serveur (autre outil)" : "Server address (another tool)" }));
    await waitFor(() => expect(document.body.style.pointerEvents).not.toBe("none"));
    await userEvent.click(canvas.getByRole("button", { name: fr ? "Copier l'adresse" : "Copy the address" }));
    const writeText = (globalThis as { __writeText?: ReturnType<typeof fn> }).__writeText!;
    await expect(writeText).toHaveBeenCalledWith("https://mcp.notion.com/mcp");
    await waitFor(() => expect(canvas.getByRole("button", { name: fr ? "Copié" : "Copied" })).toBeVisible());
    // The request in « Vérifiez » has its own copy button.
    await expect(canvas.getAllByRole("button", { name: fr ? "Copier la demande" : "Copy the request" }).length).toBeGreaterThan(0);
    // The address under the steps and every action identifier copy themselves; the French label does not.
    await expect(canvas.getByRole("button", { name: fr ? "Copier https://mcp.notion.com/mcp" : "Copy https://mcp.notion.com/mcp" })).toBeVisible();
    // The identifiers live in « Garder la main », under the fold of the actions: open it first.
    await userEvent.click(canvas.getByRole("button", { name: fr ? /Voir les \d+ actions/ : /See the \d+ actions/ }));
    const id = await canvas.findByRole("button", { name: fr ? "Copier notion-delete-pages" : "Copy notion-delete-pages" });
    await userEvent.click(id);
    await expect(writeText).toHaveBeenLastCalledWith("notion-delete-pages");
    await waitFor(() => expect(id).toHaveAttribute("data-copied"));
  },
};

/** R4 (26/11/2026): a skill sheet laid out like the directories (skillsdirectory.com): chips, a free's view, the analysis, the install card, the SKILL.md. */
export const SkillComplete: Story = {
  render: (_args, context) => <SkillSheetView skill={skillStates.wordSkill} lang={context.globals.lang} reportHref={REPORT} />,
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    const fr = globals.lang !== "en";
    // Laid out like the directories: the head carries the one line, the chips and a free's view; no counters.
    await expect(chapters(canvasElement)).toEqual(["head", "fit", "summary", "install", "source"]);
    await assertHeadings(canvasElement);
    // The title is the name alone, the file type a tag; the folds are the system's (a button with a chevron), never a raw <details>.
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(/^Word$/);
    await expect(canvasElement.querySelectorAll("details")).toHaveLength(0);
    await expect(canvas.getAllByRole("button", { expanded: false }).length).toBeGreaterThan(0);
    // « L'essentiel »: the three questions, the details folded.
    await expect(canvas.getByText(fr ? /Est-ce sûr/ : /Is it safe/)).toBeVisible();
    // A skill for everyone opens on Claude.ai and Desktop (a switch, nothing to copy); the SKILL.md and the ZIP are in the Claude Code tab.
    await expect(canvas.getAllByRole("tab")[0].getAttribute("aria-selected")).toBe("true");
    // One level of tabs; the command of the Claude Code tab, a quiet choice of scope under it that changes the command.
    await userEvent.click(canvas.getByRole("tab", { name: fr ? /Outil de code/ : /Coding tool/ }));
    const before = canvasElement.querySelector("code")?.textContent;
    await userEvent.click(canvas.getByRole("button", { name: fr ? /Installer pour tous tes projets/ : /Install for all your projects/ }));
    await expect(canvasElement.querySelector("code")?.textContent).not.toBe(before);
    // The files are in « Source », not in the install path.
    await expect(canvas.getByRole("button", { name: fr ? /Copier le SKILL.md/ : /Copy the SKILL.md/ })).toBeVisible();
    await expect(canvasElement.querySelector("[data-level]")).not.toBeNull();
    await expect(canvas.getByText(fr ? /Pour toi si/ : /For you if/)).toBeVisible();
  },
};

/** R4 (25/11/2026): a skill with the full sheet (what it is, where from, how to have it, situations, contents, tips and pitfalls, our view). */
export const SkillWithAdvice: Story = {
  render: (_args, context) => <SkillSheetView skill={skillStates.notionSkills} lang={context.globals.lang} reportHref={REPORT} />,
  play: async ({ canvas, canvasElement, globals }) => {
    await openActions(canvasElement);
    const fr = globals.lang !== "en";
    await expect(chapters(canvasElement)).toEqual(["head", "what", "plug", "ask", "contains", "advice", "view", "annex"]);
    await expect(canvas.getByRole("heading", { level: 2, name: fr ? /D'un free à l'autre/ : /From one freelancer to another/ })).toBeVisible();
    // The header: a benefit line, « Sans / Avec », three markers; the verdict sits in « Notre avis ».
    await expect(canvas.getByText(fr ? "Sans" : "Without")).toBeVisible();
    await expect(canvas.getByText(fr ? "Avec" : "With")).toBeVisible();
    await expect(canvasElement.querySelectorAll("[data-skill-brief] li")).toHaveLength(3);
    await expect(canvas.getByRole("heading", { level: 2, name: fr ? /C'est quoi, ce skill/ : /What is this skill/ })).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 2, name: fr ? /Comment l'avoir/ : /How to get it/ })).toBeVisible();
  },
};

