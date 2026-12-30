import type { ReactNode } from "react";
import { ClipboardButton, TextButton, linkClass } from "../Button/Button";
import Drawer, { DrawerDescription, DrawerTitle } from "../Drawer/Drawer";
import { Checkbox } from "../Field/Field";
import { typo } from "@/lib/agents";
import styles from "./ConnectAssistant.module.css";

/**
 * « Connecter mon assistant » (29/12/2026): three steps, one line to copy, the guide for whoever prefers to do it by hand.
 * `stack` is there only when an assistant may read the account's stack. It then leads, with the free account; the catalogue
 * alone, without an account, is the quiet way out under the button.
 */
export default function ConnectAssistant({ lang, open, onClose, line, stack, reviews, renderGuide, onCopied, inline }: {
  lang: "fr" | "en"; open: boolean; onClose: () => void;
  /** The line to paste, as it stands now. */
  line: string;
  stack?: { checked: boolean; onChange: (checked: boolean) => void };
  /** « Publier des avis à ma place »: there only with the stack, when an assistant may write reviews. Never ticked for the person. */
  reviews?: { checked: boolean; onChange: (checked: boolean) => void };
  renderGuide: (className: string, content: ReactNode) => ReactNode;
  onCopied?: () => void;
  /** Storybook only: in the page flow. */
  inline?: boolean;
}) {
  const t = (fr: string, en: string) => (lang === "en" ? en : typo(fr));
  const steps = [
    { title: t("Copie la ligne", "Copy the line"), text: t("Elle mène au guide que ton assistant va lire.", "It leads to the guide your assistant will read.") },
    { title: t("Colle-la dans ton assistant", "Paste it into your assistant"), text: t("Claude Code et Codex ajoutent ToolTrim avec ton accord. Claude et ChatGPT te guident pas à pas.", "Claude Code and Codex add ToolTrim once you agree. Claude and ChatGPT guide you step by step.") },
    stack?.checked
      ? { title: t("Connecte-toi à ToolTrim", "Sign in to ToolTrim"), text: t("Avec ton compte gratuit, dans le navigateur. Ton assistant lit tes outils et leurs coûts. Il ne peut rien y modifier.", "With your free account, in the browser. Your assistant reads your tools and their costs. It cannot change them.") }
      : { title: t("Pose ta question", "Ask your question"), text: t("« Avec ToolTrim, quel logiciel de facturation me conseilles-tu ? » Sans compte.", "“With ToolTrim, which invoicing software do you recommend?” No account needed.") },
  ];
  return (
    <Drawer open={open} onClose={onClose} closeLabel={t("Fermer", "Close")} inline={inline}>
      <div className={styles.head}>
        <DrawerTitle>{t("Connecter mon assistant", "Connect my assistant")}</DrawerTitle>
        <DrawerDescription>{stack?.checked
          ? t("Il connaît ta stack et te dit où tu peux économiser, avec nos prix datés.", "It knows your stack and tells you where you can save, with our dated prices.")
          : t("Il répond avec nos avis, nos prix datés et nos pièges sourcés.", "It answers with our verdicts, our dated prices and our sourced pitfalls.")}</DrawerDescription>
      </div>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={index} className={styles.step}>
            <span className={styles.number} aria-hidden="true">{index + 1}</span>
            <div className={styles.words}><p className={styles.stepTitle}>{step.title}</p><p className={styles.text}>{step.text}</p></div>
          </li>
        ))}
      </ol>
      {stack?.checked && reviews && (
        <div className={styles.choice}>
          <Checkbox checked={reviews.checked} onChange={(event) => reviews.onChange(event.target.checked)} label={t("Publier aussi des avis à ma place", "Also publish reviews for me")}
            note={t("Sans te les faire relire, avec ton nom et la mention « écrit par un assistant ». Tu confirmes en te connectant, et tu peux l'arrêter dans ton compte.", "Without asking you to read them first, with your name and the words “written by an assistant”. You confirm when you sign in, and can stop it in your account.")} />
        </div>
      )}
      <div className={styles.action}>
        <ClipboardButton key={line} variant="primary" size="lg" value={line} label={t("Copier pour mon assistant", "Copy for my assistant")} done={t("Copié", "Copied")} onCopied={onCopied} />
        {stack && <p className={styles.text}>{stack.checked ? t("Sans compte ?", "No account?") : t("Tu veux des conseils sur tes propres outils ?", "Want advice on your own tools?")}{" "}
          <TextButton tone="inline" onClick={() => stack.onChange(!stack.checked)}>{stack.checked ? t("Brancher seulement le catalogue", "Connect the catalogue only") : t("Brancher avec Ma stack", "Connect with My stack")}</TextButton></p>}
        <p className={styles.text}>{t("Tu préfères le faire toi-même ?", "Rather do it yourself?")} {renderGuide(linkClass("inline"), t("Lire le guide", "Read the guide"))}</p>
      </div>
    </Drawer>
  );
}
