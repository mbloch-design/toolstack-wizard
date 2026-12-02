import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, BadgeCheck, ChevronRight, Download, Lightbulb, Scale, Star, Check, CheckCircle2, ChevronDown, Code2, Copy, CreditCard, ExternalLink, Eye, FileText, Flag, Gauge, ListChecks, LogOut, Mail, Pencil, Plug, Settings2, ShieldCheck, Trash2, UserRound, X, ArrowUpRight, Handshake, ListChecks as Checklist, Receipt, Megaphone, MessageSquare, Link2, Wallet, Tag, Database, PenLine, MessageCircle, Clock, Shield, PenTool, RefreshCw, Palette, SlidersHorizontal, WandSparkles, Boxes, Euro, Lock, ShieldAlert, Ban, MessagesSquare, BarChart3, ShoppingCart, Workflow, ClipboardCheck, Globe, Search, Share2, Clock3 } from "@/lib/icons";
import type { AgentCapabilityKind } from "@/data/types";
import { AlertTriangle, HelpCircle } from "@/lib/icons";
import { getToolLogoSources } from "@/lib/toolLogos";
import {
  CONSEQUENCE, SAFETY_WORDS, formatBytes, formatCount, safetyLevel, clientName, forEveryone, isCopyRow, say, skillTitle, typo,
  type InstallRow, type Lang, type McpAdvice, type McpSheet, type Pair, type SafetyLevel, type SkillSheet,
} from "@/lib/agents";
import { CLIENTS, CLIENT_MARKS, clientLabel, clientsOf, cursorInstallLink, plugCard, vsCodeInstallLink, type ClientId, type CopyAction } from "@/lib/agentClients";
import { hookSentence, sheetMarkdown, sourceLinks } from "@/lib/agentSheet";
import Button, { ClipboardButton, CopyHost, FileButton, IconButton, LinkArrow, OutboundLink, TextButton, buttonAttrs, linkClass } from "../Button/Button";
import Prompt from "../Prompt/Prompt";
import Table from "../Table/Table";
import Tabs from "../Tabs/Tabs";
import Fold from "../Fold/Fold";
import SituationArt from "../Situation/SituationArt";
import { useAgentAssistant } from "@/hooks/useAgentAssistant";
import CopyText from "../CopyText/CopyText";
import ToneCard, { ToneCards } from "../ToneCard/ToneCard";
import { Collapse } from "../Motion/Motion";
import Drawer, { DrawerTitle } from "../Drawer/Drawer";
import Chapter, { Chapters } from "../Chapter/Chapter";
import { shortDate } from "../AgentAccess/agentVerdict";
import { SituationCard } from "../Situation/SituationCard";
import styles from "./AgentSheet.module.css";

/*
 * A server or skill sheet of the agents section (step 1 of the product analysis, 17/11/2026). A calm head: logo and
 * title, a hook composed from the data, « Copier pour ton assistant », a trust line. Then what it changes for you,
 * « Brancher Notion » for the place you use AI, your first requests, what to check if it fails, what it can do and
 * how to stay in control (in sentences), our view; the documented actions folded; the sources. A fact has one place.
 * Facts come from the vendor's documentation; requests and views are ToolTrim's, from documented tools only.
 */

const raise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** The capability's verb as a tag, the same words as the action list (reading said too, here). */
/** The consequence of an action, in the section's one vocabulary (17/11). */
const ABILITY_TAG = CONSEQUENCE;


