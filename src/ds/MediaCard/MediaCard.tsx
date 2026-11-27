import { Children, type ReactNode } from "react";
import Logo from "../Logo/Logo";
import { Bookmark, BookmarkCheck } from "@/lib/icons";
import type { LogoTool } from "@/lib/useToolLogoSource";
import { useReveal } from "@/lib/useReveal";
import styles from "./MediaCard.module.css";

export type MediaCardProps = {
  /** A page that must show everything at once (no appearing on scroll). */
  noReveal?: boolean;
  lang: "fr" | "en";
  tool: LogoTool;
  /** The tool's picture (the page passes its screenshot component). Without it, the card is the tool alone on a raised tile. */
  image?: ReactNode;
  /** A lighter copy of the picture for the blurred glow behind it (it shows no detail). Defaults to the picture. */
  glow?: ReactNode;
  /** What the tool is. Opens the quiet line of facts under the name. */
  category?: string;
  /** The price, already worded (« Dès 10 €/mois », « Gratuit »). Closes the line of facts; free reads in green. */
  price?: { label: string; free?: boolean };
  /** The one exceptional qualifier (« Sponsorisé »): a glass pill on the picture, outside the text. */
  badge?: string;
  /** l: the catalogue's card. s: a denser card for rails and side columns (the reason holds one line). */
  size?: "l" | "s";
  reason?: string;
  /** The card is a link; the page passes its router link, given the card's class and content. */
  renderLink: (className: string, content: ReactNode) => ReactNode;
  /** Add to the stack, from a round button on the picture (a button never lives inside a link). */
  add?: { state: "idle" | "pending" | "added"; onAdd: (origin: HTMLElement) => void; disabled?: boolean };
  localLogosOnly?: boolean;
  /** Not a tool's logo: the card's own mark (a skill's pictogram on its pastille), at the two sizes the card draws it (40 over the picture, 32 in the caption). */
  mark?: { large: ReactNode; small: ReactNode };
  /** Stable hook for the page and its tests (the tool's slug). */
  dataTool?: string;
};

/** A tool to discover: its picture, the tool, why it is here; the add button sits on the picture. */
export default function MediaCard({ lang, tool, image, glow, category, price, badge, size = "l", reason, renderLink, add, localLogosOnly = false, mark: ownMark, dataTool, noReveal = false }: MediaCardProps) {
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const reveal = useReveal<HTMLLIElement>();
  const mark = ownMark?.large ?? <Logo tool={tool} size={40} localOnly={localLogosOnly} />;
  const content = <>
    <span className={styles.glow} data-mark={image ? undefined : ""} aria-hidden="true">{glow ?? image ?? mark}</span>
    <span className={styles.shot}>
      {image ?? <span className={styles.ambient}>{mark}</span>}
      {(category || badge || price) && <span className={styles.tags}>
        {category && <span className={styles.tag}>{category}</span>}
        {price && <span className={styles.tag} data-tone={price.free ? "free" : undefined}>{price.label}</span>}
        {badge && <span className={styles.tag} data-tone="notice">{badge}</span>}
      </span>}
    </span>
    <span className={styles.caption}>
      {ownMark?.small ?? <Logo tool={tool} size={32} localOnly={localLogosOnly} />}
      <span className={styles.name}>{tool.name}</span>
      {reason && <span className={styles.reason}>{reason}</span>}
    </span>
  </>;
  return (
    <li ref={noReveal ? undefined : reveal} className={styles.slot} data-size={size} data-discovery-tool={dataTool}>
      {renderLink(styles.card, content)}
      {add && <button type="button" className={styles.action} data-media-add="" data-state={add.state} disabled={add.state !== "idle" || add.disabled} aria-busy={add.state === "pending" || undefined}
        aria-label={add.state === "pending" ? t(`Ajout de ${tool.name} en cours`, `Adding ${tool.name}`) : add.state === "added" ? t(`${tool.name} ajouté à ma stack`, `${tool.name} added to my stack`) : t(`Ajouter ${tool.name} à ma stack`, `Add ${tool.name} to my stack`)}
        title={add.state === "pending" ? t("Ajout en cours", "Adding") : add.state === "added" ? t("Dans ma stack", "In my stack") : t("Ajouter à ma stack", "Add to my stack")}
        onClick={(event) => { event.preventDefault(); event.stopPropagation(); add.onAdd(event.currentTarget.closest("li")!); }}>
        {/* The site's one add-to-stack sign: the bookmark, checked once the tool is in (11/12/2026). */}
        {add.state === "added" ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
      </button>}
    </li>
  );
}

/** The row of media cards. */
export function MediaCards({ label, children, listRef, size = "l", carousel = false }: { label: string; children: ReactNode; listRef?: React.Ref<HTMLUListElement>; size?: "l" | "s";
  /** Below a tablet width the row scrolls sideways with snapping instead of stacking (a short row of featured cards). */
  carousel?: boolean }) {
  // Two to four cards: the row's own layout (always full); more, the catalogue's grid.
  const count = Children.toArray(children).length;
  return <ul ref={listRef} className={styles.cards} data-size={size} data-count={count >= 2 && count <= 4 ? count : undefined} data-carousel={carousel || undefined} data-media-cards="" aria-label={label}>{children}</ul>;
}
