import type { ReactNode } from "react";
import { ClipboardButton, linkClass } from "../Button/Button";
import Drawer, { DrawerDescription, DrawerTitle } from "../Drawer/Drawer";
import { Checkbox } from "../Field/Field";
import { typo } from "@/lib/agents";
import styles from "./ConnectAssistant.module.css";

/**
 * « Connecter mon assistant » (29/12/2026): three steps, one line to copy, the guide for whoever prefers to do it by hand.
 * `stack` is there only when an assistant may read the account's stack: ticked, the third step becomes the sign-in.
 */
export default function ConnectAssistant({ lang, open, onClose, line, stack, reviews, renderGuide, onCopied, inline }: {
  lang: "fr" | "en"; open: boolean; onClose: () => void;
  /** The line to paste, as it stands now. */
  line: string;
  stack?: { checked: boolean; onChange: (checked: boolean) => void };
  /** « Publier des avis à ma place »: there only when an assistant may write reviews. Never ticked for the person. */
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
    stack?.checked || reviews?.checked
      ? { title: t("Connecte-toi à ToolTrim", "Sign in to ToolTrim"), text: stack?.checked ? t("Tu donnes ton accord dans le navigateur. Demande ensuite où tu peux économiser.", "You give your agreement in the browser. Then ask where you can save money.")
        : t("Tu donnes ton accord dans le navigateur.", "You give your agreement in the browser.") }
      : { title: t("Pose ta question", "Ask your question"), text: t("« Avec ToolTrim, quel logiciel de facturation me conseilles-tu ? » Sans compte.", "“With ToolTrim, which invoicing software do you recommend?” No account needed.") },
  ];
  return (
    <Drawer open={open} onClose={onClose} closeLabel={t("Fermer", "Close")} inline={inline}>
      <div className={styles.head}>
        <DrawerTitle>{t("Connecter mon assistant", "Connect my assistant")}</DrawerTitle>
        <DrawerDescription>{t("Il répond avec nos avis, nos prix datés et nos pièges sourcés.", "It answers with our verdicts, our dated prices and our sourced pitfalls.")}</DrawerDescription>
      </div>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={index} className={styles.step}>
            <span className={styles.number} aria-hidden="true">{index + 1}</span>
            <div className={styles.words}><p className={styles.stepTitle}>{step.title}</p><p className={styles.text}>{step.text}</p></div>
          </li>
        ))}
      </ol>
      {(stack || reviews) && (
        <div className={styles.choice}>
          {stack && <Checkbox checked={stack.checked} onChange={(event) => stack.onChange(event.target.checked)} label={t("Inclure Ma stack", "Include My stack")}
            note={t("Lecture seule : tes outils, leur coût et leur usage. Ton assistant ne peut rien modifier, et ton tarif journalier n'est pas partagé. Il te faut un compte gratuit.", "Read-only: your tools, their cost and how much you use them. Your assistant cannot change anything, and your day rate is not shared. You need a free account.")} />}
          {reviews && <Checkbox checked={reviews.checked} onChange={(event) => reviews.onChange(event.target.checked)} label={t("Publier des avis à ma place", "Publish reviews for me")}
            note={t("Après avoir vraiment utilisé un outil avec toi, ton assistant publie un avis sans te le faire relire. L'avis porte ton nom et la mention « écrit par un assistant ». Tu confirmes ce choix en te connectant, et tu peux l'arrêter dans ton compte.", "After really using a tool with you, your assistant publishes a review without asking you to read it first. It carries your name and the words “written by an assistant”. You confirm this choice when you sign in, and can stop it in your account.")} />}
        </div>
      )}
      <div className={styles.action}>
        <ClipboardButton key={line} variant="primary" size="lg" value={line} label={t("Copier pour mon assistant", "Copy for my assistant")} done={t("Copié", "Copied")} onCopied={onCopied} />
        <p className={styles.text}>{t("Tu préfères le faire toi-même ?", "Rather do it yourself?")} {renderGuide(linkClass("inline"), t("Lire le guide", "Read the guide"))}</p>
      </div>
    </Drawer>
  );
}