export function McpSheetView({ sheet, lang, title, logo, toolName = sheet.publisher, pageUrl, reportHref, related, linkedTool, publisherLink, more }: {
  /** The linked tool's card, under « L'essentiel ». */
  linkedTool?: ReactNode;
  /** The publisher's name as a link to its tool page (the byline). */
  publisherLink?: (className: string, content: ReactNode) => ReactNode;
  /** « D'autres serveurs MCP » and « D'autres skills », at the foot. */
  more?: ReactNode;
  sheet: McpSheet; lang: Lang;
  /** The tool's logo beside the title (the system's Logo, 40 px). */
  logo?: ReactNode;
  /** The page's title (« Brancher Notion à ton assistant »): the sheet draws its own head. */
  title: string;
  /** The tool's catalogue name (« Notion »), said in the hook, the steps and the titles. */
  toolName?: string;
  /** The sheet's public address, given in the Markdown copy. */
  pageUrl: string;
  /** « Signaler une erreur »: the contact page with the sheet in context. */
  reportHref: string;
  /** « Pour aller plus loin » under our view, composed by the page from the catalogue's media cards (step 8b). */
  related?: ReactNode;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const plugId = `${sheet.slug}-brancher`;
  const asks = askCards(sheet);
  const advice = sheet.advice;
  // The reader's assistant, its mark beside each request (a conversation).
  const [assistant] = useAgentAssistant();
  const assistantMark: ClientId = assistant === "other" ? "any" : assistant;
  const has = (kind: AgentCapabilityKind) => !!sheet.capabilities?.some((line) => line.kind === kind);
  const clients = clientsOf(sheet);
  const everyday = clients.filter((client) => (["claude", "chatgpt", "gemini", "copilot"] as ClientId[]).includes(client));
  const hasCode = clients.some((client) => !everyday.includes(client));
  const accessChecked = (sheet.tools ?? []).length > 0 && ((sheet.access === "read_write") === (sheet.tools ?? []).some((tool) => ["write", "delete", "send", "pay"].includes(tool.kind)));
  const accessWord = accessChecked ? (sheet.access === "read" ? t("Lecture seule", "Read only") : sheet.access === "read_write" ? t("Peut modifier", "Can change things") : undefined) : undefined;
  const planWord = ({ all: t("Tous", "All"), paid: t("Payant", "Paid"), specific: t("Certains", "Some") } as Record<string, string>)[sheet.plan];
  // The colour follows the risk, not the yes or the no: reading is neutral; to change or delete is amber; « No » on a risky power is the good news.
  const power = (on: boolean, risky: boolean) => risky
    ? (on ? <span className={styles.factWarn}><AlertTriangle size={14} strokeWidth={1.5} aria-hidden="true" />{t("Oui", "Yes")}</span> : <span className={styles.factYes}><Check size={14} strokeWidth={1.5} aria-hidden="true" />{t("Non", "No")}</span>)
    : <span>{on ? t("Oui", "Yes") : t("Non", "No")}</span>;
  const rows: { id: string; label: string; value: ReactNode }[] = [
    { id: "read", label: t("Lecture", "Read"), value: power(has("read"), false) },
    { id: "write", label: t("Modification", "Edit"), value: power(has("write"), true) },
    { id: "delete", label: t("Suppression", "Delete"), value: power(has("delete"), true) },
    ...(sheet.transport ? [{ id: "where", label: t("Hébergement", "Hosting"), value: sheet.transport === "remote" ? t("En ligne", "Online") : t("Sur ordinateur", "On your computer") }] : []),
    ...(sheet.auth ? [{ id: "auth", label: t("Connexion", "Sign-in"), value: sheet.auth.filter((a) => a !== "none").length === 0 ? t("Aucune", "None") : sheet.auth[0] === "oauth" ? "OAuth" : t("Clé API", "API key") }] : []),
  ];
  const verbs = (["read", "write", "delete"] as const).filter(has).map((kind) => ({ read: t("lire", "read"), write: t("modifier", "change"), delete: t("supprimer", "delete") })[kind]);
  const joined = verbs.length > 1 ? `${verbs.slice(0, -1).join(", ")} ${t("et", "and")} ${verbs[verbs.length - 1]}` : verbs[0];
  const powers = !verbs.length ? t("Il n'agit pas sur tes données.", "It does not act on your data.")
    : has("write") || has("delete") ? t(`Il peut ${joined} tes données. Commence en lecture seule si possible.`, `It can ${joined} your data. Start read-only if you can.`)
    : t("Il peut lire tes données, sans rien y modifier.", "It can read your data without changing anything.");
  const planLine = sheet.plan === "all" ? t(`Inclus dans tous les forfaits ${toolName}`, `Included in every ${toolName} plan`) : sheet.plan === "paid" ? t(`Demande un forfait payant de ${toolName}`, `Needs a paid ${toolName} plan`) : sheet.plan === "specific" ? t(`Inclus dans certains forfaits ${toolName}`, `Included in some ${toolName} plans`) : t(`Non précisé par ${toolName}`, `Not stated by ${toolName}`);
  return (
    <div className={styles.sheet} data-agent-sheet="mcp" data-layout="directory">
      <div className={styles.cols}>
        <div className={styles.colHead}>
          <Chapters compact>
            {/* 1. The head: what it is in one line, then the meta line. */}
            <Chapter chapter="head" as="header">
              <div className={styles.skillHero}>
                {logo && <span className={styles.heroLogo} aria-hidden="true">{logo}</span>}
                <div className={styles.heroTitles}>
                  <div className={styles.heroNameRow}>
                    <h1 className={styles.title}>{toolName}</h1>
                    <ul className={styles.tagList} aria-label={t("Type", "Kind")}><li className={styles.tagItem}>{t("Serveur MCP", "MCP server")}</li>{sheet.transport === "local" && <li className={styles.tagItem}>{t("Installation technique", "Technical setup")}</li>}</ul>
                  </div>
                  <p className={styles.lead}>{sheet.card ? raise(say(lang, sheet.card)) : advice ? raise(say(lang, advice.verdict)) : hookSentence(sheet, toolName, lang)}</p>
                </div>
                {sheet.note && <p className={styles.reading}>{say(lang, sheet.note)}</p>}
                <p className={styles.heroMeta}>
                  <span>{t("Par ", "By ")}{publisherLink ? publisherLink(styles.bylineLink, sheet.publisher) : <span className={styles.bylineLink}>{sheet.publisher}</span>}</span>
                  <span className={styles.metaDot} aria-hidden="true">·</span>
                  <span>{t("Serveur MCP officiel", "Official MCP server")}</span>
                  {accessWord && <><span className={styles.metaDot} aria-hidden="true">·</span><span className={styles.accessPill}><span className={styles.accessDot} data-level={sheet.access === "read" ? "read" : "write"} aria-hidden="true" />{accessWord}</span></>}
                  <span className={styles.metaDot} aria-hidden="true">·</span>
                  <span>{t(`vérifié le ${shortDate(sheet.verified_on, lang)}`, `checked on ${shortDate(sheet.verified_on, lang)}`)}</span>
                </p>
              </div>
            </Chapter>

            {/* 2. Is it for you? The freelancer's view in a bubble, then who it is for and not for. */}
            {advice && (
              <Chapter chapter="fit" width="wide" title={t("Est-ce pour toi ?", "Is it for you?")}>
                <div className={styles.verdictBlock} data-ludic="">
                  <div className={styles.verdictRow}>
                    <span className={styles.verdictArt}><SituationArt scene="peer-advice" height="var(--verdict-art-h)" /></span>
                    <p className={`${styles.reading} ${styles.verdictQuote}`} data-verdict=""><span className={styles.verdictText}>{raise(say(lang, advice.verdict))}</span></p>
                  </div>
                </div>
                {sheet.permissions && <TipsBlock tips={advice.tips} lang={lang} />}
                {sheet.for && sheet.not_for && (
                  <div className={styles.forGrid}>
                    <section className={styles.forCard} data-kind="yes"><h3 className={styles.forTitle}><Check size={16} strokeWidth={1.5} aria-hidden="true" />{t("Pour toi si", "For you if")}</h3><p className={styles.reading}>{raise(say(lang, sheet.for))}</p></section>
                    <section className={styles.forCard} data-kind="no"><h3 className={styles.forTitle}><X size={16} strokeWidth={1.5} aria-hidden="true" />{t("Pas pour toi si", "Not for you if")}</h3><p className={styles.reading}>{raise(say(lang, sheet.not_for))}</p></section>
                  </div>
                )}
              </Chapter>
            )}

            {/* 3. What it changes for you: the situations and what to write. */}
            {advice && (
              <Chapter chapter="ask" width="wide" title={t("Ce que ça change pour toi", "What changes for you")} lead={advice ? t(`${["Zéro", "Un", "Deux", "Trois", "Quatre", "Cinq"][Math.min(advice.situations.length, 5)]} moments de ta semaine où il te fait gagner du temps.`, `${["Zero", "One", "Two", "Three", "Four", "Five"][Math.min(advice.situations.length, 5)]} moments of your week where it saves you time.`) : undefined}>
                <ol className={styles.cards} data-count={advice.situations.length}>
                  {advice.situations.map((situation) => (
                    <SituationCard key={situation.ask.fr} situation={situation} lang={lang} />
                  ))}
                </ol>
              </Chapter>
            )}
            {!advice && asks.length > 0 && (
              <Chapter chapter="ask" width="wide" title={t("Ce que tu pourras lui demander", "What you could ask it")}
                lead={t("Commence par des demandes qui ne font que lire ; passe à l'écriture une fois en confiance.", "Start with requests that only read; move on to writing once you trust it.")}>
                <ol className={styles.cards}>
                  {asks.map((ask, index) => (
                    <li key={ask.words.fr} className={styles.askCard} data-kind={ask.kind}>
                      <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
                      <p className={styles.askStage}>{ask.kind === "write" ? t("Ensuite", "Then") : t("Pour commencer", "To start")}</p>
                      {ask.kind && <p className={styles.askKind} data-kind={ask.kind}>{KIND_ICON[ask.kind]}{say(lang, ABILITY_TAG[ask.kind])}</p>}
                      <Prompt size="lead" text={lang === "en" ? ask.words.en : ask.words.fr} lang={lang} mark={<ClientMark client={assistantMark} size={20} />}
                        note={ask.check && <p className={styles.check}><CheckCircle2 aria-hidden="true" /><span><span className={styles.strong}>{t("À vérifier", "Check")}</span>{t(" : ", ": ")}{lower(say(lang, ask.check))}</span></p>} />
                    </li>
                  ))}
                </ol>
              </Chapter>
            )}

            {/* 2. Plug it in, right after the head: one level of tabs, then the copy for the assistant. */}
            <Chapter id={plugId} chapter="plug" width="wide" title={t(`Brancher ${toolName}`, `Plug in ${toolName}`)} action={<CopyMenu sheet={sheet} lang={lang} toolName={toolName} pageUrl={pageUrl} />}>
              <PlugChapter sheet={sheet} lang={lang} toolName={toolName} />
              {(sheet.troubleshoot || (sheet.permissions && advice?.pitfalls.length)) && <div className={styles.plugFoot}><Fold group icon={<HelpCircle size={16} strokeWidth={1.5} />} label={t("Si ça ne marche pas", "If it does not work")}>
                <ul className={styles.sentences}>
                  {(sheet.permissions ? advice?.pitfalls ?? [] : []).map((item) => <li key={item.fr} className={styles.reading}><span className={styles.strong}>{say(lang, item.title)}</span> {say(lang, item)}{item.workaround && <> {t("La parade : ", "The workaround: ")}{lower(say(lang, item.workaround))}</>}</li>)}
                  {(sheet.troubleshoot ?? []).map((line) => <li key={line.fr} className={styles.reading}>{say(lang, line)}</li>)}
                </ul>
              </Fold></div>}
            </Chapter>

            {/* 5. Using it well, once plugged in: what works, what to watch. */}
            {advice && !sheet.permissions && (
              <Chapter chapter="tips" width="wide" title={t("Bien t'en servir", "Using it well")}>
                <AdviceText advice={advice} lang={lang} />
              </Chapter>
            )}

            {/* 5. Stay in control: the safeguards, then what the assistant can do, in plain words. */}
            <Chapter id="control" chapter="control" width="wide" title={t("Garder la main", "Stay in control")}>
              <p className={styles.text}>{t("L'assistant n'a jamais plus de droits que ton compte.", "The assistant never has more rights than your account.")}</p>
              {sheet.permissions ? <PermissionsTable sheet={sheet} lang={lang} /> : <ControlColumns sheet={sheet} lang={lang} />}
            </Chapter>

            {/* 6. Source: the references. */}
            <Chapter chapter="annex" tone="notes" width="wide">
              <Sources title={t("Source", "Source")} lang={lang} reportHref={reportHref} extra={related} groups={[
                { title: t("Documentation officielle", "Official documentation"), links: pageTitles(sheet.sources, lang, toolName) },
                // The sources of the advice (tips and traps) now live here, not on cards of their own.
                ...(sheet.permissions && advice ? [{ title: t("D'où viennent nos conseils", "Where our advice comes from"), links: adviceSources(advice, lang) }] : []),
              ]} />
            </Chapter>
          </Chapters>
        </div>

        <aside className={styles.colAside} aria-label={t("L'essentiel", "The essentials")}>
          <EssentialsPanel lang={lang} tool={linkedTool}
            blocks={[
              { key: "safe", question: t("Est-ce sûr ?", "Is it safe?"), answer: accessWord ? <span className={styles.accessPill}><span className={styles.accessDot} data-level={sheet.access === "read" ? "read" : "write"} aria-hidden="true" />{accessWord}</span> : <span>{t("Accès non précisé", "Access not stated")}</span>,
                support: <><p>{powers}</p><p><a className={linkClass()} href="#control">{t("Voir ce qu'il peut faire", "See what it can do")} <ArrowDown size={14} strokeWidth={1.5} aria-hidden="true" /></a></p></> },
              { key: "cost", question: t("Combien ça coûte ?", "What does it cost?"), answer: <span>{planLine}</span> },
              { key: "reliable", question: t("Est-ce fiable ?", "Is it reliable?"), answer: <span className={styles.officialLine}><BadgeCheck size={16} strokeWidth={1.5} role="img" aria-label={t("Éditeur officiel", "Official publisher")} />{t(`Officiel, publié par ${sheet.publisher}`, `Official, published by ${sheet.publisher}`)}</span> },
            ]}
            works={clients.length > 0 ? <ul className={styles.essMarks}>{everyday.map((client) => <li key={client} className={styles.essMark} title={clientLabel(client, lang)}><ClientMark client={client} size={20} /><span>{clientLabel(client, lang)}</span></li>)}{hasCode && <li className={styles.essMark}><Code2 size={20} strokeWidth={1.5} aria-hidden="true" /><span>{t("Outil de code", "Coding tool")}</span></li>}</ul> : undefined}
            details={(
              <div className={styles.techDetails}>
                <dl className={styles.factList}>
                  {rows.map((row) => (
                    <div key={row.id} className={styles.factLine}>
                      <dt className={styles.factLabel}>{row.label}</dt>
                      <dd className={styles.factValue}>{row.value}</dd>
                    </div>
                  ))}
                </dl>
                {(sheet.tech_notes ?? []).length > 0 && <ul className={styles.sentences}>{(sheet.tech_notes ?? []).map((note) => <li key={note.fr} className={styles.meta}>{say(lang, note)}</li>)}</ul>}
                {(sheet.tools ?? []).length > 0 && <p className={styles.factNote}><a className={linkClass()} href="#control">{t(`${(sheet.tools ?? []).length} actions disponibles`, `${(sheet.tools ?? []).length} actions available`)} <ArrowDown size={14} strokeWidth={1.5} aria-hidden="true" /></a></p>}
              </div>
            )} />
        </aside>
      </div>
      {more && <div className={styles.relatedBlock}>{more}</div>}
    </div>
  );
}

/** The three request cards: reading first, the one that writes last; the examples when no first requests are written. */
function askCards(sheet: McpSheet): { words: Pair; kind?: "read" | "write"; check?: Pair }[] {
  const first = sheet.first_requests;
  if (!first) return (sheet.examples ?? []).slice(0, 3).map((words) => ({ words }));
  const write = first.write ? [{ words: first.write.ask, kind: "write" as const, check: first.write.check }] : [];
  return [...first.read.slice(0, 3 - write.length).map((words) => ({ words, kind: "read" as const })), ...write];
}

/** The sources on one line of short links, « Signaler une erreur » last on the same line; the date is said once, in the head. */
/**
 * The sources (19/11, « meilleur design, mieux mis en avant »): a section of its own, not a line of notes — a marker
 * per origin (the vendor's pages, then where our advice comes from), one source a row under a hairline: its name, its
 * site in small, an arrow out. « Signaler une erreur » below, apart.
 */
/** The vendor's pages under their short French or English names, each name once (19/11, « Présentation 4 fois »). */
export function pageTitles(sources: { label: string; url: string }[], lang: Lang, toolName?: string) {
  const seen = new Set<string>();
  return sourceLinks(sources, lang, toolName).filter((link) => !seen.has(link.label) && seen.add(link.label));
}

const siteOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

export function Sources({ lang, groups, reportHref, title, level = 2, extra }: { /** One more row at the end of the first list (a ToolTrim guide). */ extra?: ReactNode; title?: string; /** 3 when the list is a part of a section (« Références » under « Source »). */ level?: 2 | 3; lang: Lang; groups: { title: string; links: { label: string; url: string; title?: string }[] }[]; reportHref: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  return (
    <div className={styles.sources} data-chapter-part="sources">
      {level === 3 ? <h3 className={styles.sourcesSub}>{title ?? t("Sources", "Sources")}</h3> : <h2 className={styles.sourcesTitle}>{title ?? t("Sources", "Sources")}</h2>}
      <div className={styles.sourceGroups}>
        {groups.map((group) => (
          <section key={group.title} className={styles.sourceGroup} aria-label={group.title}>
            {groups.length > 1 ? <h3 className={styles.columnHead}>{group.title}</h3> : null}
            <ul className={styles.sourceList}>
              {group.links.map((link) => (
                <li key={link.url}>
                  <a className={styles.sourceItem} href={link.url} target="_blank" rel="noopener noreferrer" title={link.title}>
                    <span className={styles.sourceName}>{link.label}</span>
                    <span className={styles.sourceHost}>{siteOf(link.url)}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
              {extra && group === groups[0] && <li className={styles.sourceExtra}>{extra}</li>}
            </ul>
          </section>
        ))}
      </div>
      <a className={styles.report} href={reportHref}><Flag aria-hidden="true" />{t("Signaler une erreur", "Report an error")}</a>
    </div>
  );
}

const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** « Copier pour ton assistant »: only what this sheet can serve, each entry checked on the client's documentation. */
function CopyMenu({ sheet, lang, toolName, pageUrl }: { sheet: McpSheet; lang: Lang; toolName: string; pageUrl: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const [sheetMode, setSheetMode] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 767px)");
    const apply = () => setSheetMode(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  const menu = useId();
  useEffect(() => {
    if (!open || sheetMode) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [open, sheetMode]);
  const copy = (value: string, done: string) => {
    void navigator.clipboard?.writeText(value).then(() => { setSaid(done); window.setTimeout(() => setSaid(""), 2000); });
    setOpen(false);
  };
  const copyRows = sheet.install.filter(isCopyRow);
  const claudeCode = copyRows.find((row) => row.client === "claude-code" && row.type === "command");
  const vsCode = copyRows.find((row) => row.client === "vs-code" && row.type === "url" && row.value.startsWith("vscode:"))?.value ?? vsCodeInstallLink(sheet);
  const cursor = copyRows.find((row) => row.client === "cursor" && row.type === "url")?.value ?? cursorInstallLink(sheet);
  const claude = sheet.claude_directory?.url ?? copyRows.find((row) => row.client === "claude" && row.type === "url" && row.value.includes("claude.ai/directory"))?.value;
  const entries: { label: string; help: string; icon: ReactNode; run?: () => void; href?: string }[] = [
    { label: t("Copier la fiche en Markdown", "Copy the sheet as Markdown"), help: t("À coller dans ton assistant", "To paste in your assistant"), icon: <FileText />,
      run: () => copy(sheetMarkdown(sheet, { toolName, url: pageUrl, lang }), t("Fiche copiée", "Sheet copied")) },
    ...(claude ? [{ label: t("Ouvrir dans Claude", "Open in Claude"), help: t(`Ouvre la fiche ${toolName} dans Claude`, `Opens the ${toolName} page in Claude`), icon: <ClientMark client="claude" size={20} />, href: claude }] : []),
    ...(claudeCode ? [{ label: t("Commande Claude Code", "Claude Code command"), help: t("Ajoute le serveur depuis le terminal", "Adds the server from the terminal"), icon: <Code2 />,
      run: () => copy(claudeCode.value, t("Commande copiée", "Command copied")) }] : []),
    ...(vsCode ? [{ label: t("Brancher à VS Code", "Plug into VS Code"), help: t("Ouvre VS Code et propose l'installation", "Opens VS Code and offers to install"), icon: <ClientMark client="vs-code" size={20} />, href: vsCode }] : []),
    ...(cursor ? [{ label: t("Brancher à Cursor", "Plug into Cursor"), help: t("Ouvre Cursor et propose l'installation", "Opens Cursor and offers to install"), icon: <ClientMark client="cursor" size={20} />, href: cursor }] : []),
  ];
  const items = entries.map((entry) => (
    <li key={entry.label}>
      {entry.href
        ? <a className={styles.menuItem} href={entry.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}><MenuEntry {...entry} /><ExternalLink aria-hidden="true" /></a>
        : <button type="button" className={styles.menuItem} onClick={entry.run}><MenuEntry {...entry} /></button>}
    </li>
  ));
  return (
    <div className={styles.menuRoot} ref={root}>
      <Button variant="secondary" icon={<Copy />} aria-haspopup="menu" aria-expanded={open} aria-controls={menu} onClick={() => setOpen((v) => !v)}>
        {t("Copier les instructions", "Copy the instructions")}<span className={styles.chevron} data-open={open || undefined} aria-hidden="true"><ChevronDown /></span>
      </Button>
      {open && !sheetMode && <ul id={menu} className={styles.menu} data-menu="">{items}</ul>}
      {/* On a phone the menu opens as the system's sheet from the bottom, full width, 44 targets. */}
      {sheetMode && (
        <Drawer open={open} onClose={() => setOpen(false)} closeLabel={t("Fermer", "Close")}>
          <DrawerTitle>{t("Copier pour ton assistant", "Copy for your assistant")}</DrawerTitle>
          <ul id={menu} className={styles.sheetMenu}>{items}</ul>
        </Drawer>
      )}
      <span className={styles.srOnly} aria-live="polite">{said}</span>
      {said && <span className={styles.done} aria-hidden="true"><Check />{said}</span>}
    </div>
  );
}

function MenuEntry({ label, help, icon }: { label: string; help: string; icon: ReactNode }) {
  return <>
    <span className={styles.menuIcon} aria-hidden="true">{icon}</span>
    <span className={styles.menuWords}><span className={styles.menuLabel}>{label}</span><span className={styles.menuHelp}>{help}</span></span>
  </>;
}

/**
 * A place's small logo. Its space is reserved and it loads at once (it sits above the fold); it stays invisible
 * until loaded and steps through the logo sources on error, so a reader never sees an empty circle. No logo: a pictogram.
 */
/** An assistant's or a client's mark, its logo once loaded (a pictogram otherwise); shared with the tool page's card. */
/**
 * @ds-pending 2026-11-26: shown to Michael in its three states before it replaces the grade letter everywhere (cards, hub, list, sheet, filter).
 * The security level in words: a 14 px shield and the word, on a soft colour of its own (green, amber, muted red); its sentence in the tooltip and for screen readers. */
export function SafetyBadge({ lang, level }: { lang: Lang; level: SafetyLevel }) {
  const words = SAFETY_WORDS[level];
  const Icon = level === "safe" ? ShieldCheck : level === "review" ? Shield : ShieldAlert;
  const sentence = say(lang, words.sentence);
  return <span className={styles.safety} data-level={level} title={sentence} role="img" aria-label={sentence}><Icon size={14} strokeWidth={1.5} aria-hidden="true" /><span aria-hidden="true">{say(lang, words.label)}</span></span>;
}

export function ClientMark({ client, size }: { client: ClientId; size: 14 | 16 | 20 }) {
  const mark = CLIENT_MARKS[client];
  const src = useMarkSource(mark);
  return (
    <span className={styles.mark} style={{ width: size, height: size }} aria-hidden="true" data-mark={src ? "logo" : "picto"}>
      {src ? <img src={src} alt="" width={size} height={size} /> : <Plug />}
    </span>
  );
}

/* A mark's source, resolved once per logo and shared (facts line, menu): each source is tried with a time limit,
   since a remote logo host can hang instead of failing, and the <img> is only drawn once its file has loaded. */
const markCache = new Map<string, Promise<string | null>>();
const SOURCE_LIMIT_MS = 2500;
function resolveMark(tool: { name: string; slug: string; websiteUrl: string }) {
  const key = tool.slug;
  if (!markCache.has(key)) {
    markCache.set(key, (async () => {
      for (const source of getToolLogoSources(tool, 32)) {
        const ok = await new Promise<boolean>((resolve) => {
          const image = new Image();
          const timer = window.setTimeout(() => resolve(false), SOURCE_LIMIT_MS);
          image.onload = () => { window.clearTimeout(timer); resolve(image.naturalWidth > 0); };
          image.onerror = () => { window.clearTimeout(timer); resolve(false); };
          image.src = source;
        });
        if (ok) return source;
      }
      return null;
    })());
  }
  return markCache.get(key)!;
}
function useMarkSource(tool: { name: string; slug: string; websiteUrl: string } | undefined) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!tool) return;
    let live = true;
    void resolveMark(tool).then((found) => { if (live) setSrc(found); });
    return () => { live = false; };
  }, [tool]);
  return src;
}

/**
 * « Où utilises-tu l'IA ? »: a segmented control (Claude, ChatGPT, Gemini, then « Autres » for Copilot, the developer
 * tools and any other tool), then the steps as cards on three columns. The choice follows the reader from sheet to sheet.
 */
function PlugChapter({ sheet, lang, toolName }: { sheet: McpSheet; lang: Lang; toolName: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const clients = clientsOf(sheet);
  const main = clients.filter((client) => (["claude", "chatgpt", "gemini"] as ClientId[]).includes(client));
  const [current, setCurrent] = useState<ClientId | undefined>(clients[0]);
  // The first assistant (Claude when the sheet documents it) opens first, on every sheet: no choice is carried from one sheet to the next.
  const choose = (client: ClientId) => setCurrent(client);
  if (!clients.length || !current) {
    return <p className={styles.reading}>{t(`${toolName} ne détaille pas son branchement : suis sa documentation, en lien dans les sources.`, `${toolName} does not detail its setup: follow its documentation, linked in the sources.`)}</p>;
  }
  const steps = plugCard(sheet, current, toolName, lang);
  // Tabs (step 8c): the everyday assistants the vendor documents, then « Outil de code ▾ » for the rest; the remembered
  // choice opens on its own, so the reader sees their steps without deciding anything.
  const tabs = (main.length ? main : clients).map((client) => ({ value: client, label: clientLabel(client, lang), icon: <ClientMark client={client} size={20} /> }));
  const rest = main.length ? clients.filter((client) => !main.includes(client)) : [];
  const anyLabel = t("Adresse du serveur (autre outil)", "Server address (another tool)");
  return <>
    <Tabs variant="line" label={t("Où utilises-tu l'IA ?", "Where do you use AI?")} value={current} onChange={choose} tabs={tabs} panelId={`${sheet.slug}-steps`}
      {...(rest.length ? { more: { label: t("Outil de code", "Coding tool"), short: t("Code", "Code"), icon: <Code2 />, menuLabel: t("Outil de code", "Coding tool"), closeLabel: t("Fermer", "Close"),
        options: rest.map((client) => ({ value: client, label: client === "any" ? anyLabel : clientLabel(client, lang), ...(client === "any" ? { short: t("Adresse", "Address") } : {}), icon: <ClientMark client={client} size={20} /> })) } } : {})} />
    <div id={`${sheet.slug}-steps`} role="tabpanel" className={styles.plugPanel}>
    <ol className={styles.installSteps}>
      {steps.map((step, index) => (
        <li key={step.text} className={styles.installStep}>
          <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
          <div className={styles.stepBody}>
            <p className={styles.reading}>{step.text}</p>
            {step.prompt && <Prompt text={lang === "en" ? step.prompt.en : step.prompt.fr} lang={lang} quiet />}
            {(step.action || step.secondary) && <div className={styles.buttonRow}>
              {step.action?.kind === "open" && <a {...buttonAttrs("secondary")} href={step.action.href} target="_blank" rel="noopener noreferrer">{step.action.label}</a>}
              {step.action?.kind === "copy" && <CopyButton action={step.action} lang={lang} />}
              {step.secondary && <CopyButton action={step.secondary} lang={lang} secondary />}
            </div>}
          </div>
        </li>
      ))}
    </ol>
    {/* What gets copied, to read: full width under the steps; the only copy button is the step's own (17/11). */}
    {steps.flatMap((step) => [step.action, step.secondary]).map((action) => action?.kind === "copy" && <Preview key={action.value} action={action} lang={lang} />)}
    {CLIENTS[current].source && steps.some((step) => step.action?.kind === "copy") && <p className={styles.meta}>{t("Où coller la configuration : voir la documentation de ", "Where to paste the configuration: see the documentation of ")}<a className={linkClass("inline")} href={CLIENTS[current].source} target="_blank" rel="noopener noreferrer">{clientLabel(current, lang)}</a>.</p>}
    </div>
  </>;
}

/** A step's own copy: the main button named after what it copies, or « ou copier la configuration » under a link. */
function CopyButton({ action, lang, secondary = false }: { action: CopyAction; lang: Lang; secondary?: boolean }) {
  const [copied, setCopied] = useState(false);
  const done = lang === "en" ? "Copied" : "Copié";
  const copy = () => { void navigator.clipboard?.writeText(action.value).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }); };
  const label = secondary ? (lang === "en" ? `or ${lower(action.label)}` : `ou ${lower(action.label)}`) : action.label;
  return <>
    {secondary
      ? <TextButton tone="quiet" onClick={copy}>{copied ? done : label}</TextButton>
      : <Button variant="primary" icon={copied ? <Check /> : <Copy />} onClick={copy}>{copied ? done : label}</Button>}
    <span className={styles.srOnly} aria-live="polite">{copied ? done : ""}</span>
  </>;
}

/** What a step copies, shown to read: a command scrolls sideways, a configuration keeps its indentation. */
function Preview({ action, lang }: { action: CopyAction; lang: Lang }) {
  // An address is a technical name: it copies itself with one click (17/11).
  if (action.type === "url") return <p className={styles.meta}><CopyText value={action.value} lang={lang} /></p>;
  return <pre className={styles.pre} data-type={action.type} tabIndex={0} aria-label={action.label}>{action.type === "config" ? indent(action.value) : action.value}</pre>;
}

/** A block to copy, with a button named after what it copies and a « Copié » said to screen readers. */
export function CopyBlock({ value, type, label, lang }: { value: string; type: InstallRow["type"]; label: string; lang: Lang }) {
  const shown = type === "config" ? indent(value) : value;
  const done = lang === "en" ? "Copied" : "Copié";
  return (
    <div className={styles.copyBlock}>
      <CopyHost value={value} label={label} done={done} tip={lang === "en" ? "Copy" : "Copier"}>
        <pre className={styles.pre} data-type={type} data-copyable="" {...(type === "config" ? {} : { tabIndex: 0, "aria-label": label })}>{shown}</pre>
      </CopyHost>
    </div>
  );
}
const indent = (value: string) => { try { return JSON.stringify(JSON.parse(value), null, 2); } catch { return value; } };

/**
 * A skill's sheet on the server sheet's chapter model (step 5, 17/11/2026): the head with « Pour développeurs » when it
 * needs a coding tool, what it teaches your assistant, how to add it (one card per tool, its command to copy), then the
 * page's « Pour aller plus loin » and the sources as notes.
 */
export function SkillSheetView({ skill, lang, logo, reportHref, related, serverLink, serverName, relatedCards, pack, linkedTool, publisherLink, more }: {
  linkedTool?: ReactNode; publisherLink?: (className: string, content: ReactNode) => ReactNode;
  /** « D'autres serveurs MCP » and « D'autres skills » at the foot (directory-style sheets). */
  more?: ReactNode;
  pack?: SkillPack;
  /** « Skills proches » of a directory-style sheet: the section's skill cards, built by the page. */
  relatedCards?: ReactNode;
  skill: SkillSheet; lang: Lang;
  /** R4: the skill's MCP server sheet (/mcp/<server>) and its name, when the skill depends on it. */
  serverLink?: (className: string, content: ReactNode) => ReactNode; serverName?: string;
  /** The tool's logo beside the title (the system's Logo, 40 px). */
  logo?: ReactNode;
  reportHref: string;
  /** The server and the tool, the vendor's other skills (the page composes it). */
  related?: ReactNode;
}) {
  if (skill.advice && skill.layout === "directory") return <SkillDirectorySheet skill={skill} advice={skill.advice} lang={lang} reportHref={reportHref} cards={relatedCards} pack={pack} linkedTool={linkedTool} publisherLink={publisherLink} more={more} />;
  if (skill.advice) return <SkillAdviceSheet skill={skill} advice={skill.advice} lang={lang} logo={logo} reportHref={reportHref} related={related} serverLink={serverLink} serverName={serverName} />;
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const agents = skill.agents.map((a) => (a === "any" ? t("tout assistant", "any assistant") : clientName(a, lang)));
  const everyone = forEveryone(skill);
  return (
    <div className={styles.sheet} data-agent-sheet="skill" data-audience={everyone ? "everyone" : "developers"}>
      <Chapters>
        <Chapter chapter="head" as="header">
          <div className={styles.titleRow}>
            {logo && <span className={styles.titleLogo} aria-hidden="true">{logo}</span>}
            <h1 className={styles.title}>{everyone ? skillTitle(skill, lang) : t(`${skillTitle(skill, lang)}, pour développeurs`, `${skillTitle(skill, lang)}, for developers`)}</h1>
          </div>
          {/* The technical name stays at hand (step 9): the slug the coding tool knows, copied in one click. */}
          {skill.display_name && <p className={styles.meta}>{t("Nom technique : ", "Technical name: ")}<CopyText value={skill.name} lang={lang} /></p>}
          <p className={styles.lead}>{everyone
            ? t(`Un skill officiel de ${skill.publisher}, sans rien installer : il vient avec le branchement.`, `An official skill from ${skill.publisher}, nothing to install: it comes with the connection.`)
            : t(`Pour développeurs : un skill officiel de ${skill.publisher}, à installer dans ton outil de code.`, `For developers: an official skill from ${skill.publisher}, to install in your coding tool.`)}</p>
          <p className={styles.trust}>{t(`Officiel, publié par ${skill.publisher} · vérifié le ${shortDate(skill.verified_on, lang)}`, `Official, published by ${skill.publisher} · checked on ${shortDate(skill.verified_on, lang)}`)}</p>
        </Chapter>

        <Chapter chapter="teach" title={t("Ce qu'il apprend à ton assistant", "What it teaches your assistant")}>
          <p className={styles.reading}>{say(lang, skill.use_case ?? skill.summary)}</p>
          {/* A request to try once it is added, from the vendor's page (step 9). */}
          {skill.example && <Prompt text={say(lang, skill.example)} lang={lang} />}
          {skill.requires && <p className={styles.reading}><span className={styles.strong}>{t("Il te faut : ", "You need: ")}</span>{lower(say(lang, skill.requires))}</p>}
        </Chapter>

        <Chapter chapter="plug" width="wide" title={t("L'ajouter", "Add it")}
          lead={everyone ? t(`Rien à installer : ${agents.join(", ")} le lit une fois ${skill.publisher} branché.`, `Nothing to install: ${agents.join(", ")} reads it once ${skill.publisher} is plugged in.`)
            : t(`Avec ${agents.join(", ")}, d'après l'éditeur.`, `With ${agents.join(", ")}, per the vendor.`)}>
          {skill.install.length > 0 && (
            <ul className={styles.steps}>
              {skill.install.map((row, index) => (
                <li key={index} className={styles.stepCard}>
                  <p className={styles.entryTitle}>{row.client === "any" ? t("Tout outil", "Any tool") : clientName(row.client, lang)}</p>
                  {row.type === "steps" ? <p className={styles.reading}>{say(lang, row.value)}</p> : <CopyBlock value={row.value} type={row.type} lang={lang}
                    label={{ url: t("Copier l'adresse", "Copy the address"), command: t("Copier la commande", "Copy the command"), config: t("Copier la configuration", "Copy the configuration"), steps: "" }[row.type]} />}
                </li>
              ))}
            </ul>
          )}
        </Chapter>

        {related && <Chapter chapter="further" width="wide" title={t("Pour aller plus loin", "Going further")}>{related}</Chapter>}

        <Chapter chapter="annex" tone="notes" width="wide">
          <Sources lang={lang} reportHref={reportHref} groups={[{ title: t(`Chez ${skill.publisher}`, `At ${skill.publisher}`), links: pageTitles(skill.sources, lang) }]} />
        </Chapter>
      </Chapters>
    </div>
  );
}




function SkillDirectorySheet({ skill, advice, lang, reportHref, cards, pack, linkedTool, publisherLink, more }: {
  linkedTool?: ReactNode; publisherLink?: (className: string, content: ReactNode) => ReactNode; more?: ReactNode;
  skill: SkillSheet; advice: NonNullable<SkillSheet["advice"]>; lang: Lang; reportHref: string;
  /** The related skills as the section's own cards (built by the page: the same card as the lists). */
  cards?: ReactNode;
  pack?: SkillPack;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  // The title is the name alone: « Word », not « Word (docx) ». The file type is a tag.
  const title = skillTitle(skill, lang).replace(/\s*\([^)]*\)\s*$/, "");
  const fileTags = (skill.tags ?? []).filter((tag) => say(lang, tag).startsWith("."));
  const sources = [...skill.sources, ...advice.sources.filter((x) => !skill.sources.some((y) => y.url === x.url))];
  const a = skill.analysis;
  const level = safetyLevel(a);
  const hasSource = Boolean(skill.skill_md);
  return (
    <div className={styles.sheet} data-agent-sheet="skill" data-layout="directory">
      <div className={styles.cols}>
        <div className={styles.colHead}>
          <Chapters compact>
            <Chapter chapter="head" as="header">
              <div className={styles.skillHero}>
                <span className={styles.heroTile} data-palette="sky" aria-hidden="true"><FileText size={24} strokeWidth={1.5} /></span>
                <div className={styles.heroTitles}>
                  <div className={styles.heroNameRow}>
                    <h1 className={styles.title}>{title}</h1>
                    {fileTags.length > 0 && <ul className={styles.tagList} aria-label={t("Type de fichier", "File type")}>{fileTags.map((tag) => <li key={tag.fr} className={styles.tagItem}>{say(lang, tag)}</li>)}</ul>}
                  </div>
                  <p className={styles.lead}>{raise(say(lang, advice.tagline))}</p>
                </div>
                <p className={styles.heroMeta}>
                  <span>{t("Par ", "By ")}{publisherLink ? publisherLink(styles.bylineLink, skill.publisher) : <span className={styles.bylineLink}>{skill.publisher}</span>}</span>
                  <span className={styles.metaDot} aria-hidden="true">·</span>
                  <span>{t("Skill officiel", "Official skill")}</span>
                  {level && <><span className={styles.metaDot} aria-hidden="true">·</span><a href="#details" className={styles.safetyLink}><SafetyBadge lang={lang} level={level} /></a></>}
                  <span className={styles.metaDot} aria-hidden="true">·</span>
                  <span>{t(`vérifié le ${shortDate(checkedOn(skill), lang)}`, `checked on ${shortDate(checkedOn(skill), lang)}`)}</span>
                </p>
              </div>
            </Chapter>
            <Chapter chapter="fit" width="wide" title={t("Est-ce pour toi ?", "Is it for you?")}>
              <div className={styles.verdictBlock} data-ludic="">
                <div className={styles.verdictRow}>
                  <span className={styles.verdictArt}><SituationArt scene="peer-advice" height="var(--verdict-art-h)" /></span>
                  <p className={`${styles.reading} ${styles.verdictQuote}`}><span className={styles.verdictText}>{raise(say(lang, advice.verdict))}</span></p>
                </div>
              </div>
              <TipsBlock tips={advice.tips ?? []} lang={lang} />
              <div className={styles.forGrid}>
                <section className={styles.forCard} data-kind="yes"><h3 className={styles.forTitle}><Check size={16} strokeWidth={1.5} aria-hidden="true" />{t("Pour toi si", "For you if")}</h3><p className={styles.reading}>{raise(say(lang, advice.for))}</p></section>
                <section className={styles.forCard} data-kind="no"><h3 className={styles.forTitle}><X size={16} strokeWidth={1.5} aria-hidden="true" />{t("Pas pour toi si", "Not for you if")}</h3><p className={styles.reading}>{raise(say(lang, advice.not_for))}</p></section>
              </div>
            </Chapter>
            <Chapter id="resume" chapter="summary" width="wide" title={t("Ce que ça change pour toi", "What changes for you")} lead={t("Ce qu'il fait pour toi, concrètement.", "What it does for you, concretely.")}>
              {(skill.summary_points ?? advice.contains?.slice(0, 3)) && <ul className={styles.summaryList}>{(skill.summary_points ?? advice.contains!.slice(0, 3)).map((point, index) => <li key={point.fr} className={styles.summaryItem}><span className={styles.summaryIcon} aria-hidden="true">{[<FileText key="a" size={16} strokeWidth={1.5} />, <PenLine key="b" size={16} strokeWidth={1.5} />, <Lightbulb key="c" size={16} strokeWidth={1.5} />][index % 3]}</span><span className={styles.reading}>{raise(say(lang, point))}</span></li>)}</ul>}
              <Prompt text={say(lang, advice.situations[0].ask)} lang={lang} size="reading" quiet />
            </Chapter>
            {skill.install_guide && <Chapter id={`${skill.slug}-install-card`} chapter="install" width="wide" title={t("Installer", "Install")}><SkillInstallSection skill={skill} lang={lang} />
              {(advice.pitfalls ?? []).length > 0 && <div className={styles.plugFoot}><Fold group icon={<HelpCircle size={16} strokeWidth={1.5} />} label={t("Si ça ne marche pas", "If it does not work")}>
                <ul className={styles.sentences}>
                  {advice.pitfalls.map((item) => <li key={item.fr} className={styles.reading}><span className={styles.strong}>{say(lang, item.title)}</span> {say(lang, item)}{item.workaround && <> {t("La parade : ", "The workaround: ")}{lower(say(lang, item.workaround))}</>}</li>)}
                </ul>
              </Fold></div>}
            </Chapter>}
          </Chapters>
        </div>

        <aside className={styles.colAside} aria-label={t("Chiffres et audits", "Figures and audits")}>
          {skill.metrics && <SkillEssentials skill={skill} lang={lang} linkedTool={linkedTool} />}
        </aside>

        <div className={styles.colSource}>
          <Chapters compact>
            {hasSource ? (
              <Chapter id="source" chapter="source" width="wide" title={t("Source", "Source")}>
                <p className={styles.reading}>{t(`Le fichier du skill, tel ${/^[aeiouyhàâéèêîïôû]/i.test(skill.publisher) ? "qu'" : "que "}${skill.publisher} le publie. Il est en anglais.`, `The skill file, as ${skill.publisher} publishes it.`)}</p>
                <SkillFiles skill={skill} lang={lang} />
                {pack && <SkillPackCard pack={pack} lang={lang} />}
                <SkillMdFold skill={skill} lang={lang} />
                <Sources level={3} title={t("Références", "References")} lang={lang} reportHref={reportHref} groups={[{ title: t("Documentation officielle", "Official documentation"), links: pageTitles(sources, lang) }, ...((advice.tips ?? []).length + (advice.pitfalls ?? []).length > 0 ? [{ title: t("D'où viennent nos conseils", "Where our advice comes from"), links: adviceSources({ tips: advice.tips ?? [], pitfalls: advice.pitfalls ?? [] }, lang) }] : [])]} />
              </Chapter>
            ) : (
              <Chapter chapter="annex" tone="notes" width="wide">
                <Sources title={t("Source", "Source")} lang={lang} reportHref={reportHref} groups={[{ title: t("Documentation officielle", "Official documentation"), links: pageTitles(sources, lang) }, ...((advice.tips ?? []).length + (advice.pitfalls ?? []).length > 0 ? [{ title: t("D'où viennent nos conseils", "Where our advice comes from"), links: adviceSources({ tips: advice.tips ?? [], pitfalls: advice.pitfalls ?? [] }, lang) }] : [])]} />
              </Chapter>
            )}
          </Chapters>
        </div>
      </div>
      {(more || cards) && <div className={styles.relatedBlock}>{more}</div>}
    </div>
  );
}

/** A step's words, the interface of Claude drawn as interface: `Settings > Capabilities` and `Create and edit files` (between backticks in the data) on a quiet ground, chevrons between the parts. */
function UiText({ text }: { text: string }) {
  // A full stop right after a chip is dropped: the chip is the end of the sentence (a dot beside a pill reads as a stray mark).
  return <>{text.split("`").map((part, index) => index % 2 === 0 ? (index > 0 && part === "." ? "" : part) : (
    <span key={index} className={styles.uiLabel}>{part.split(" > ").map((word, at) => <span key={at}>{at > 0 && <ChevronRight size={12} strokeWidth={1.5} aria-hidden="true" />}{word}</span>)}</span>
  ))}</>;
}

/** The install section, in the page (R4, 27/11/2026): one level of tabs (where you use Claude), the numbered steps or the command with its copy, a quiet choice of scope under it, then the same thing asked in words. */
function SkillInstallSection({ skill, lang }: { skill: SkillSheet; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  // A skill for everyone starts on Claude (the document skills are already there: a switch); the others on Claude Code.
  const webFirst = forEveryone(skill);
  const [where, setWhere] = useState<"code" | "web">(webFirst ? "web" : "code");
  const [scope, setScope] = useState<"project" | "global" | "once">("project");
  const guide = skill.install_guide!;
  const mode = guide.code[scope];
  const prompt = guide.code.prompt;
  const done = t("Copié", "Copied");
  const web = { value: "web" as const, label: t("Claude (web, appli, Desktop)", "Claude (web, app, Desktop)"), short: "Claude" };
  const code = { value: "code" as const, label: t("Outil de code", "Coding tool"), short: "Code" };
  const SCOPES: { id: "project" | "global" | "once"; label: string }[] = [
    { id: "project", label: t("Installer pour ce projet", "Install for this project") },
    { id: "global", label: t("Installer pour tous tes projets (Global)", "Install for all your projects (Global)") },
    { id: "once", label: t("Essayer sans installer", "Try without installing") },
  ];
  const others = SCOPES.filter((item) => item.id !== scope);
  return (
    <div className={styles.installSection} data-install>
      <Tabs variant="line" label={t("Où utilises-tu l'IA ?", "Where do you use AI?")} value={where} onChange={setWhere} panelId={`${skill.slug}-install`} tabs={webFirst ? [web, code] : [code, web]} />
      <div id={`${skill.slug}-install`} role="tabpanel" className={styles.installPanel}>
        {where === "web" ? (
          <ol className={styles.installSteps}>
            {guide.claude_web.steps.map((step, index) => (
              <li key={step.fr} className={styles.installStep}>
                <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
                <div className={styles.stepBody}>
                  <p className={styles.reading}><UiText text={say(lang, step)} /></p>
                  {step.link && <p className={styles.reading}><OutboundLink href={step.link.url} where="Claude">{say(lang, step.link.label)}</OutboundLink></p>}
                  {step.note && <p className={styles.meta}>{say(lang, step.note)}</p>}
                </div>
              </li>
            ))}
          </ol>
        ) : <>
          <div className={styles.field}>
            <span className={styles.fieldSign} data-mono aria-hidden="true">$</span>
            <code className={styles.fieldCode} tabIndex={0} aria-label={t("Commande", "Command")}>{mode.command}</code>
            <ClipboardButton iconOnly value={mode.command} label={t("Copier la commande", "Copy the command")} done={done} tip={t("Copier", "Copy")} />
          </div>
          <p className={styles.meta}>{say(lang, mode.where)}</p>
          <p className={styles.scopeLinks}>
            {others.map((item, index) => <span key={item.id}>{index > 0 && <span aria-hidden="true"> · </span>}<TextButton onClick={() => setScope(item.id)}>{item.label}</TextButton></span>)}
          </p>
          {prompt && (
            <div className={styles.askClaude}>
              <p className={styles.reading}>{t("Ou demande-le à Claude Code :", "Or ask Claude Code:")}</p>
              <Prompt text={say(lang, prompt.text)} lang={lang} size="reading" quiet />
              <p className={styles.meta}>{say(lang, prompt.where)}</p>
            </div>
          )}
        </>}
      </div>
    </div>
  );
}

/** The skill's files, in « Source »: copy the SKILL.md, download the ZIP, and the licence in a sentence. */
function SkillFiles({ skill, lang }: { skill: SkillSheet; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const md = skill.skill_md;
  if (!md) return null;
  return (
    <div className={styles.skillFiles}>
      <div className={styles.buttonRow}>
        <ClipboardButton variant="raised" value={() => fetch(md.path).then((r) => r.text())} label={t("Copier le SKILL.md", "Copy the SKILL.md")} done={t("Copié", "Copied")} />
        {md.zip && <FileButton variant="raised" href={md.zip.path} label={t("Télécharger le skill", "Download the skill")} meta={`ZIP · ${formatBytes(md.zip.bytes, lang)}`} />}
      </div>
      <p className={styles.meta}>{t(`Licence ${md.license} : copie et partage permis. Le ZIP contient le dossier entier, scripts compris ; pour Claude.ai, importe-le puis active-le dans Customize > Skills.`, `${md.license} licence: copying and sharing allowed. The ZIP holds the whole folder, scripts included; for Claude.ai, import it then turn it on in Customize > Skills.`)}</p>
    </div>
  );
}

/** Below this many installs the figure says nothing about trust: it is kept in the data, not shown. */
const MIN_INSTALLS_SHOWN = 100;
/** One date for « vérifié le » and « relevé le »: the latest of our verification and of the metrics reading. */
const checkedOn = (skill: SkillSheet) => [skill.checked_on, skill.verified_on, skill.metrics?.read_on].filter((day): day is string => !!day).sort().at(-1)!;
/** The services' own names, as a reader says them. */
const AUDIT_NAME: Record<string, string> = { "Gen Agent Trust Hub": "Agent Trust Hub" };

/** « Mis à jour il y a N jours »: the relative date is computed in the browser (the page is built once, the day moves); the build and the first paint say the exact date. */
function useUpdated(iso: string, lang: Lang, verb: "updated" | "checked" = "updated") {
  const exact = shortDate(iso, lang);
  const en = lang === "en";
  const word = verb === "updated" ? (en ? "Updated" : "Mis à jour") : (en ? "Checked" : "Vérifié");
  const [text, setText] = useState<string>(en ? `${word} ${exact}` : `${word} le ${exact}`);
  useEffect(() => {
    const days = Math.max(0, Math.floor((Date.now() - new Date(`${iso}T00:00:00Z`).getTime()) / 86_400_000));
    const ago = days === 0 ? (en ? "today" : "aujourd'hui") : days === 1 ? (en ? "yesterday" : "hier") : days < 60 ? (en ? `${days} days ago` : `il y a ${days} jours`) : days < 730 ? (en ? `${Math.round(days / 30)} months ago` : `il y a ${Math.round(days / 30)} mois`) : (en ? `${Math.round(days / 365)} years ago` : `il y a ${Math.round(days / 365)} ans`);
    setText(`${word} ${ago}`);
  }, [iso, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return { text, exact };
}

/** The catalogue tool a sheet is about (R4, lot 9): its mark, its name, one line, its entry price when known, and the way to its page; the whole card is the link. */
export function LinkedToolCard({ lang, logo, name, line, price, renderLink }: { lang: Lang; logo: ReactNode; name: string; line?: string; price?: string; renderLink: (className: string, content: ReactNode) => ReactNode }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  return (
    <section className={styles.linkedTool} aria-label={t("L'outil", "The tool")}>
      {renderLink(styles.linkedToolLink, <>
        <span className={styles.linkedToolHead}><span className={styles.linkedToolLogo} aria-hidden="true">{logo}</span><span className={styles.linkedToolName}>{name}</span></span>
        {line && <span className={styles.linkedToolLine}>{line}</span>}
        {price && <span className={styles.linkedToolLine}>{price}</span>}
        <span className={styles.linkedToolGo}>{t(`Voir la fiche ${name}`, `See the ${name} page`)}<LinkArrow shown /></span>
      </>)}
    </section>
  );
}

type EssentialBlock = { key: string; question: string; answer: ReactNode; support?: ReactNode };

/**
 * The decision panel of a sheet (R4, lot 8), the same on a skill and on an MCP server: « L'essentiel », a block per
 * question (is it safe, what does it cost, is it reliable, what does it work with), each with the question, the answer in
 * 17 and one line of support; then the technical details folded. Pictograms only for a state.
 */
function EssentialsPanel({ lang, blocks, works, details, tool }: { lang: Lang; blocks: EssentialBlock[]; works?: ReactNode; details: ReactNode; /** The linked tool's card: part of the decision, right after « Est-ce fiable ? ». */ tool?: ReactNode }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  return (
    <section className={styles.asideCard} aria-label={t("L'essentiel", "The essentials")}>
      <h2 className={styles.asideTitle}>{t("L'essentiel", "The essentials")}</h2>
      {blocks.map((block) => (
        <div key={block.key} className={styles.essBlock}>
          <p className={styles.essQuestion}>{block.question}</p>
          <div className={styles.essAnswer}>{block.answer}</div>
          {block.support && <div className={styles.essSupport}>{block.support}</div>}
        </div>
      ))}
      {tool && <div className={styles.essBlock}>{tool}</div>}
      {works && <div className={styles.essBlock}><p className={styles.essQuestion}>{t("Fonctionne avec", "Works with")}</p>{works}</div>}
      <Fold label={t("Détails techniques", "Technical details")} group>{details}</Fold>
    </section>
  );
}

/** What each third-party service is, in a few words, so a name alone is never the whole sentence. */
const AUDIT_WHAT: Record<string, [string, string]> = { "Gen Agent Trust Hub": ["service d'analyse des agents", "agent analysis service"], Socket: ["service d'analyse des dépendances", "dependency analysis service"], Snyk: ["service d'analyse de code", "code analysis service"] };

/**
 * The column of a skill's sheet, « L'essentiel » (R4, lot 7): three questions a freelancer asks (is it safe, is it
 * reliable, is it up to date), each with its answer in a sentence; then « Détails techniques » folded: the repository,
 * the licence, what it runs, the third-party audits explained, the sources. A figure is shown only when it is the skill's.
 */
function SkillEssentials({ skill, lang, linkedTool }: { skill: SkillSheet; lang: Lang; linkedTool?: ReactNode }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const m = skill.metrics!;
  const v = skill.vitality;
  const a = skill.analysis;
  const level = safetyLevel(a);
  const licence = a?.license.id && a.license.id !== "unknown" ? a.license.id : undefined;
  const updated = useUpdated(v?.last_update ?? skill.checked_on ?? skill.verified_on, lang);
  const SAFE_SENTENCE: Record<string, [string, string]> = {
    safe: ["Il ne lance rien sur ton ordinateur.", "It runs nothing on your computer."],
    review: ["Il fabrique le fichier sur ton ordinateur. Relis-le avant de l'envoyer.", "It builds the file on your computer. Read it before you send it."],
    careful: ["Il va sur internet : vérifie avant de l'utiliser.", "It goes on the internet: check before you use it."],
  };
  const users = m.installs >= MIN_INSTALLS_SHOWN ? Math.round(m.installs / 1000) * 1000 : 0;
  const date = shortDate(checkedOn(skill), lang);
  const yesNo = (on: boolean) => <span className={on ? styles.factWarn : undefined}>{on ? t("Oui", "Yes") : t("Non", "No")}</span>;
  const criteria = a ? [
    { id: "scripts", label: t("Lance des scripts", "Runs scripts"), on: a.scripts.length > 0, why: a.scripts.length ? t("Pour fabriquer le fichier, dans l'espace de Claude ou chez toi avec un outil de code.", "To build the file, in Claude's workspace or on your computer with a coding tool.") : t("Rien à lancer.", "Nothing to run.") },
    { id: "packages", label: t("Peut installer des logiciels", "May install software"), on: a.packages.length > 0, why: a.packages.length ? t("Avec un outil de code, il peut te demander d'installer des paquets.", "With a coding tool, it may ask you to install packages.") : t("Il ne demande rien à installer.", "It asks to install nothing.") },
    { id: "network", label: t("Va sur internet", "Goes on the internet"), on: a.network.length > 0, why: a.network.length ? t("Il contient des appels vers internet.", "It contains calls to the internet.") : t("Il n'appelle aucun site.", "It calls no website.") },
  ] : [];
  const note = skill.install_guide?.claude_web.steps.find((step) => step.note)?.note;
  const blocks: EssentialBlock[] = [
    ...(level ? [{ key: "safe", question: t("Est-ce sûr ?", "Is it safe?"), answer: <a href="#details" className={styles.safetyLink}><SafetyBadge lang={lang} level={level} /></a>, support: <p>{t(...SAFE_SENTENCE[level])}</p> }] : []),
    // Four questions everywhere: the cost is always answered (free; the note says what the skill needs, when it needs something).
    { key: "cost", question: t("Combien ça coûte ?", "What does it cost?"), answer: <span>{t("Gratuit", "Free")}</span>, support: (note || skill.cost_note) ? <p>{note ? t("Inclus dans ton forfait Claude.", "Included in your Claude plan.") : say(lang, skill.cost_note!)}</p> : undefined },
    { key: "reliable", question: t("Est-ce fiable ?", "Is it reliable?"), answer: <span className={styles.officialLine}><BadgeCheck size={16} strokeWidth={1.5} role="img" aria-label={t("Éditeur officiel", "Official publisher")} />{t(`Officiel, publié par ${skill.publisher}`, `Official, published by ${skill.publisher}`)}</span>,
      support: <><p title={updated.exact}>{updated.text}</p>{users > 0 && <p>{t(`Utilisé par ${users.toLocaleString("fr-FR").replace(/\s/g, "\u00a0")} personnes`, `Used by ${users.toLocaleString("en-GB")} people`)}</p>}</> },
  ];
  const marks = (skill.works_with ?? []).map((w) => ({ id: w, name: w === "claude_web" ? t("Claude (web, appli, Desktop)", "Claude (web, app, Desktop)") : WORKS_SHORT[w], node: w === "code_tool" ? <Code2 size={20} strokeWidth={1.5} aria-hidden="true" /> : <ClientMark client={WORKS_MARK[w]} size={20} /> }));
  return (
    <EssentialsPanel lang={lang} blocks={blocks} tool={linkedTool}
      works={marks.length > 0 ? <ul className={styles.essMarks}>{marks.map((m) => <li key={m.id} className={styles.essMark} title={m.name}>{m.node}<span>{m.name}</span></li>)}</ul> : undefined}
      details={(
        <div id="details" className={styles.techDetails}>
          {criteria.length > 0 && (
            <dl className={styles.factList}>
              {criteria.map((c) => (
                <div key={c.id} className={styles.techRow}>
                  <dt className={styles.factLabel}>{c.label}</dt>
                  <dd className={styles.factValue}>{yesNo(c.on)}</dd>
                  <dd className={styles.techWhy}>{c.why}</dd>
                </div>
              ))}
            </dl>
          )}
          <dl className={styles.factList}>
            {m.repo && m.repo_url && <div className={styles.factLine}><dt className={styles.factLabel}>{t("Dépôt", "Repository")}</dt><dd className={styles.factValue}><OutboundLink href={m.repo_url} where="GitHub">{m.repo}</OutboundLink></dd></div>}
            {licence && <div className={styles.factLine}><dt className={styles.factLabel}>{t("Licence", "Licence")}</dt><dd className={styles.factValue}>{licence}</dd></div>}
            <div className={styles.factLine}><dt className={styles.factLabel}>{t("Première apparition", "First seen")}</dt><dd className={styles.factValue}>{shortDate(m.first_seen, lang)}</dd></div>
            {v && <div className={styles.factLine}><dt className={styles.factLabel}>{t(`Étoiles du dépôt ${m.repo}`, `Stars of the ${m.repo} repository`)}</dt><dd className={styles.factValue}>{formatCount(v.stars, lang)}</dd></div>}
          </dl>
          {m.audits.length > 0 && (
            <ul className={styles.auditList} aria-label={t("Audits tiers", "Third-party audits")}>
              {m.audits.map((audit) => {
                const name = AUDIT_NAME[audit.name] ?? audit.name;
                const what = AUDIT_WHAT[audit.name] ?? AUDIT_WHAT[name];
                const pass = audit.result === "pass";
                const reason = audit.reason ? say(lang, audit.reason) : "";
                const rest = reason.startsWith(name) ? reason.slice(name.length).trim() : reason;
                return (
                  <li key={audit.name} className={styles.auditItem} data-result={pass ? "pass" : "alert"}>
                    <span className={styles.auditLine}><OutboundLink href={audit.url} where="skills.sh">{name}</OutboundLink>{what && <span className={styles.techWhy}>({t(...what)})</span>}</span>
                    <span className={styles.techWhy}>{pass ? t("Rien à signaler.", "Nothing to report.") : `${upper(rest) || t("Alerte : à lire sur la page du service", "Alert: read the service's page")}.`}</span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className={styles.factNote}>{t(`Sources : ${m.source.label}, GitHub · relevé le ${date}.`, `Sources: ${m.source.label}, GitHub · read on ${date}.`)}</p>
        </div>
      )} />
  );
}

type SkillPack = { path: string; bytes: number; members: { slug: string; license: string }[] };

/** The category's pack: a title, a line, an action. Only when every licence in it allows redistribution (the guard checks). */
function SkillPackCard({ pack, lang }: { pack: SkillPack; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const NAMES: Record<string, string> = { docx: "Word", xlsx: "Excel", pptx: "PowerPoint", pdf: "PDF" };
  const list = pack.members.map((m) => NAMES[m.slug] ?? m.slug);
  const joined = list.length > 1 ? `${list.slice(0, -1).join(", ")} ${t("et", "and")} ${list.at(-1)}` : list[0];
  return (
    <section className={styles.asideCard} aria-label={t("Pack de la catégorie", "Category pack")}>
      <h3 className={styles.asideSubtitle}>{t("Pack Documents", "Documents pack")}</h3>
      <p className={styles.meta}>{t(`${joined} en un seul ZIP.`, `${joined} in a single ZIP.`)}</p>
      <FileButton href={pack.path} label={t("Télécharger le pack", "Download the pack")} meta={`ZIP · ${formatBytes(pack.bytes, lang)}`} />
    </section>
  );
}

/** The SKILL.md behind a fold (it is long and in English): fetched only once opened. */
function SkillMdFold({ skill, lang }: { skill: SkillSheet; lang: Lang }) {
  const [open, setOpen] = useState(false);
  return (
    <Fold label={lang === "en" ? "See the SKILL.md (in English)" : "Voir le SKILL.md (en anglais)"} onOpenChange={setOpen}>
      {open && <SkillMdBlock skill={skill} lang={lang} />}
    </Fold>
  );
}

/** The SKILL.md in full, in a scrolling code block, as the directories show it. */
function SkillMdBlock({ skill, lang }: { skill: SkillSheet; lang: Lang }) {
  const [text, setText] = useState<string | undefined>();
  useEffect(() => {
    let live = true;
    void fetch(skill.skill_md!.path).then((r) => (r.ok ? r.text() : undefined)).then((body) => { if (live) setText(body ?? ""); }).catch(() => { if (live) setText(""); });
    return () => { live = false; };
  }, [skill.skill_md]);
  return <pre className={styles.skillMd} tabIndex={0} aria-label={lang === "en" ? "SKILL.md content" : "Contenu du SKILL.md"}>{text === undefined ? (lang === "en" ? "Loading…" : "Chargement…") : text || (lang === "en" ? "The file could not be loaded." : "Le fichier n'a pas pu être chargé.")}</pre>;
}

/** The assistants a skill's `agents` names that the sheet knows how to draw as tabs; the others are named in a sentence. */
const AGENT_CLIENT: Record<string, ClientId> = { claude: "claude", "claude-code": "claude-code", codex: "codex", cursor: "cursor", chatgpt: "chatgpt", gemini: "gemini", copilot: "copilot" };

/**
 * A skill's full sheet (R4, 26/11/2026), on the server sheet's model: the same wide chapters, the same grey cards.
 * What it does and the verdict; what a skill is and where this one comes from; how to have it (tabs by assistant,
 * what it takes first); two situations; what it contains and what it does not do; tips and pitfalls; our view; sources.
 */
function SkillAdviceSheet({ skill, advice, lang, logo, reportHref, related, serverLink, serverName }: {
  skill: SkillSheet; advice: NonNullable<SkillSheet["advice"]>; lang: Lang; logo?: ReactNode; reportHref: string; related?: ReactNode; serverLink?: (className: string, content: ReactNode) => ReactNode; serverName?: string;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const everyone = forEveryone(skill);
  const named = skill.agents.map((a) => (a === "any" ? t("tout assistant", "any assistant") : clientName(a, lang)));
  const sources = [...skill.sources, ...advice.sources.filter((x) => !skill.sources.some((y) => y.url === x.url))];
  return (
    <div className={styles.sheet} data-agent-sheet="skill" data-audience={everyone ? "everyone" : "developers"}>
      <Chapters>
        <Chapter chapter="head" as="header">
          <div className={styles.titleRow}>
            {logo && <span className={styles.titleLogo} aria-hidden="true">{logo}</span>}
            <h1 className={styles.title}>{everyone ? skillTitle(skill, lang) : t(`${skillTitle(skill, lang)}, pour développeurs`, `${skillTitle(skill, lang)}, for developers`)}</h1>
          </div>
          {skill.display_name && <p className={styles.meta}>{t("Nom technique : ", "Technical name: ")}<CopyText value={skill.name} lang={lang} /></p>}
          <SkillBrief advice={advice} lang={lang} />
          <SkillCues skill={skill} lang={lang} />
          {skill.analysis && safetyLevel(skill.analysis) && <p className={styles.grade}><a href="#analyse" className={styles.safetyLink}><SafetyBadge lang={lang} level={safetyLevel(skill.analysis)!} /></a><span>{t(`analysé le ${shortDate(skill.analysis.checked_on, lang)}`, `scanned on ${shortDate(skill.analysis.checked_on, lang)}`)}</span></p>}
          <p className={styles.trust}>{t(`Officiel, publié par ${skill.publisher} · vérifié le ${shortDate(skill.verified_on, lang)}`, `Official, published by ${skill.publisher} · checked on ${shortDate(skill.verified_on, lang)}`)}</p>
        </Chapter>

        <Chapter chapter="what" width="wide" title={t("C'est quoi, ce skill ?", "What is this skill?")}
          lead={say(lang, advice.intro)}>
          <ul className={styles.adviceCards}>
            <li className={styles.adviceCard}>
              <span className={styles.adviceIcon} data-palette="sky" aria-hidden="true"><ShieldCheck /></span>
              <p className={styles.adviceTitle}>{t("D'où il vient", "Where it comes from")}</p>
              <p className={styles.text}>{t(`Publié par ${skill.publisher}, éditeur officiel, vérifié le ${shortDate(skill.verified_on, lang)}.`, `Published by ${skill.publisher}, the official vendor, checked on ${shortDate(skill.verified_on, lang)}.`)}</p>
              {skill.vitality && <p className={styles.text}>{t(`${skill.vitality.stars.toLocaleString("fr-FR")} étoiles sur GitHub, dernière mise à jour le ${shortDate(skill.vitality.last_update, lang)}.`, `${skill.vitality.stars.toLocaleString("en-US")} stars on GitHub, last updated on ${shortDate(skill.vitality.last_update, lang)}.`)}</p>}
              <a className={styles.cardSource} href={advice.origin.url} target="_blank" rel="noopener noreferrer" title={siteOf(advice.origin.url)}>{advice.origin.label}<ArrowUpRight aria-hidden="true" /></a>
            </li>
            <li className={styles.adviceCard}>
              <span className={styles.adviceIcon} data-palette="mint" aria-hidden="true"><Code2 /></span>
              <p className={styles.adviceTitle}>{t("Pour quels assistants", "Which assistants")}</p>
              <p className={styles.text}>{everyone ? t(`${raise(named.join(", "))} : il se lit dès que ${skill.publisher} est branché.`, `${raise(named.join(", "))}: it is read as soon as ${skill.publisher} is plugged in.`) : t(`${named.join(", ")}, d'après l'éditeur.`, `${named.join(", ")}, per the vendor.`)}</p>
            </li>
            {serverLink && serverName && (
              <li className={styles.adviceCard}>
                <span className={styles.adviceIcon} data-palette="butter" aria-hidden="true"><Plug /></span>
                <p className={styles.adviceTitle}>{t("Son serveur MCP", "Its MCP server")}</p>
                <p className={styles.text}>{t(`Il s'appuie sur ${serverName}, le branchement officiel de ${skill.publisher} à ton assistant.`, `It relies on ${serverName}, ${skill.publisher}'s official connection to your assistant.`)}</p>
                {serverLink(linkClass(), <>{t("Voir la fiche du serveur", "See the server's sheet")}<LinkArrow shown /></>)}
              </li>
            )}
          </ul>
        </Chapter>

        <Chapter id={`${skill.slug}-avoir`} chapter="plug" width="wide" title={t("Comment l'avoir", "How to get it")}
          lead={!skill.install.length ? t("Rien à installer : il vient avec le branchement.", "Nothing to install: it comes with the connection.") : everyone ? t(`Quelques réglages, d'après l'éditeur : ${named.join(", ")}.`, `A few settings, per the vendor: ${named.join(", ")}.`) : t(`Un outil de code, une commande : ${named.join(", ")}, d'après l'éditeur.`, `A coding tool, one command: ${named.join(", ")}, per the vendor.`)}>
          <SkillPlug skill={skill} advice={advice} lang={lang} serverLink={serverLink} serverName={serverName} />
        </Chapter>

        {skill.skill_md && (
          <Chapter chapter="get" width="wide" title={t("Récupérer le skill", "Get the skill")}
            lead={t("Le skill est un dossier ; son fichier principal, SKILL.md, se copie ici.", "A skill is a folder; its main file, SKILL.md, can be copied here.")}>
            <SkillGet skill={skill} lang={lang} />
          </Chapter>
        )}

        {skill.analysis && (
          <Chapter id="analyse" chapter="analysis" width="wide" title={t("Analyse ToolTrim", "ToolTrim's analysis")}
            lead={t("Ce que le skill demande de faire tourner, d'installer ou de joindre sur internet, relevé par un script dans son SKILL.md.", "What the skill asks to run, install or reach on the internet, found by a script in its SKILL.md.")}>
            <SkillAnalysis skill={skill} lang={lang} />
          </Chapter>
        )}

        <Chapter chapter="ask" width="wide" title={t("Ce que ça change pour toi", "What changes for you")}
          lead={t("Des situations de tous les jours, et ce qu'il suffit d'écrire à ton assistant.", "Everyday situations, and what to write to your assistant.")}>
          <ol className={styles.cards}>
            {advice.situations.map((situation) => <SituationCard key={situation.ask.fr} situation={situation} lang={lang} />)}
          </ol>
        </Chapter>

        <Chapter chapter="contains" width="wide" title={t("Ce qu'il contient", "What it contains")}>
          <div className={styles.advice}>
            {([["learns", t("Ce qu'il apprend", "What it teaches"), advice.contains], ["limits", t("Ce qu'il ne fait pas", "What it does not do"), advice.limits]] as const).map(([key, head, items]) => (
              <section key={key} className={styles.adviceGroup} data-column={key}>
                <h3 className={styles.adviceHead}>{head}</h3>
                <ul className={styles.sentences}>{items.map((item) => <li key={item.fr} className={styles.reading}>{raise(say(lang, item))}</li>)}</ul>
              </section>
            ))}
          </div>
        </Chapter>

        <Chapter chapter="advice" width="wide" title={t("D'un free à l'autre", "From one freelancer to another")}>
          <AdviceText advice={advice} lang={lang} />
        </Chapter>

        <Chapter chapter="view" width="wide" title={t("Notre avis", "Our view")}>
          <div className={styles.view}>
            <p className={styles.lead} data-verdict="">{raise(say(lang, advice.verdict))}</p>
            <ToneCards>
              <ToneCard tone="gain" icon={<Check />} title={t("Utile si", "Useful if")}>{raise(say(lang, advice.for))}</ToneCard>
              <ToneCard tone="caution" icon={<X />} title={t("Moins utile si", "Less useful if")}>{raise(say(lang, advice.not_for))}</ToneCard>
            </ToneCards>
          </div>
        </Chapter>

        {related && <Chapter chapter="further" width="wide" title={t("Pour aller plus loin", "Going further")}>{related}</Chapter>}

        <Chapter chapter="annex" tone="notes" width="wide">
          <Sources lang={lang} reportHref={reportHref} groups={[{ title: t("Documentation officielle", "Official documentation"), links: pageTitles(sources, lang) }, ...((advice.tips ?? []).length + (advice.pitfalls ?? []).length > 0 ? [{ title: t("D'où viennent nos conseils", "Where our advice comes from"), links: adviceSources({ tips: advice.tips ?? [], pitfalls: advice.pitfalls ?? [] }, lang) }] : [])]} />
        </Chapter>
      </Chapters>
    </div>
  );
}

/**
 * A skill's header (26/11/2026): three answers in order, with no box on the white sheet. What it is, said as a benefit
 * (the line under the name); the before and after in two marked lines; three short markers (what it is, what it takes,
 * the install) on one line under a hairline.
 */
export function SkillBrief({ advice, lang }: { advice: Pick<NonNullable<SkillSheet["advice"]>, "tagline" | "without" | "with" | "facts">; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  return (
    <div className={styles.brief} data-skill-brief="">
      <p className={styles.lead}>{raise(say(lang, advice.tagline))}</p>
      <dl className={styles.beforeAfter}>
        <div className={styles.beforeAfterRow} data-side="without">
          <dt className={styles.beforeAfterLabel}>{t("Sans", "Without")}</dt>
          <dd className={styles.beforeAfterText}>{raise(say(lang, advice.without))}</dd>
        </div>
        <div className={styles.beforeAfterRow} data-side="with">
          <dt className={styles.beforeAfterLabel}>{t("Avec", "With")}</dt>
          <dd className={styles.beforeAfterText}>{raise(say(lang, advice.with))}</dd>
        </div>
      </dl>
      <ul className={styles.facts} aria-label={t("En bref", "At a glance")}>
        {advice.facts.map((fact) => <li key={fact.fr} className={styles.fact}>{say(lang, fact)}</li>)}
      </ul>
    </div>
  );
}

const WORKS_SHORT = { claude_web: "Claude", chatgpt: "ChatGPT", code_tool: "Outil de code" } as const;
const WORKS_MARK: Record<"claude_web" | "chatgpt" | "code_tool", ClientId> = { claude_web: "claude", chatgpt: "chatgpt", code_tool: "claude-code" };
const WORKS_WITH = { claude_web: ["Claude (web et appli)", "Claude (web and app)"], chatgpt: ["ChatGPT", "ChatGPT"], code_tool: ["Outil de code", "Coding tool"] } as const;

/** The cues of a skill, in words (R4 v3): where it comes from, what it works with, minutes, the risk, our check. A cue the data lacks is left out. */
export function skillCues(skill: SkillSheet | Pick<SkillSheet, "provenance" | "works_with" | "setup_minutes" | "risk" | "install" | "verified_on" | "checked_on" | "audience">, lang: Lang) {
  const en = lang === "en";
  const provenance = skill.provenance ?? "vendor";
  const works = skill.works_with ?? (skill.install?.length ? ["code_tool" as const] : []);
  const only = works.length === 1 && works[0] === "code_tool";
  return [
    { id: "provenance", label: en ? "Origin" : "Provenance", value: { official: en ? "Official" : "Officiel", vendor: en ? "The tool's vendor" : "Éditeur de l'outil", community: en ? "Community" : "Communauté" }[provenance] },
    ...(works.length ? [{ id: "works", label: en ? "Works with" : "Fonctionne avec", value: works.map((w) => WORKS_WITH[w][en ? 1 : 0]).join(", ") + (only ? (en ? " only" : " seulement") : "") }] : []),
    ...(skill.setup_minutes ? [{ id: "minutes", label: en ? "Set-up" : "Mise en place", value: `${skill.setup_minutes} min` }] : []),
    ...(skill.risk ? [{ id: "risk", label: en ? "Risk" : "Risque", value: en ? skill.risk.en : skill.risk.fr }] : []),
    { id: "checked", label: en ? "Checked" : "Vérifié", value: shortDate(skill.checked_on ?? skill.verified_on, lang) },
  ];
}

export function SkillCues({ skill, lang }: { skill: SkillSheet; lang: Lang }) {
  return (
    <dl className={styles.cues} data-skill-cues="">
      {skillCues(skill, lang).map((cue) => (
        <div key={cue.id} className={styles.cue}><dt className={styles.cueLabel}>{cue.label}</dt><dd className={styles.cueValue}>{cue.value}</dd></div>
      ))}
    </dl>
  );
}

/** « Récupérer le skill »: copy the SKILL.md (fetched when asked), the source, the licence; the whole folder when it runs scripts. */
function SkillGet({ skill, lang }: { skill: SkillSheet; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const md = skill.skill_md!;
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [text, setText] = useState<string | undefined>();
  const [open, setOpen] = useState(false);
  const load = async () => {
    if (text !== undefined) return text;
    const response = await fetch(md.path);
    if (!response.ok) throw new Error("skill_md");
    const body = await response.text();
    setText(body);
    return body;
  };
  const copy = () => { void load().then((body) => navigator.clipboard?.writeText(body)).then(() => { setState("copied"); window.setTimeout(() => setState("idle"), 2000); }).catch(() => setState("failed")); };
  const toggle = () => { setOpen((value) => !value); if (!open) void load().catch(() => setState("failed")); };
  return (
    <div className={styles.plugPanel}>
      <p className={styles.reading}>{t(`Sous licence ${md.license} : tu peux le copier et le partager en gardant la licence d'origine.`, `Under the ${md.license} licence: you may copy and share it, keeping the original licence.`)}</p>
      <div className={styles.actions}>
        <Button variant="primary" icon={state === "copied" ? <Check /> : <Copy />} onClick={copy}>{state === "copied" ? t("Copié", "Copied") : t("Copier le SKILL.md", "Copy the SKILL.md")}</Button>
        <OutboundLink href={md.source} where="GitHub">{t("Voir la source sur GitHub", "See the source on GitHub")}</OutboundLink>
      </div>
      {state === "failed" && <p className={styles.meta}>{t("Le fichier n'a pas pu être chargé : ouvre la source.", "The file could not be loaded: open the source.")}</p>}
      <p className={styles.meta}>{skill.analysis?.scripts.length ? t("Il appelle ses propres scripts : pour l'utiliser dans un outil de code, récupère le dossier entier du skill depuis le dépôt, pas seulement le SKILL.md.", "It calls its own scripts: to use it in a coding tool, get the skill's whole folder from the repository, not only the SKILL.md.") : ""}</p>
      <div><TextButton tone="quiet" onClick={toggle}>{open ? t("Masquer le contenu du skill", "Hide the skill's content") : t("Voir le contenu du skill", "See the skill's content")}</TextButton></div>
      {open && <pre className={styles.skillMd} tabIndex={0} aria-label={t("Contenu du SKILL.md", "SKILL.md content")}>{text ?? t("Chargement…", "Loading…")}</pre>}
    </div>
  );
}

/** « Analyse ToolTrim »: four findings in plain words and the method, never a guarantee. */
function SkillAnalysis({ skill, lang, plain = false }: { skill: SkillSheet; lang: Lang; plain?: boolean }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const a = skill.analysis!;
  const list = (items: string[], max = 4) => items.slice(0, max).join(", ") + (items.length > max ? "…" : "");
  const plainRows = [
    { id: "scripts", label: t("Scripts", "Scripts"), value: a.scripts.length ? t("Il fait tourner des scripts pour fabriquer le fichier, dans l'espace de Claude ou chez toi avec Claude Code.", "It runs scripts to build the file, in Claude's workspace or on your machine with Claude Code.") : t("Il ne lance aucun script.", "It runs no script.") },
    { id: "packages", label: t("Installations", "Installs"), value: a.packages.length ? t("Avec un outil de code, il peut te demander d'installer des paquets.", "With a coding tool, it may ask you to install packages.") : t("Il ne demande rien à installer.", "It asks for nothing to install.") },
    { id: "network", label: t("Internet", "Internet"), value: a.network.length ? t("Il contient des appels vers internet.", "It contains calls to the internet.") : t("Il n'appelle aucun site : son mode d'emploi n'en contient pas.", "It calls no website: its instructions contain none.") },
    { id: "license", label: t("Licence", "Licence"), value: a.license.redistribute ? t(`${a.license.id} : tu peux le copier et le partager.`, `${a.license.id}: you may copy and share it.`) : t("Licence qui ne permet pas de le redistribuer.", "A licence that does not allow redistribution.") },
  ];
  const rows = plain ? plainRows.filter((row) => row.id !== "license") : [
    { id: "scripts", label: t("Scripts", "Scripts"), value: a.scripts.length ? t(`Oui : il fait appel à ${a.scripts.length} scripts (${list(a.scripts.map((s) => s.replace(/^scripts\//, "")), 3)}).`, `Yes: it calls ${a.scripts.length} scripts (${list(a.scripts.map((s) => s.replace(/^scripts\//, "")), 3)}).`) : t("Aucun script repéré.", "No script found.") },
    { id: "packages", label: t("Paquets", "Packages"), value: a.packages.length ? t(`Il cite des paquets à installer : ${list(a.packages)}.`, `It mentions packages to install: ${list(a.packages)}.`) : t("Aucun paquet à installer repéré.", "No package to install found.") },
    { id: "network", label: t("Internet", "Internet"), value: a.network.length ? t(`Il contient des appels réseau (${list(a.network)}).`, `It contains network calls (${list(a.network)}).`) : t("Aucun appel réseau repéré dans le SKILL.md.", "No network call found in the SKILL.md.") },
    { id: "license", label: t("Licence", "Licence"), value: a.license.redistribute ? t(`${a.license.id} : copie et partage permis.`, `${a.license.id}: copying and sharing allowed.`) : t(`${a.license.id} : pas de redistribution assurée.`, `${a.license.id}: redistribution not assured.`) },
  ];
  const ok: Record<string, boolean> = { scripts: a.scripts.length === 0, packages: a.packages.length === 0, network: a.network.length === 0, license: a.license.redistribute };
  const level = safetyLevel(a);
  return <>
    <dl className={styles.cues} data-plain={plain || undefined}>
      {rows.map((row) => <div key={row.id} className={styles.cue}><dt className={styles.cueLabel}>{row.label}</dt><dd className={styles.cueValue} data-ok={ok[row.id] ? "yes" : "no"}>{ok[row.id] ? <Check size={16} strokeWidth={1.5} aria-label={t("Rien à signaler", "Nothing to flag")} role="img" /> : <ShieldAlert size={16} strokeWidth={1.5} aria-label={t("À relire", "Worth a look")} role="img" />} {row.value}</dd></div>)}
    </dl>
    {level && <p className={styles.reading}><span className={styles.strong}>{say(lang, SAFETY_WORDS[level].sentence)}</span></p>}
    <Fold label={t("Comment on classe", "How we classify")}>
      <p className={styles.meta}>{t("Trois niveaux, tirés des scripts, des installations et des appels internet repérés, et d'eux seuls. Sûr : aucun des trois. À relire : il lance des scripts ou demande des installations sur ton ordinateur, sans appel internet repéré. Prudence : un appel internet est repéré. La licence est indiquée à part : elle dit si tu peux copier le skill, pas s'il est sûr. ", "Three levels, drawn from the scripts, the installs and the internet calls found, and nothing else. Safe: none of the three. Review: it runs scripts or asks for installs on your computer, with no internet call found. Careful: an internet call is found. The licence is shown apart: it says whether you may copy the skill, not whether it is safe. ")}{t(`Analyse du ${shortDate(a.checked_on, lang)}. Un script cherche des commandes et des mots dans le SKILL.md : c'est un repérage, pas une garantie. Il ne voit pas ce que contiennent les scripts eux-mêmes.`, `Analysis of ${shortDate(a.checked_on, lang)}. A script searches the SKILL.md for commands and words: it is a scan, not a guarantee. It does not see what the scripts themselves contain.`)}</p>
    </Fold>
  </>;
}

/** « Comment l'avoir »: what it takes first, then numbered steps per assistant (tabs), the last one to check it is active. */
export function SkillPlug({ skill, advice, lang, serverLink, serverName }: { skill: SkillSheet; advice: NonNullable<SkillSheet["advice"]>; lang: Lang; serverLink?: (className: string, content: ReactNode) => ReactNode; serverName?: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const clients = [...new Set(skill.agents.map((a) => AGENT_CLIENT[a.toLowerCase().replace(/ /g, "-")]).filter(Boolean))] as ClientId[];
  const others = skill.agents.filter((a) => a !== "any" && !AGENT_CLIENT[a.toLowerCase().replace(/ /g, "-")]).map((a) => clientName(a, lang));
  const [current, setCurrent] = useState<ClientId | undefined>(clients[0]);
  const rows = skill.install.filter((row) => row.client === "any" || row.client === current);
  const verify = <li className={styles.stepCard}><span className={styles.stepNumber} aria-hidden="true">{rows.length + (skill.install.length ? 1 : 2)}</span><p className={styles.entryTitle}>{t("Vérifie qu'il est actif", "Check it is active")}</p><p className={styles.reading}>{raise(say(lang, advice.verify))}</p></li>;
  const panelId = `${skill.slug}-steps`;
  return <>
    {skill.requires && (
      <div className={styles.view}><p className={styles.reading}><span className={styles.strong}>{t("Avant de commencer : ", "Before you start: ")}</span>{lower(say(lang, skill.requires))}</p></div>
    )}
    {skill.install_where && <p className={styles.reading}><span className={styles.strong}>{t("Où il s'installe : ", "Where it installs: ")}</span>{say(lang, skill.install_where)}</p>}
    {skill.install.length > 0 && clients.length > 0 && (
      <Tabs label={t("Où utilises-tu l'IA ?", "Where do you use AI?")} value={current ?? clients[0]} onChange={setCurrent} panelId={panelId}
        tabs={clients.map((client) => ({ value: client, label: clientLabel(client, lang), icon: <ClientMark client={client} size={20} /> }))} />
    )}
    <div id={panelId} role="tabpanel" className={styles.plugPanel}>
      <ol className={styles.steps}>
        {skill.install.length > 0 ? rows.map((row, index) => (
          <li key={`${row.client}-${row.value}`} className={styles.stepCard}>
            <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
            <p className={styles.reading}>{row.type === "steps" ? say(lang, row.value) : row.type === "command"
              ? t(`Dans le terminal${current ? ` de ${clientLabel(current, lang)}` : ""}, lance la commande.`, `In ${current ? `${clientLabel(current, lang)}'s ` : "the "}terminal, run the command.`)
              : row.type === "url" ? t("Colle cette adresse.", "Paste this address.") : t("Ajoute cette configuration.", "Add this configuration.")}</p>
            {row.type !== "steps" && <CopyBlock value={row.value} type={row.type} lang={lang}
              label={{ url: t("Copier l'adresse", "Copy the address"), command: t("Copier la commande", "Copy the command"), config: t("Copier la configuration", "Copy the configuration"), steps: "" }[row.type]} />}
          </li>
        )) : <li className={styles.stepCard}>
          <span className={styles.stepNumber} aria-hidden="true">1</span>
          <p className={styles.entryTitle}>{serverName ? t(`Branche ${serverName}`, `Plug in ${serverName}`) : t("Branche le serveur", "Plug in the server")}</p>
          <p className={styles.reading}>{t(`Le skill vient avec le branchement de ${skill.publisher} : aucune commande, aucun fichier.`, `The skill comes with ${skill.publisher}'s connection: no command, no file.`)}</p>
          {serverLink && serverLink(linkClass(), <>{t("Voir comment le brancher", "See how to plug it in")}<LinkArrow shown /></>)}
        </li>}
        {verify}
      </ol>
      {others.length > 0 && <p className={styles.meta}>{t(`Le même skill vaut aussi pour ${others.join(", ")}.`, `The same skill also works with ${others.join(", ")}.`)}</p>}
    </div>
  </>;
}

/** The list's order of risk: what deletes first, what only reads last. */
const LIST_ORDER = ["delete", "pay", "send", "write", "read"] as const;
type Kind = (typeof LIST_ORDER)[number];

const CONTROL_ICON = { account: <UserRound />, admin: <Settings2 />, cut: <LogOut />, confirm: <CheckCircle2 />, limit: <ShieldCheck />, read: <Eye />, cost: <Gauge />, log: <ListChecks /> } as const;
const KIND_ICON = { delete: <AlertTriangle />, pay: <AlertTriangle />, send: <Mail />, write: <Pencil />, read: <Eye /> } as const;

/**
 * One entry of « Garder la main », the same shape on both sides (step 8b, 18/11/2026): an icon in a round, its title on
 * the round's centre line, what follows aligned under the title, 8 below it.
 */
function Entry({ icon, title, titleId, alert = false, children }: { icon: ReactNode; title: string; titleId?: string; alert?: boolean; children?: ReactNode }) {
  return (
    <div className={styles.entry}>
      <span className={styles.entryIcon} data-palette={alert ? "coral" : "sky"} aria-hidden="true">{icon}</span>
      <p id={titleId} className={styles.entryTitle}>{title}</p>
      {children && <div className={styles.entryBody}>{children}</div>}
    </div>
  );
}

const PERM_ORDER = ["read", "write", "delete", "send", "pay"];
const PERM_LABEL: Record<string, [string, string]> = { read: ["Lire", "Read"], write: ["Modifier", "Edit"], delete: ["Supprimer", "Delete"], send: ["Envoyer en ton nom", "Send in your name"], pay: ["Payer", "Pay"] };

/** One kind of action: the row is the trigger (the whole row, the chevron in the last narrow column), its dense list opens under it. */
function PermissionRow({ row, own, lang }: { row: NonNullable<McpSheet["permissions"]>[number]; own: NonNullable<McpSheet["tools"]>; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [open, setOpen] = useState(false);
  const panel = useId();
  const risky = row.kind !== "read";
  const list = (items: typeof own) => (
    <ul className={styles.actionList}>
      {items.map((tool) => <li key={tool.name} className={styles.actionRow}><span className={styles.actionName}>{say(lang, tool)}</span><CopyText value={tool.name} lang={lang} bare /></li>)}
    </ul>
  );
  const label = PERM_LABEL[row.kind][lang === "en" ? 1 : 0];
  return (
    <>
      <tr className={styles.permRow} data-risk={risky || undefined} data-open={open || undefined} data-clickable={own.length > 0 || undefined} onClick={own.length ? () => setOpen((v) => !v) : undefined}>
        <th scope="row" className={styles.permKind}><span className={styles.permKindInner}><span className={styles.permIcon} aria-hidden="true">{KIND_ICON[row.kind as keyof typeof KIND_ICON]}</span>{label}</span></th>
        <td className={styles.permExamples}>{raise(say(lang, row.examples))}</td>
        <td className={styles.permAdvice}><span className={styles.safety} data-level={row.kind === "pay" ? "careful" : risky ? "review" : "safe"}>{risky ? t("Sur ton accord", "On your approval") : t("Laisse libre", "Let it run")}</span></td>
        <td className={styles.permToggle}>
          {own.length > 0 && (
            <button type="button" className={styles.permButton} aria-expanded={open} aria-controls={panel} aria-label={t(`${label} : voir les ${own.length} actions`, `${label}: see the ${own.length} actions`)} onClick={(event) => { event.stopPropagation(); setOpen((v) => !v); }}>
              <span className={styles.permCount} aria-hidden="true">{own.length}</span><ChevronDown size={16} strokeWidth={1.5} className={styles.permChevron} aria-hidden="true" />
            </button>
          )}
        </td>
      </tr>
      {own.length > 0 && (
        <tr className={styles.permDetail}><td colSpan={4}>
          <div id={panel}><Collapse open={open}><div className={styles.permPanel}>
            {list(own.slice(0, 8))}
            {own.length > 8 && <Fold label={t(`Voir les ${own.length - 8} autres`, `See the other ${own.length - 8}`)}>{list(own.slice(8))}</Fold>}
          </div></Collapse></div>
        </td></tr>
      )}
    </>
  );
}

/** « Mes 3 astuces » (the free's real tips, a tick list, one line of action each, no pastille); no block when there are none. */
function TipsBlock({ tips, lang }: { tips: McpAdvice["tips"]; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  if (tips.length === 0) return null;
  return (
    <div className={styles.tipsBlock}>
      <h3 className={styles.adviceHead}>{t(`Mes ${tips.length} astuces`, `My ${tips.length} tips`)}</h3>
      <ul className={styles.tipList}>
        {tips.map((tip) => <li key={tip.fr} className={styles.tipItem}><Check className={styles.tipTick} size={16} strokeWidth={1.5} aria-hidden="true" /><span>{raise(say(lang, tip))}</span></li>)}
      </ul>
    </div>
  );
}

/** The sources of the advice (tips and traps), one row each, once per address: the group « D'où viennent nos conseils ». */
const adviceSources = (advice: Pick<McpAdvice, "tips" | "pitfalls">, lang: Lang) => [...advice.tips, ...advice.pitfalls]
  .filter((item, i, all) => all.findIndex((other) => other.source === item.source) === i)
  .map((item) => ({ label: say(lang, item.title), url: item.source, title: say(lang, item.title) }));

/**
 * The permissions table (R4, lot 15, after the consent screens of OAuth, GitHub apps and iOS): one row per kind of action
 * the server documents, a verb in 16 medium, concrete examples in 14 on one line, our advice as a tag (« Laisse libre »
 * green, « Sur ton accord » amber). The row itself opens the dense list of its actions with their identifier (8 first,
 * then « Voir les N autres »). Under the table, the one gesture that cuts everything, then two notes.
 */
function PermissionsTable({ sheet, lang }: { sheet: McpSheet; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const tools = sheet.tools ?? [];
  const rows = (sheet.permissions ?? []).slice().sort((a, b) => PERM_ORDER.indexOf(a.kind) - PERM_ORDER.indexOf(b.kind));
  return (
    <div className={styles.permissions}>
      <table className={styles.permTable}>
        <caption className={styles.srOnly}>{t("Ce que l'assistant peut faire, et notre conseil", "What the assistant can do, and our advice")}</caption>
        <thead><tr><th scope="col">{t("Ce qu'il peut faire", "What it can do")}</th><th scope="col">{t("Exemples", "Examples")}</th><th scope="col">{t("Notre conseil", "Our advice")}</th><th scope="col"><span className={styles.srOnly}>{t("Détail des actions", "Action details")}</span></th></tr></thead>
        <tbody>
          {rows.map((row) => <PermissionRow key={row.kind} row={row} own={tools.filter((tool) => tool.kind === row.kind)} lang={lang} />)}
        </tbody>
      </table>
      <p className={styles.permCut}><LogOut size={16} strokeWidth={1.5} aria-hidden="true" />{t("Pour tout couper : « Déconnecter », dans les réglages de ton assistant.", "To cut everything: “Disconnect”, in your assistant's settings.")}</p>
      <ul className={styles.permNotes}>
        {(sheet.control ?? []).filter((item) => item.icon !== "cut").map((item) => <li key={item.fr}>{raise(say(lang, item))}</li>)}
      </ul>
    </div>
  );
}

/**
 * « Garder la main » (17/11, laid out again 18/11): « Ce qu'il peut faire », each consequence a real table of its
 * documented actions; « Tes garde-fous » beside it on a computer, or above it in one full row when there are one or two
 * (a short column floated beside a long table). The four distances of 09/11 inside the chapter: 24 from a column's
 * subtitle to its content, 8 from a note to what it annotates, 48 between two consequences; 96 only between chapters.
 */
function ControlColumns({ sheet, lang }: { sheet: McpSheet; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const id = useId();
  const tools = sheet.tools ?? [];
  const kinds = LIST_ORDER.filter((kind) => sheet.capabilities?.some((line) => line.kind === kind) || tools.some((tool) => tool.kind === kind));
  const count = sheet.control?.length ?? 0;
  const few = count > 0 && count <= 2;
  // One table for every action of the server (step 8d, « aucune structure »): one head of columns, fixed columns, a
  // section per consequence opened by its own head row; a consequence without a documented list says its sentence.
  const sections = kinds.map((kind) => {
    const line = sheet.capabilities?.find((capability) => capability.kind === kind);
    const own = tools.filter((tool) => tool.kind === kind);
    const head = <span className={styles.sectionHead} data-alert={kind === "delete" || kind === "pay" || undefined}>
      {KIND_ICON[kind]}<span className={styles.strong}>{say(lang, CONSEQUENCE[kind])}</span>{own.length > 0 && <sup className={styles.sectionCount} aria-label={t(`${own.length} actions`, `${own.length} actions`)}>{own.length}</sup>}
      {kind === "read" && <span className={styles.sectionNote}>{t("Sans effet sur tes données", "No effect on your data")}</span>}
    </span>;
    const rows = own.length
      ? own.map((tool) => ({ key: tool.name, kind: tool.kind, cells: [<span key={tool.name} className={styles.actionCell}><span>{say(lang, tool)}</span><CopyText value={tool.name} lang={lang} /></span>] }))
      : line ? [{ key: `${kind}-line`, cells: [<span key="line" className={styles.text}>{raise(say(lang, line))}.</span>] }] : [];
    return { key: kind, group: kind, head, rows, visible: 6, hideLabel: t("Réduire", "Show less"),
      showLabel: (n: number) => t(`Voir ${n === 1 ? "l'autre action" : `les ${n} autres actions`}`, `Show ${n === 1 ? "the other action" : `the ${n} other actions`}`) };
  });
  const countOf = (kind: (typeof kinds)[number]) => tools.filter((tool) => tool.kind === kind).length;
  const can = kinds.length > 0 && (
    <section className={styles.controlColumn} data-column="can" aria-labelledby={`${id}-can`}>
      <h3 id={`${id}-can`} className={styles.columnHead}>{t("Ce qu'il peut faire", "What it can do")}</h3>
      {/* A glance first: a chip per effect with its count, amber for the risky ones. */}
      <ul className={styles.effectChips} aria-label={t("Résumé par effet", "Summary by effect")}>
        {kinds.map((kind) => {
          const n = countOf(kind);
          return <li key={kind} className={styles.effectChip} data-risk={kind === "write" || kind === "delete" || kind === "send" || kind === "pay" ? "" : undefined}>{say(lang, CONSEQUENCE[kind])}{n > 0 && <span className={styles.effectCount}>{n}</span>}</li>;
        })}
      </ul>
      {sheet.tools_note && <p className={styles.meta}>{say(lang, sheet.tools_note)}</p>}
      {tools.length > 0
        ? <Fold label={t(`Voir les ${tools.length} actions (avec leur identifiant)`, `See the ${tools.length} actions (with their identifier)`)}><Table labelledBy={`${id}-can`} columns={[t("Action et identifiant", "Action and identifier"), ""]} sections={sections} /></Fold>
        : <Table labelledBy={`${id}-can`} columns={[t("Action", "Action"), t("Effet", "Effect")]} sections={sections} />}
    </section>
  );
  const safeguards = count > 0 && (
    <section className={styles.controlColumn} data-column="safeguards" aria-labelledby={`${id}-safe`}>
      <h3 id={`${id}-safe`} className={styles.columnHead}>{t("Tes garde-fous", "Your safeguards")}</h3>
      <ul className={styles.guardCards}>
        {sheet.control!.map((item) => (
          <li key={item.fr} className={styles.guardCard}>
            <span className={styles.guardIcon} data-palette="sky" aria-hidden="true">{CONTROL_ICON[item.icon]}</span>
            <p className={styles.guardTitle}>{say(lang, item.title)}</p>
            <p className={styles.guardText}>{raise(say(lang, item))}</p>
          </li>
        ))}
      </ul>
    </section>
  );
  return <div className={styles.controlFlow}>{can}{safeguards}</div>;
}

/**
 * « D'un free à l'autre » (19/11/2026, after Apple's value cards): the introduction is the chapter's lead; each tip and
 * each pitfall is a light grey card — its line icon in colour on top, its short title as the headline, its sentence
 * (and, for a pitfall, its way around) below. Tips first, then what gets stuck, each group under its marker.
 */
function AdviceText({ advice, lang }: { advice: Pick<McpAdvice, "tips"> & { pitfalls?: McpAdvice["pitfalls"] }; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const id = useId();
  const group = (key: "tips" | "pitfalls", head: string, items: McpAdvice["pitfalls"]) => (
    <section className={styles.adviceGroup} data-column={key} aria-labelledby={`${id}-${key}`}>
      <h3 id={`${id}-${key}`} className={styles.adviceHead}>{head}</h3>
      <ul className={styles.adviceCards}>
        {items.map((item) => (
          <li key={item.fr} className={styles.adviceCard} data-kind={key}>
            <span className={styles.adviceIcon} data-palette={key === "tips" ? "mint" : "butter"} aria-hidden="true">{ADVICE_ICON[item.icon]}</span>
            <p className={styles.adviceTitle}>{say(lang, item.title)}</p>
            <p className={styles.text}>{say(lang, item)}{item.workaround && <> <span className={styles.strong}>{t("La parade", "Workaround")}</span>{t(" : ", ": ")}{lower(say(lang, item.workaround))}</>}</p>
            <a className={styles.cardSource} href={item.source} target="_blank" rel="noopener noreferrer">
              {item.community ? t("D'après des retours d'utilisateurs · ", "From user reports · ") : t("Source : ", "Source: ")}{siteOf(item.source)}<ArrowUpRight aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <div className={styles.advice}>
      {group("tips", t("Ce qui marche", "What works"), advice.tips)}
      {advice.pitfalls && group("pitfalls", t("Attention", "Watch out"), advice.pitfalls)}
    </div>
  );
}

/**
 * A situation (19/11, after Apple's store cards): a light grey box on the white sheet, no edge, no shadow. The situation
 * as the eyebrow, what it brings as the headline, then at the foot the request in a white bubble — the message to send —
 * and the round copy button in the corner.
 */
/** A tip's or a pitfall's own pictogram (19/11): what the point is about, so two points never look alike. */
const ADVICE_ICON = {
  title: <Tag />, database: <Database />, approve: <ShieldCheck />, suggest: <PenLine />, click: <MessageCircle />,
  guest: <UserRound />, slow: <Clock />, limit: <Gauge />, rights: <Shield />, brief: <PenTool />, refine: <RefreshCw />,
  copy: <Copy />, brand: <Palette />, settings: <SlidersHorizontal />, draft: <WandSparkles />, credits: <Wallet />,
  link: <Link2 />, admin: <Settings2 />, sandbox: <Boxes />, amount: <Euro />, key: <Lock />, mail: <Mail />,
  invoice: <Receipt />, confirm: <ShieldAlert />, blocked: <Ban />, session: <LogOut />,
} as const;
