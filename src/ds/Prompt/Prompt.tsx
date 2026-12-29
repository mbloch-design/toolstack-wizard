import { Fragment, type ReactNode } from "react";
import { CopyHost } from "../Button/Button";
import { typo } from "@/lib/agents";
import styles from "./Prompt.module.css";

type Lang = "fr" | "en";

/** A web address may break after each of its slashes, so that a phone shows it whole; the copied text is unchanged. */
const withBreaks = (text: string) => text.split(/(?<=[^/\s]\/)(?=[^/\s])/).map((part, index) => <Fragment key={index}>{index > 0 && <wbr />}{part}</Fragment>);

/*
 * A request to the assistant that ToolTrim proposes (17/11/2026: « je veux bien un bouton pour le copier-coller »;
 * 18/11, step 8c: « plus de structure et de contraste »). It reads as the message you will send: in a bubble on a wash
 * of ink, the chosen assistant's mark at its left, the words in full ink, no guillemets (the bubble says it is a
 * message). The copy icon sits in its top right corner (GitHub, ChatGPT: the convention), under it an optional note (« À vérifier »).
 * the foot: in a row of cards whose content stretches, the buttons line up. « Copié » is said to screen readers.
 */
export default function Prompt({ text, lang, size = "reading", mark, note, copyable = true, quiet = false, onCopied }: {
  /** The request itself. */
  text: string;
  lang: Lang;
  /** reading: 17, a step's request; lead: 21, a card's request, the message to send. */
  size?: "reading" | "lead" | "note";
  /** The chosen assistant's mark (20 px), at the message's left, as in a conversation. */
  mark?: ReactNode;
  /** What to check after sending it, between the message and the button. */
  note?: ReactNode;
  /** false: the bubble only illustrates a request, with no « Copier la demande ». */
  copyable?: boolean;
  /** The copy action as a quiet text button, and the bubble no wider than a message (560). */
  quiet?: boolean;
  /** Told once « Copier la demande » put the request in the clipboard (R5: the page measures which requests serve). */
  onCopied?: () => void;
}) {
  const fr = lang !== "en";
  const bubble = (
    <div className={styles.message} data-copyable={copyable || undefined}>
      {mark && <span className={styles.mark} aria-hidden="true">{mark}</span>}
      {/* French typography on what is shown (no line starts with a closing guillemet or a colon); the copy keeps the raw words for the assistant. */}
      <p className={styles.words} data-size={size}>{withBreaks(lang === "en" ? text : typo(text))}</p>
    </div>
  );
  return (
    <div className={styles.prompt} data-prompt="" data-quiet={quiet || undefined}>
      {copyable
        ? <CopyHost value={text} label={fr ? "Copier la demande" : "Copy the request"} done={fr ? "Copié" : "Copied"} tip={fr ? "Copier" : "Copy"} onCopied={onCopied}>{bubble}</CopyHost>
        : bubble}
      {note}
    </div>
  );
}
