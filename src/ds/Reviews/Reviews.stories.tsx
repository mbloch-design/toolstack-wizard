import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import Reviews from "./Reviews";
import { assistantReview, extremePage, mixedPage, myHiddenReview, myReview, notionPage, reviewsEmpty } from "./Reviews.fixtures";

// Avis des membres, sous « Notre avis » sur une fiche outil, skill ou MCP. Lire est libre ; écrire demande d'être connecté.
const meta: Meta<typeof Reviews> = {
  title: "Fiche outil/Avis des membres",
  component: Reviews,
  // No reference until Michael validates the block.
  tags: ["a-valider"],
  decorators: [(Story) => <div style={{ maxWidth: 1040 }}><Story /></div>],
  args: { itemName: "Notion", onWrite: fn(), onSubmit: fn(async () => {}), onDelete: fn(async () => {}) },
};
export default meta;
type Story = StoryObj<typeof Reviews>;
const lang = (globals: Record<string, unknown>) => (globals.lang === "en" ? "en" : "fr");

/** Nobody has reviewed it yet, the reader is signed out: the button opens the sign-in. */
export const EmptySignedOut: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn={false} state={{ status: "ready", data: reviewsEmpty }} />,
  play: async ({ canvas, args, globals }) => {
    const fr = globals.lang !== "en";
    await expect(canvas.getByText(fr ? "Sois le premier à donner ton avis sur Notion." : "Be the first to review Notion.")).toBeVisible();
    await expect(canvas.getByText(fr ? "Il faut être connecté pour écrire un avis." : "You need to be signed in to write a review.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: fr ? "Écrire un avis" : "Write a review" }));
    await expect(args.onWrite).toHaveBeenCalled();
    await expect(canvas.queryByRole("form")).toBeNull();
  },
};

/** Twelve reviews: the average, the breakdown, the latest reviews and the way to more. */
export const WithReviews: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn={false} state={{ status: "ready", data: notionPage }} onMore={fn()} />,
  play: async ({ canvas, globals }) => {
    const fr = globals.lang !== "en";
    await expect(canvas.getByText(fr ? "4,2" : "4.2")).toBeVisible();
    await expect(canvas.getByText(fr ? "12 avis" : "12 reviews")).toBeVisible();
    // A member without a chosen name is never shown by email.
    await expect(canvas.getByText(fr ? "Membre ToolTrim" : "ToolTrim member")).toBeVisible();
    await expect(canvas.getByRole("button", { name: fr ? /Voir plus d'avis/ : /Show more reviews/ })).toBeVisible();
  },
};

/** Signed in: the button opens the form here; a rating and ten characters are required. */
export const Writing: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn state={{ status: "ready", data: notionPage }} />,
  play: async ({ canvas, args, globals }) => {
    const fr = globals.lang !== "en";
    await userEvent.click(canvas.getByRole("button", { name: fr ? "Écrire un avis" : "Write a review" }));
    await userEvent.click(canvas.getByRole("button", { name: fr ? "Publier" : "Publish" }));
    await expect(canvas.getByText(fr ? "Choisis une note de 1 à 5 étoiles." : "Pick a rating from 1 to 5 stars.")).toBeVisible();
    await expect(args.onSubmit).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByLabelText(fr ? "4 sur 5" : "4 out of 5"));
    await userEvent.type(canvas.getByRole("textbox"), fr ? "Pratique pour suivre mes missions." : "Handy to follow my projects.");
    await userEvent.click(canvas.getByRole("button", { name: fr ? "Publier" : "Publish" }));
    await expect(args.onSubmit).toHaveBeenCalledWith({ rating: 4, body: fr ? "Pratique pour suivre mes missions." : "Handy to follow my projects.", lang: fr ? "fr" : "en" });
  },
};

/** The form open, as the member sees it. */
export const FormOpen: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn initiallyWriting state={{ status: "ready", data: reviewsEmpty }} />,
};

/** The member has reviewed it: their review first, on a grey card, to edit or delete. */
export const MyReview: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn mine={myReview} state={{ status: "ready", data: { ...notionPage, reviews: [myReview, ...notionPage.reviews] } }} />,
  play: async ({ canvas, globals }) => {
    const fr = globals.lang !== "en";
    await expect(canvas.getByText(fr ? "Ton avis" : "Your review")).toBeVisible();
    await expect(canvas.getByRole("button", { name: fr ? "Modifier" : "Edit" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: fr ? "Écrire un avis" : "Write a review" })).toBeNull();
    // Their review is not listed twice.
    await expect(canvas.getAllByText(myReview.body)).toHaveLength(1);
  },
};

/** Hidden by moderation: only its author sees it, and is told. */
export const MyReviewHidden: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn mine={myHiddenReview} state={{ status: "ready", data: notionPage }} />,
};

/** The longest text, one unbroken word, a very long name: nothing overflows. */
export const Extreme: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn={false} itemName="Microsoft Power Automate Desktop" state={{ status: "ready", data: extremePage }} />,
};

export const Loading: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn={false} state={{ status: "loading" }} />,
};

/** The service is down: the block says so quietly, the button still works. */
export const Unavailable: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn={false} state={{ status: "error" }} />,
};

/** An assistant's review says so, and leaves the members' rating as it was. */
export const WithAssistantReview: Story = {
  render: (args, { globals }) => <Reviews {...args} lang={lang(globals)} signedIn={false} state={{ status: "ready", data: mixedPage }} />,
  play: async ({ canvas, globals }) => {
    const en = globals.lang === "en";
    await expect(canvas.getByText(en ? "Written by an assistant" : "Écrit par un assistant")).toBeVisible();
    await expect(canvas.getByText(assistantReview.body)).toBeVisible();
    await expect(canvas.getByText(en ? "12 reviews" : "12 avis")).toBeVisible();
    await expect(canvas.getByText(en ? /^Not counted/ : /^Non compté/)).toBeVisible();
  },
};
