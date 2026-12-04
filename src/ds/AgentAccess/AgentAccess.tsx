import { useId, type ReactNode } from "react";
import type { AgentAccess as AgentAccessData } from "@/data/types";
import { typo, type Advice } from "@/lib/agents";
import { buttonAttrs } from "../Button/Button";
import { ClientMark } from "../AgentSheet/AgentSheet";
import { agentVerdict, oneClickAssistants, type Lang } from "./agentVerdict";
import Prompt from "../Prompt/Prompt";
import { SituationCard } from "../Situation/SituationCard";
import styles from "./AgentAccess.module.css";

/** A tool of the same category that plugs in, offered when this one does not. */
export type AgentAlternative = { slug: string; name: string; logo: ReactNode };

/*
 * The card on a tool page (step 2, 17/11/2026; made a card and moved up, step 8b, 18/11: « revoir le design de la box,
 * elle doit être plus haut dans la page »). Right after what the tool is for, as a fact of the decision: « Avec ton
 * assistant », the marks of the assistants it plugs into in one click, the verdict at 21 (your assistant named first),
 * one request to copy, then « Brancher Notion à ton assistant » as the system's secondary button (never a blue one
 * on a tool page). « none »: the same card, short — the sentence and the tools of its kind that plug in. Not checked:
 * the page renders nothing at all.
 */
export default function AgentAccess({ access, lang, toolName, advice, assistant, alternatives = [], renderSheetLink, renderToolLink, onCopyRequest }: {
  /** R5 (04/12/2026): told when the first situation's request is copied; the page measures. */
  onCopyRequest?: () => void;
  access: AgentAccessData;
  lang: Lang;
  /** The tool's name (« Notion »), said in the verdict and the action. */
  toolName: string;
  /** ToolTrim's words for the lead server (example requests), from src/data/agents/advice.json. */
  advice?: Advice;
  /** The reader's assistant (useAgentAssistant): named first in the verdict and the marks. */
  assistant?: string;
  /** For « none »: tools of the same category that plug in. */
  alternatives?: AgentAlternative[];
  /** The router link to a server sheet (/mcp/:slug), given the system's attributes for its look; Storybook gives a plain anchor. */
  renderSheetLink?: (slug: string, attrs: { className: string } & Record<string, string>, content: ReactNode) => ReactNode;
  /** The router link to a tool page (/tool/:slug); Storybook gives a plain anchor. */
  renderToolLink?: (slug: string, className: string, content: ReactNode) => ReactNode;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const titleId = useId();
  const sheetLink = renderSheetLink ?? ((slug: string, attrs: { className: string } & Record<string, string>, content: ReactNode) => <a {...attrs} href={`/${lang}/mcp/${slug}`}>{content}</a>);
  const toolLink = renderToolLink ?? ((slug: string, className: string, content: ReactNode) => <a className={className} href={`/${lang}/tool/${slug}`}>{content}</a>);
  const linked = access.servers.filter((server) => server.mcpSlug);
  const example = advice?.examples?.[0];
  const eyebrow = <p className={styles.eyebrow}>{t("Avec ton assistant", "With your assistant")}</p>;

  if (access.mcp === "none") {
    return (
      <section className={styles.card} data-agent-access="none" aria-labelledby={titleId}>
        {eyebrow}
        <p id={titleId} className={styles.verdict}>{t(`${toolName} ne se branche pas à un assistant IA.`, `${toolName} does not plug into an AI assistant.`)}</p>
        {alternatives.length > 0 && <>
          <p className={styles.text}>{t("Ces outils de la même catégorie se branchent :", "These tools of the same category plug in:")}</p>
          <ul className={styles.alternatives}>
            {alternatives.slice(0, 3).map((tool) => (
              <li key={tool.slug}>{toolLink(tool.slug, styles.alternative, <>{tool.logo}<span className={styles.alternativeName}>{tool.name}</span></>)}</li>
            ))}
          </ul>
        </>}
      </section>
    );
  }

  const marks = oneClickAssistants(access, assistant);
  const actions = linked.length > 0 && (
    <div className={styles.actions}>
      {linked.map((server) => <span key={server.mcpSlug}>{sheetLink(server.mcpSlug!, { ...buttonAttrs("secondary") }, <>
        {linked.length > 1 ? t(`Brancher ${toolName} : ${server.name}`, `Plug in ${toolName}: ${server.name}`) : t(`Brancher ${toolName} à ton assistant`, `Plug ${toolName} into your assistant`)}
      </>)}</span>)}
    </div>
  );
  // R3 (20/11/2026): the sheet's freelancer's verdict and its first situation come to the tool page; without them, the
  // older example request stays.
  const situation = advice?.situation;
  return (
    <section className={styles.card} data-agent-access={access.mcp} data-advice={situation ? "" : undefined} aria-labelledby={titleId}>
      <div className={styles.main}>
        {eyebrow}
        <div className={styles.head}>
          {marks.length > 0 && <span className={styles.marks} aria-hidden="true">{marks.map((client) => <ClientMark key={client} client={client} size={20} />)}</span>}
          <p id={titleId} className={styles.verdict}>{typo(agentVerdict(access, lang, assistant))}</p>
        </div>
        {advice?.verdict && <p className={styles.text}><span className={styles.strong}>{t("L'avis d'un free", "A freelancer's view")}</span>{t(" : ", ": ")}{typo(lang === "en" ? advice.verdict.en : advice.verdict.fr)}</p>}
        {!situation && example && <Prompt text={lang === "en" ? example.en : example.fr} lang={lang} {...(marks[0] ? { mark: <ClientMark client={marks[0]} size={20} /> } : {})} />}
        {!situation && actions}
      </div>
      {situation && <ul className={styles.situation}><SituationCard situation={situation} lang={lang} onCopied={onCopyRequest} /></ul>}
      {/* The button closes the block (Michael, 20/11): the reader reads the advice and the example before the action. */}
      {situation && actions}
    </section>
  );
}
