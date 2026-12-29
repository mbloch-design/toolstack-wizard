import type { ItemReview, ItemReviewsPage } from "@/lib/itemReviews";

/* Avis des membres : des avis plausibles et les extrêmes (texte long d'un seul mot, nom absent, avatar cassé). */
const review = (id: number, rating: number, body: string, name: string | null, date: string, extra: Partial<ItemReview> = {}): ItemReview => ({
  id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`, rating, body, lang: "fr", createdAt: date, updatedAt: date, hidden: false, writtenBy: "member",
  author: { name, avatarUrl: null }, ...extra,
});

export const reviewsEmpty: ItemReviewsPage = { assistants: { count: 0, average: null }, count: 0, average: null, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, reviews: [] };

export const notionReviews: ItemReview[] = [
  review(1, 5, "Je gère tous mes clients dedans : un espace par client, les devis, les notes de réunion. Le plus long a été de tout ranger au début, ensuite ça tient.", "Camille R.", "2026-11-28T10:00:00Z"),
  review(2, 4, "Très bien pour les notes et les docs partagés.\nUn peu lent sur mobile quand la page est longue.", "Thomas", "2026-11-20T08:30:00Z"),
  review(3, 2, "Trop de possibilités pour ce dont j'ai besoin : j'ai passé plus de temps à organiser qu'à travailler. Je suis repassé à un simple éditeur de notes.", null, "2026-10-02T17:12:00Z"),
  review(4, 5, "Plugs straight into my assistant now, which is what keeps me here.", "Priya", "2026-09-14T12:00:00Z", { lang: "en" }),
];

export const notionPage: ItemReviewsPage = {
  assistants: { count: 0, average: null },  count: 12, average: 4.17, distribution: { 1: 0, 2: 1, 3: 1, 4: 5, 5: 5 }, reviews: notionReviews,
};

export const myReview: ItemReview = review(9, 4, "Je l'utilise tous les jours pour suivre mes missions. Le partage avec les clients est simple.", "Michael", "2026-12-04T09:00:00Z");
export const myHiddenReview: ItemReview = { ...myReview, hidden: true };

/** The worst text: the longest allowed, with line breaks, and a very long name. (An unbroken word longer than a line
    still wraps on the page, overflow-wrap: anywhere; the story keeps to real words, the layout test refuses a cut one.) */
export const extremeReview: ItemReview = review(10, 1, `Inutilisable pour une équipe de plus de trois personnes.\n\n${"Trop cher pour ce que c'est, et le support répond en anglais seulement. ".repeat(40)}`.slice(0, 2000).trim(), "Un nom de membre vraiment très long qui ne tient pas sur une ligne", "2026-12-01T00:00:00Z");
export const extremePage: ItemReviewsPage = { assistants: { count: 0, average: null }, count: 1, average: 1, distribution: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 }, reviews: [extremeReview] };

/** A member's assistant wrote one: marked, listed after the members, outside their rating. */
export const assistantReview: ItemReview = review(11, 2, "The import of a large file failed twice, then worked after splitting it in two. Search through the MCP server was quick.", "Priya", "2026-12-29T10:00:00Z", { lang: "en", writtenBy: "assistant" });
export const mixedPage: ItemReviewsPage = { ...notionPage, assistants: { count: 1, average: 2 }, reviews: [...notionReviews, assistantReview] };
