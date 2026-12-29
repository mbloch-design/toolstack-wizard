import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Button from "@/ds/Button/Button";
import { NoticeText } from "@/ds/Notice/Notice";
import { BadgeCheck, Clock, Home, Layers, Link2, Megaphone, SearchCheck } from "@/lib/icons";
import { Offers } from "./Offers";

// The submission page: three offers compared in one look, without pictures.
const meta: Meta<typeof Offers> = { title: "Molécules/Offres", component: Offers, tags: ["a-valider"] };
export default meta;
type Story = StoryObj<typeof Offers>;

export const TroisOffres: Story = {
  render: (_args, { globals }) => {
    const t = (fr: string, en: string) => (globals.lang === "en" ? en : fr);
    return <Offers label={t("Les offres", "Offers")} plans={[
      { name: t("Revue standard", "Standard review"), price: t("0\u00a0$", "$0"), result: t("Faites découvrir votre outil.", "Get your tool discovered."),
        action: <Button variant="raised" arrow>{t("Soumettre gratuitement", "Submit for free")}</Button>,
        benefits: [{ icon: BadgeCheck, text: t("Installation du badge requise", "Badge installation required") }, { icon: Clock, text: t("Examen de la demande en 4\u00a0à\u00a06\u00a0semaines environ", "Request reviewed in about 4\u00a0to\u00a06\u00a0weeks") }, { icon: Link2, text: t("Lien nofollow si l’outil est retenu", "Nofollow link if the tool is selected") }] },
      { name: t("Publication prioritaire", "Priority publication"), price: t("29\u00a0$", "$29"), recommended: t("Recommandée", "Recommended"), result: t("Votre outil en\u00a0ligne, sans badge.", "Your tool live, no badge."),
        action: <Button variant="primary" arrow>{t("Publier sans badge ·\u00a029\u00a0$", "Publish, no badge ·\u00a0$29")}</Button>,
        benefits: [{ icon: Clock, text: t("Publication garantie sous 5\u00a0jours ouvrés*", "Guaranteed live in 5\u00a0business\u00a0days*") }, { icon: Link2, text: t("Lien dofollow depuis ToolTrim", "Dofollow link from ToolTrim") }, { icon: BadgeCheck, text: t("Aucun badge à installer", "No badge to install") }, { icon: SearchCheck, text: t("Vérification des informations avant publication", "You check the facts before it goes live") }] },
      { name: t("Visibilité renforcée", "Extra visibility"), from: t("À partir de", "From"), price: t("99\u00a0$", "$99"), result: t("Donnez plus de visibilité à votre outil.", "Give your tool more visibility."),
        action: <Button variant="raised" arrow>{t("Parlons de votre visibilité", "Let’s talk visibility")}</Button>, includes: t("Tout ce qu’inclut la publication prioritaire", "Everything in priority publication"),
        benefits: [{ icon: Home, text: t("Mise en avant sur l’accueil", "Featured on the homepage") }, { icon: Layers, text: t("Présence dans les stacks, comparatifs et contenus pertinents selon l’offre", "Placement in relevant stacks, comparisons and content, depending on the offer") }, { icon: Megaphone, text: t("Emplacements sponsorisés clairement identifiés", "Sponsored placements clearly labeled") }] },
    ]}><NoticeText>{t("Dans les trois offres : une rédaction indépendante et une note expliquée.", "In all three offers: independent writing and an explained score.")}</NoticeText></Offers>;
  },
  // On one line, prices, results, actions and lists of the three cards start at the same height.
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll<HTMLElement>("[data-offers] > ul > li")];
    await expect(cards.length).toBe(3);
    if (cards[0].getBoundingClientRect().top !== cards[1].getBoundingClientRect().top) return;
    const rows = cards.map((card) => [...card.children[0].children, card.children[1]].map((row) => Math.round(row.getBoundingClientRect().top)));
    await expect(rows[1]).toEqual(rows[0]);
    await expect(rows[2]).toEqual(rows[0]);
  },
};
