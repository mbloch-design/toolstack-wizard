import { cloneElement, useState, type ReactElement, type ReactNode } from "react";
import { ArrowUpRight, BadgeCheck, BarChart3, ShieldCheck, Check, ClipboardCheck, Code2, Copy, FileText, Globe, Megaphone, MessageSquare, Palette, PenLine, Database, Plug, Receipt, Search, UserRound, X, Workflow, HelpCircle, GitCompare, Rocket, Briefcase } from "@/lib/icons";
import { SAFETY_WORDS, say, skillTitle, typo, type Lang, type Pair, type SafetyLevel, type SkillSheet } from "@/lib/agents";
import { SafetyBadge, SkillInstallSection, ClientMark, CopyBlock, Sources, SkillBrief, SkillCues, SkillPlug, pageTitles, skillCues, PublisherMark } from "../AgentSheet/AgentSheet";
import { CLIENTS, clientLabel, type ClientId } from "@/lib/agentClients";
import Button, { IconButton, LinkArrow, TextButton, buttonAttrs, linkClass } from "../Button/Button";
import Tabs from "../Tabs/Tabs";
import Fold from "../Fold/Fold";
import { CompareTable } from "../Table/Table";
import Prompt from "../Prompt/Prompt";
import Chapter, { Chapters } from "../Chapter/Chapter";
import { agentsCompare } from "@/lib/agentsFaq";
import { AI_TOOLS_CHANGES, AI_TOOLS_FAQ, AI_TOOLS_GROUPS, AI_TOOLS_NAMES, AI_TOOLS_SOURCES, AI_TOOLS_STEPS } from "@/data/agents/aiToolsGuide";
import { CONNECT_ASKS, CONNECT_FAQ, CONNECT_GETS, CONNECT_HOWTO, CONNECT_LINE, CONNECT_SOURCES } from "@/data/agents/connectGuide";
import { MCP_TRY_CHIPS, TRY_CHIPS, matchesServer, matchesSkill, recommendedRank } from "@/lib/skillSearch";
import SituationArt, { type SceneId } from "../Situation/SituationArt";
// The same wide chapters and grey cards as the sheets: their stylesheet, not a copy of it.
import styles from "../AgentSheet/AgentSheet.module.css";

/*
 * The skills section's guides (R4, 26/11/2026): « Les skills, en clair » (what a skill is, how to add one, where to start),
 * a need (« Documents et livrables »: its skills, each with its header, its install and a free's view) and a vendor's guide
 * (its skills sorted by use). The same wide chapters and grey cards as the sheets; a link is the page's own router link.
 */
/** A link of the page's router; `attrs` carries what a button needs (its variant and size, from buttonAttrs). */
export type GuideLink = (to: string, className: string, content: ReactNode, attrs?: Record<string, string>) => ReactNode;
export type GuideNeed = { id: string; status: "ready" | "soon"; title: Pair; lead: Pair; intro?: Pair; skills: string[] };
export type GuideVendor = { id: string; publisher: string; title: Pair; tagline: Pair; intro: Pair; groups: { id: string; code: boolean; title: Pair; lead: Pair; skills: string[] }[] };
export type GuideKit = { id: string; status: "ready" | "soon"; title: Pair; lead: Pair; intro: Pair; first: string; next: string[]; mcp?: string[] };
export type HowTo = { source: string; steps: Pair[]; commands?: string[]; /** An address to paste, for an assistant with no command. */ address?: string };
export type HowToTable = Partial<Record<ClientId, HowTo>>;

const raise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const NEED_ICON = { documents: <FileText />, design: <Palette />, writing: <PenLine />, code: <Code2 />, data: <Database /> } as const;

/** A grey card of the sheets: its pictogram on a round, a headline, a sentence, then a link (or « Bientôt »). */
function GuideCard({ icon, palette = "sky", title, children, action }: { icon: ReactNode; palette?: "sky" | "mint" | "butter"; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <li className={styles.adviceCard}>
      <span className={styles.adviceIcon} data-palette={palette} aria-hidden="true">{icon}</span>
      <p className={styles.adviceTitle}>{title}</p>
      <p className={styles.text}>{children}</p>
      {action}
    </li>
  );
}

/** « Comment en ajouter un »: tabs by assistant, the real steps the vendors write, and the command when there is one. */
function HowToAdd({ howto, lang }: { howto: HowToTable; lang: Lang }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const clients = (["claude", "chatgpt", "claude-code", "codex"] as ClientId[]).filter((client) => howto[client]);
  const [current, setCurrent] = useState<ClientId | undefined>(clients[0]);
  const how = current ? howto[current] : undefined;
  if (!current || !how) return null;
  return <>
    <Tabs label={t("Où utilises-tu l'IA ?", "Where do you use AI?")} value={current} onChange={setCurrent} panelId="skills-howto"
      tabs={clients.map((client) => ({ value: client, label: clientLabel(client, lang), icon: <ClientMark client={client} size={20} /> }))} />
    <div id="skills-howto" role="tabpanel" className={styles.plugPanel}>
      <ol className={styles.steps}>
        {how.steps.map((step, index) => (
          <li key={step.fr} className={styles.stepCard}>
            <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
            <p className={styles.reading}>{raise(say(lang, step))}</p>
          </li>
        ))}
      </ol>
      {how.address && <CopyBlock value={how.address} type="url" lang={lang} label={t("Copier l'adresse", "Copy the address")} />}
      {(how.commands ?? []).map((command) => <CopyBlock key={command} value={command} type="command" lang={lang} label={t("Copier la commande", "Copy the command")} />)}
      <p className={styles.meta}><a className={linkClass()} href={how.source} target="_blank" rel="noopener noreferrer">{t(`La page de ${CLIENTS[current].name.fr}`, `${CLIENTS[current].name.en}'s page`)}<ArrowUpRight aria-hidden="true" /></a></p>
    </div>
  </>;
}

/**
 * « Les outils IA, en clair » (/agents/start): the words a freelancer meets around AI assistants, in four groups,
 * each with an example and when to use it; then skill or connector, where to start, the questions, the sources.
 */
export function AiToolsGuideView({ lang, link, reportHref }: { lang: Lang; link: GuideLink; reportHref: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const PALETTE = ["sky", "mint", "butter", "coral"] as const;
  const ICONS: Record<string, ReactNode> = { assistant: <MessageSquare />, memory: <UserRound />, projects: <Briefcase />, connectors: <Plug />, apps: <BarChart3 />, skills: <FileText />, plugins: <Rocket />, browser: <Globe />, agents: <Workflow />, automations: <GitCompare />, api: <Code2 />, coding: <PenLine />, sdk: <Workflow />, "own-mcp": <Database /> };
  return (
    <div className={styles.sheet} data-agent-sheet="ai-tools-guide">
      <Chapters>
        <Chapter chapter="head" as="header" width="wide">
          <div className={styles.hubHero} data-slab="">
            <span className={styles.hubHeroLight} aria-hidden="true" />
            <h1 className={styles.hubTitleBig}>{t("Les outils IA, en clair", "AI tools, plainly")}</h1>
            <p className={styles.hubSub}>{t("Assistant, connecteur, skill, agent : les mots qu'on croise partout. Ce que chacun fait, avec un exemple de freelance.", "Assistant, connector, skill, agent: the words you meet everywhere. What each one does, with a freelance example.")}</p>
          </div>
        </Chapter>

        {AI_TOOLS_GROUPS.map((group) => (
          <Chapter key={group.id} id={group.id} chapter={group.id} width="wide" title={say(lang, group.title)} lead={say(lang, group.lead)}>
            <div className={styles.glossary}>
              {group.concepts.map((concept) => (
                <section key={concept.id} id={concept.id} className={styles.glossaryEntry} aria-labelledby={`${concept.id}-title`}>
                  <h3 id={`${concept.id}-title`} className={styles.glossaryTitle}>
                    <span className={styles.glossaryIcon} aria-hidden="true">{cloneElement((ICONS[concept.id] ?? <FileText />) as ReactElement<{ size?: number }>, { size: 20 })}</span>
                    {say(lang, concept.name)}
                  </h3>
                  <div className={styles.glossaryBody}>
                    <p className={styles.glossaryLead}>{say(lang, concept.what)}</p>
                    <p className={styles.reading}>{say(lang, concept.example)}</p>
                    <dl className={styles.glossaryFacts}>
                      <dt className={styles.glossaryTag}>{t("Utile", "Useful")}</dt><dd>{say(lang, concept.when)}</dd>
                      {concept.news && <><dt className={styles.glossaryTag} data-tag="new">{t("Nouveau", "New")}</dt><dd>{say(lang, concept.news)}</dd></>}
                      {concept.watch && <><dt className={styles.glossaryTag} data-tag="watch">{t("Attention", "Watch out")}</dt><dd>{say(lang, concept.watch)}</dd></>}
                      {concept.names && <><dt className={styles.glossaryTag}>{t("Ses noms", "Its names")}</dt><dd>{say(lang, concept.names)}</dd></>}
                    </dl>
                    {concept.link && <p className={styles.glossaryLink}>{link(concept.link.to, linkClass(), <>{say(lang, concept.link.label)}<LinkArrow shown /></>)}</p>}
                  </div>
                </section>
              ))}
            </div>
          </Chapter>
        ))}

        <Chapter id="names" chapter="names" width="wide" title={t("Qui appelle ça comment ?", "Who calls it what?")}
          lead={t("La même idée porte un nom différent chez chaque assistant.", "The same idea has a different name in each assistant.")}>
          <CompareTable headLabel={t("L'idée", "The idea") as string}
            columns={[{ key: "claude", label: "Claude" }, { key: "chatgpt", label: "ChatGPT" }, { key: "gemini", label: "Gemini" }, { key: "copilot", label: "Copilot" }]}
            rows={AI_TOOLS_NAMES.map((row) => ({ key: row.idea.en, head: say(lang, row.idea), cells: { claude: say(lang, row.claude), chatgpt: say(lang, row.chatgpt), gemini: say(lang, row.gemini), copilot: say(lang, row.copilot) } }))} />
        </Chapter>

        <Chapter id="changes" chapter="changes" width="wide" title={t("Ce qui a changé en 2026", "What changed in 2026")}
          lead={t("Les noms et les menus bougent vite. Voici les sept changements qui comptent, dans l'ordre.", "Names and menus move fast. Here are the seven changes that matter, in order.")}>
          <ol className={styles.timeline}>
            {[...AI_TOOLS_CHANGES].reverse().map((change) => (
              <li key={change.date.en} className={styles.timelineItem}>
                <span className={styles.timelineDate}>{say(lang, change.date)}</span>
                <p className={styles.timelineText}>{say(lang, change.text)}</p>
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter id="compare" chapter="compare" width="wide" title={t("Connecteur ou skill ?", "Connector or skill?")}
          lead={t("Les deux mots qu'on confond le plus. L'un ouvre la porte d'un outil, l'autre apprend une méthode.", "The two words most often mixed up. One opens the door to a tool, the other teaches a method.")}>
          <AgentsCompare lang={lang} columns={agentsCompare(lang)} marks={{ mcp: <Plug />, skill: <SkillMark square size={32} icon={<FileText size={20} />} /> }} />
        </Chapter>

        <Chapter id="start" chapter="start" width="wide" title={t("Par où commencer ?", "Where to start?")}
          lead={t("Quatre étapes, dans l'ordre. Une par semaine suffit.", "Four steps, in order. One a week is enough.")}>
          <ol className={styles.hubCards}>
            {AI_TOOLS_STEPS.map((step, index) => (
              <li key={index} className={styles.hubCard}>
                <SkillMark icon={<span className={styles.guideStepNumber} aria-hidden="true">{index + 1}</span>} palette={PALETTE[index % PALETTE.length]} />
                <h3 className={`${styles.hubCardTitle} ${styles.guideH3}`}>{say(lang, step.title)}</h3>
                <p className={styles.hubCardText}>{say(lang, step.text)}</p>
                {step.link && <p className={styles.hubCardText}>{link(step.link.to, linkClass(), <>{say(lang, step.link.label)}<LinkArrow shown /></>)}</p>}
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter id="faq" chapter="faq" width="wide" title={t("Les questions qu'on se pose", "The questions people ask")}>
          {AI_TOOLS_FAQ.map((item) => <Fold key={item.q.fr} label={say(lang, item.q)}><p className={styles.reading}>{say(lang, item.a)}</p></Fold>)}
        </Chapter>

        <Chapter chapter="annex" tone="notes" width="wide">
          <Sources lang={lang} reportHref={reportHref} groups={[{ title: t("Sources des éditeurs, vérifiées le 3 décembre 2026", "Vendors' sources, checked on 3 December 2026"), links: AI_TOOLS_SOURCES.map((source) => ({ label: say(lang, source.label), url: source.url })) }]} />
        </Chapter>
      </Chapters>
    </div>
  );
}

/** « ToolTrim dans ton assistant » (/agents/connect, 26/12/2026): plug our own MCP server in, what to ask, what comes back, the questions. */
export function ConnectView({ lang, reportHref }: { lang: Lang; reportHref: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const LOOK = { verdict: { icon: <ClipboardCheck />, palette: "sky" }, situations: { icon: <Briefcase />, palette: "mint" }, pitfalls: { icon: <ShieldCheck />, palette: "butter" } } as const;
  return (
    <div className={styles.sheet} data-agent-sheet="connect">
      <Chapters>
        <Chapter chapter="head" as="header" width="wide">
          <div className={styles.hubHero} data-slab="">
            <span className={styles.hubHeroLight} aria-hidden="true" />
            <h1 className={styles.hubTitleBig}>{t("ToolTrim dans ton assistant", "ToolTrim in your assistant")}</h1>
            <p className={styles.hubSub}>{t("Demande à Claude ou ChatGPT quel outil choisir. Il répond avec nos avis, nos prix datés et nos pièges sourcés.", "Ask Claude or ChatGPT which tool to pick. It answers with our verdicts, our dated prices and our sourced pitfalls.")}</p>
          </div>
        </Chapter>
        <Chapter id="line" chapter="line" width="wide" title={t("Une ligne à coller", "One line to paste")} lead={t("Claude Code et Codex l'ajoutent avec ton accord. Claude et ChatGPT te guident pas à pas.", "Claude Code and Codex add it once you agree. Claude and ChatGPT guide you step by step.")}>
          <Prompt text={lang === "en" ? CONNECT_LINE.en : CONNECT_LINE.fr} lang={lang} size="lead" />
          <p className={styles.meta}><a className={linkClass()} href={`/${lang}/agents/connect.md`}>{t("Lire ce que ton assistant va lire", "Read what your assistant will read")}</a></p>
        </Chapter>
        <Chapter id="add" chapter="add" width="wide" title={t("Où utilises-tu l'IA ?", "Where do you use AI?")} lead={t("Tu préfères le faire toi-même ? Une adresse à coller, une seule fois.", "Rather do it yourself? One address to paste, just once.")}>
          <HowToAdd howto={CONNECT_HOWTO} lang={lang} />
        </Chapter>
        <Chapter id="ask" chapter="ask" width="wide" title={t("Que lui demander ?", "What to ask it?")} lead={t("Copie une demande, puis remplace l'outil par le tien.", "Copy a request, then swap in your own tool.")}>
          <ul className={styles.hubCards}>{CONNECT_ASKS.map((ask) => <li key={ask.en}><Prompt text={lang === "en" ? ask.en : ask.fr} lang={lang} /></li>)}</ul>
        </Chapter>
        <Chapter id="gets" chapter="gets" width="wide" title={t("Ce que tu reçois", "What you get back")}>
          <ul className={styles.steps}>{CONNECT_GETS.map((item) => <GuideCard key={item.id} icon={LOOK[item.id].icon} palette={LOOK[item.id].palette} title={say(lang, item.title)}>{say(lang, item.text)}</GuideCard>)}</ul>
        </Chapter>
        <Chapter id="faq" chapter="faq" width="wide" title={t("Avant de le brancher", "Before you plug it in")}>
          {CONNECT_FAQ.map((item) => <Fold key={item.q.fr} label={say(lang, item.q)}><p className={styles.reading}>{say(lang, item.a)}</p></Fold>)}
        </Chapter>
        <Chapter chapter="annex" tone="notes" width="wide">
          <Sources lang={lang} reportHref={reportHref} groups={[{ title: t("Sources des éditeurs, vérifiées le 26 décembre 2026", "Vendors' sources, checked on 26 December 2026"), links: CONNECT_SOURCES.map((source) => ({ label: say(lang, source.label), url: source.url })) }]} />
        </Chapter>
      </Chapters>
    </div>
  );
}

export function SkillNeedView({ lang, need, skills, link, reportHref }: { lang: Lang; need: GuideNeed; skills: SkillSheet[]; link: GuideLink; reportHref: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const sources = [...new Map(skills.flatMap((skill) => [...skill.sources, ...(skill.advice?.sources ?? [])]).map((x) => [x.url, x])).values()];
  return (
    <div className={styles.sheet} data-agent-sheet="skills-need">
      <Chapters>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{say(lang, need.title)}</h1>
          <p className={styles.lead}>{say(lang, need.intro ?? need.lead)}</p>
          <p className={styles.trust}>{t(`${skills.length} skills officiels, lus à la source`, `${skills.length} official skills, read at the source`)}</p>
        </Chapter>
        {skills.filter((skill) => skill.advice).map((skill) => (
          <Chapter key={skill.slug} chapter="skill" width="wide" title={skillTitle(skill, lang)}>
            <div className={styles.view}>
              <SkillBrief advice={skill.advice!} lang={lang} />
              <SkillCues skill={skill} lang={lang} />
              <section className={styles.adviceGroup} aria-label={t("Comment l'avoir", "How to get it")}>
                <h3 className={styles.adviceHead}>{t("Comment l'avoir", "How to get it")}</h3>
                <SkillPlug skill={skill} advice={skill.advice!} lang={lang} />
              </section>
              <section className={styles.adviceGroup}>
                <h3 className={styles.adviceHead}>{t("L'avis d'un free", "A freelancer's view")}</h3>
                <p className={styles.reading}>{raise(say(lang, skill.advice!.verdict))}</p>
                <p className={styles.reading}>{link(`/skills/${skill.slug}`, linkClass(), <>{t("La fiche complète", "The full sheet")}<LinkArrow shown /></>)}</p>
              </section>
            </div>
          </Chapter>
        ))}
        <Chapter chapter="annex" tone="notes" width="wide">
          <Sources lang={lang} reportHref={reportHref} groups={[{ title: t("Pages des éditeurs", "Vendors' pages"), links: pageTitles(sources, lang) }]} />
        </Chapter>
      </Chapters>
    </div>
  );
}

export function SkillVendorView({ lang, vendor, skills, link }: { lang: Lang; vendor: GuideVendor; skills: SkillSheet[]; link: GuideLink }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const by = new Map(skills.map((skill) => [skill.slug, skill]));
  const total = vendor.groups.reduce((n, group) => n + group.skills.length, 0);
  return (
    <div className={styles.sheet} data-agent-sheet="skills-vendor">
      <Chapters>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{say(lang, vendor.title)}</h1>
          <p className={styles.lead}>{say(lang, vendor.tagline)}</p>
          <p className={styles.reading}>{say(lang, vendor.intro)}</p>
          <p className={styles.trust}>{t(`${total} skills officiels de ${vendor.publisher}`, `${total} official skills from ${vendor.publisher}`)}</p>
        </Chapter>
        {vendor.groups.filter((group) => !group.code).map((group) => (
          <Chapter key={group.id} chapter="group" width="wide" title={say(lang, group.title)} lead={say(lang, group.lead)}>
            <ul className={styles.adviceCards}>
              {group.skills.map((slug) => by.get(slug)).filter((skill): skill is SkillSheet => !!skill).map((skill) => (
                <GuideCard key={skill.slug} icon={<FileText />} palette="sky" title={skillTitle(skill, lang)}
                  action={link(`/skills/${skill.slug}`, linkClass(), <>{t("Voir le skill", "See the skill")}<LinkArrow shown /></>)}>
                  {raise(say(lang, skill.summary))}
                  <span className={styles.meta}> {skillCues(skill, lang).filter((cue) => cue.id !== "risk").map((cue) => cue.value).join(" · ")}</span>
                </GuideCard>
              ))}
            </ul>
          </Chapter>
        ))}
        <Chapter chapter="dev" width="wide" title={t("Pour développeurs", "For developers")}
          lead={t("Le reste du catalogue Webflow demande de programmer. Il est là si tu travailles avec un développeur.", "The rest of Webflow's catalogue takes programming. It is here if you work with a developer.")}>
          <ul className={styles.sentences}>
            {vendor.groups.filter((group) => group.code).flatMap((group) => group.skills).map((slug) => by.get(slug)).filter((skill): skill is SkillSheet => !!skill).map((skill) => (
              <li key={skill.slug} className={styles.reading}>{link(`/skills/${skill.slug}`, linkClass(), <>{skillTitle(skill, lang)}</>)}{t(" : ", ": ")}{say(lang, skill.summary)}</li>
            ))}
          </ul>
        </Chapter>
      </Chapters>
    </div>
  );
}

export function SkillKitView({ lang, kit, first, next, link, reportHref, mcpBlock }: { lang: Lang; kit: GuideKit; first: SkillSheet; next: SkillSheet[]; link: GuideLink; reportHref: string; /** The trade's MCP servers, in a block of their own (the page gives the catalogue's cards). */ mcpBlock?: ReactNode }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const all = [first, ...next];
  const sources = [...new Map(all.flatMap((skill) => [...skill.sources, ...(skill.advice?.sources ?? [])]).map((x) => [x.url, x])).values()];
  const advice = first.advice!;
  return (
    <div className={styles.sheet} data-agent-sheet="skills-kit">
      <Chapters>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{say(lang, kit.title)}</h1>
          <p className={styles.lead}>{say(lang, kit.lead)}</p>
          <p className={styles.reading}>{say(lang, kit.intro)}</p>
        </Chapter>
        <Chapter chapter="first" width="wide" title={t(`Le premier skill à installer : ${skillTitle(first, lang)}`, `The first skill to install: ${skillTitle(first, lang)}`)}>
          <div className={styles.view}>
            <SkillBrief advice={advice} lang={lang} />
            <SkillCues skill={first} lang={lang} />
            <section className={styles.adviceGroup} aria-label={t("Comment l'avoir", "How to get it")}>
              <h3 className={styles.adviceHead}>{t("Comment l'avoir", "How to get it")}</h3>
              <SkillPlug skill={first} advice={advice} lang={lang} />
            </section>
            <section className={styles.adviceGroup}>
              <h3 className={styles.adviceHead}>{t("L'avis d'un free", "A freelancer's view")}</h3>
              <p className={styles.reading}>{raise(say(lang, advice.verdict))}</p>
              <p className={styles.reading}>{link(`/skills/${first.slug}`, linkClass(), <>{t("La fiche complète", "The full sheet")}<LinkArrow shown /></>)}</p>
            </section>
          </div>
        </Chapter>
        {next.length > 0 && (
          <Chapter chapter="next" width="wide" title={t("Pour la suite", "For later")} lead={t("Quand le premier fait partie de tes habitudes, pas avant.", "Once the first is part of your routine, not before.")}>
            <ul className={styles.adviceCards}>
              {next.map((skill) => (
                <GuideCard key={skill.slug} icon={<FileText />} palette="sky" title={skillTitle(skill, lang)}
                  action={link(`/skills/${skill.slug}`, linkClass(), <>{t("Voir le skill", "See the skill")}<LinkArrow shown /></>)}>
                  {raise(say(lang, skill.advice?.tagline ?? skill.summary))}
                  <span className={styles.meta}> {skillCues(skill, lang).filter((cue) => cue.id !== "risk").map((cue) => cue.value).join(" · ")}</span>
                </GuideCard>
              ))}
            </ul>
          </Chapter>
        )}
        {mcpBlock && <Chapter chapter="mcp" width="wide" title={t("Serveurs MCP utiles", "Useful MCP servers")}>{mcpBlock}</Chapter>}
        <Chapter chapter="annex" tone="notes" width="wide">
          <Sources lang={lang} reportHref={reportHref} groups={[{ title: t("Pages des éditeurs", "Vendors' pages"), links: pageTitles(sources, lang) }]} />
        </Chapter>
      </Chapters>
    </div>
  );
}


export type HubCategory = { id: string; title: Pair; lead: Pair; count: number; /** Some of its skills sit behind the developers filter: the link opens the list with it on. */ dev?: boolean };

/** « 1 skill », « 3 skills »: the plural agrees. */
const skillCount = (n: number) => `${n} skill${n === 1 ? "" : "s"}`;

/**
 * The hub as a home page (R4): a two-column hero (the total in the line, the search, six tasks, a developer's line; a pencil
 * scene on the right), a three-step band, the recommended skills on equal cards, the tasks as tiles, one solid security
 * band, a foot line. Blocks sit 96 apart; a section title is 21 with its link at the right, 24 above its content.
 */

export function SkillsHubView({ lang, categories, link, onSearch, command, shareHref, recommended }: {
  lang: Lang; categories: HubCategory[]; link: GuideLink; onSearch: (query: string) => void;
  command: string; shareHref: string;
  /** The recommended skills as the section's own cards (built by the page: the same card as /agents). */
  recommended?: ReactNode;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const PALETTE = ["sky", "mint", "butter", "coral"] as const;
  // One pencil scene per category, taken from the sheets' existing scenes (none is drawn for this).
  const CAT_SCENE: Record<string, SceneId> = { documents: "canva-deck", data: "airtable-table", writing: "notion-meeting", design: "canva-post", web: "ga-live", invoices: "stripe-invoice", automation: "make-scenarios" };
  const CAT_ICON: Record<string, ReactNode> = { documents: <FileText />, data: <BarChart3 />, writing: <PenLine />, design: <Palette />, web: <Globe />, invoices: <Receipt />, automation: <Workflow /> };
  const arrow = (to: string, label: string) => link(to, linkClass(), <>{label}<LinkArrow shown /></>);
  // The way in, as on the directories' home: four equal cards, each one a page of ours.
  const start: { icon: ReactNode; title: string; text: string; to: string }[] = [
    { icon: <HelpCircle />, title: t("C'est quoi un skill ?", "What is a skill?"), text: t("Ce que c'est, et ce que ça change pour toi.", "What it is, and what it changes for you."), to: "/agents/start#skills" },
    { icon: <GitCompare />, title: t("Skill ou serveur MCP ?", "Skill or MCP server?"), text: t("MCP : l'accès à un outil. Skill : une méthode.", "MCP: access to a tool. Skill: a method."), to: "/agents#agents-compare-title" },
    { icon: <Rocket />, title: t("Ton premier skill en 2 min", "Your first skill in 2 min"), text: t("Un document Word, pas à pas.", "A Word document, step by step."), to: "/skills/docx#docx-install-card" },
    { icon: <ShieldCheck />, title: t("Est-ce sûr ?", "Is it safe?"), text: t("Trois niveaux, lus avant d'être montrés.", "Three levels, read before they are shown."), to: "/skills/docx#analyse" },
  ];
  return (
    <div className={styles.sheet} data-agent-sheet="skills-hub">
      <Chapters>
        <Chapter chapter="head" as="header" width="wide">
          <div className={styles.hubHero} data-slab="">
            <span className={styles.hubHeroLight} data-tone="skills" aria-hidden="true" />
            <h1 className={styles.hubTitleBig}>{t("Les skills", "Skills")}</h1>
            <p className={styles.hubSub}>{t("Des skills pour que ton IA fasse mieux tes devis, tes comptes rendus et tes présentations.", "Skills so your AI does your quotes, your reports and your decks better.")}</p>
            <form className={styles.hubSearch} role="search" onSubmit={(event) => { event.preventDefault(); onSearch(query.trim()); }}>
              <Search className={styles.hubSearchIcon} aria-hidden="true" />
              <input className={styles.hubSearchField} type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("Chercher un skill", "Search for a skill")} placeholder={t("Devis, facture…", "Quote, invoice…")} />
              <SearchClear value={query} onClear={() => setQuery("")} label={t("Effacer la recherche", "Clear the search")} />
              <button type="submit" className={styles.hubSearchGo}>{t("Chercher", "Search")}</button>
            </form>
            <div className={styles.hubTry}>
              <span className={styles.hubLabel}>{t("Essaie :", "Try:")}</span>
              <ul className={styles.chips} aria-label={t("Essayer", "Try")}>{TRY_CHIPS.slice(0, 6).map((item) => <li key={item.qFr}>{link(`/skills/all?q=${encodeURIComponent(lang === "en" ? item.qEn : item.qFr)}`, styles.chipLink, lang === "en" ? item.en : item.fr)}</li>)}</ul>
            </div>
            <div className={styles.hubActions}>
              {link("/skills/all", buttonAttrs("primary").className, <>{t("Voir tous les skills", "Browse all skills")}<LinkArrow shown /></>, buttonAttrs("primary"))}
            </div>
            <div className={styles.hubInstall}>
              <span className={styles.hubNote}>{t("Dans un terminal, pour les développeurs", "From a terminal, for developers")}</span>
              <span className={styles.hubInstallRow}>
                <code className={styles.devCode} tabIndex={0}><span data-mono aria-hidden="true">$ </span>{command}</code>
                <IconButton tone="grey" size={32} icon={copied ? <Check /> : <Copy />} label={copied ? t("Copié", "Copied") : t("Copier la commande", "Copy the command")} onClick={() => { void navigator.clipboard?.writeText(command).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }).catch(() => undefined); }} />
              </span>
            </div>
          </div>
        </Chapter>

        {recommended && (
          <Chapter chapter="recommended" width="wide">
            <div className={styles.hubHeadRow}>
              <h2 className={styles.hubTitle}>{t("Recommandés pour commencer", "Recommended to start")}</h2>
              {arrow("/skills/all", t("Tout voir", "See all"))}
            </div>
            {recommended}
          </Chapter>
        )}

        <Chapter chapter="security" width="wide">
          <p className={styles.hubTrust}>
            <ShieldCheck className={styles.hubTrustMark} size={20} strokeWidth={1.5} aria-hidden="true" />
            <span>{t("Les skills recommandés sont analysés : ce qu'ils lancent, s'ils appellent internet, leur licence. ", "Recommended skills are analysed: what they run, whether they call the internet, their licence. ")}{link("/skills/docx#analyse", linkClass(), <>{t("Notre méthode d'analyse", "How we analyse")}<LinkArrow shown /></>)}</span>
          </p>
        </Chapter>

        <Chapter chapter="how" width="wide">
          <div className={styles.hubHeadRow}>
            <h2 className={styles.hubTitle}>{t("Nouveau avec les skills ?", "New to skills?")}</h2>
          </div>
          <ul className={styles.hubCards}>
            {start.map((card, index) => (
              <li key={card.to} className={styles.hubCard}>
                <SkillMark icon={card.icon} palette={PALETTE[index % PALETTE.length]} />
                <h3 className={styles.hubCardTitle}>{link(card.to, styles.hubCardLink, card.title)}</h3>
                <p className={styles.hubCardText}>{card.text}</p>
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="categories" width="wide">
          <div className={styles.hubHeadRow}>
            <h2 className={styles.hubTitle}>{t("Parcourir par catégorie", "Browse by category")}</h2>
            {arrow("/skills/all", t("Tout voir", "See all"))}
          </div>
          <ul className={styles.hubCats}>
            {categories.map((cat, index) => (
              <li key={cat.id}>{link(`/skills/all?category=${cat.id}${cat.dev ? "&dev=1" : ""}`, styles.hubCat, <>
                {CAT_SCENE[cat.id] ? <SituationArt scene={CAT_SCENE[cat.id]} height={80} /> : <SkillMark size={32} icon={CAT_ICON[cat.id] ?? <FileText />} palette={PALETTE[index % PALETTE.length]} />}
                <span className={styles.hubCatName}>{say(lang, cat.title)}<sup className={styles.hubCatCount} aria-label={skillCount(cat.count)}>{cat.count}</sup></span>
              </>)}</li>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="share" width="wide">
          <div className={styles.hubEnd}>
            <div className={styles.hubEndCol}>
              <h2 className={styles.hubTitleSmall}>{t("Tu as un skill à partager ?", "Have a skill to share?")}</h2>
              <p className={styles.reading}>{t("Propose-le : chaque proposition est relue avant d'être publiée.", "Suggest it: every submission is read before it is published.")}</p>
              <p className={styles.hubEndAction}>{link(shareHref, buttonAttrs("primary").className, t("Proposer un skill", "Submit a skill"), buttonAttrs("primary"))}</p>
            </div>
            <div className={styles.hubEndCol}>
              <h2 className={styles.hubTitleSmall}>{t("Une erreur sur une fiche ?", "A mistake on a sheet?")}</h2>
              <p className={styles.reading}>{t("Dis-le-nous : on vérifie et on corrige la fiche.", "Tell us: we check and fix the sheet.")}</p>
              <p className={styles.hubEndAction}>{link(`/contact?subject=${encodeURIComponent(lang === "en" ? "A mistake on a skill sheet" : "Erreur sur une fiche skill")}`, buttonAttrs("secondary").className, t("Signaler une erreur", "Report a mistake"), buttonAttrs("secondary"))}</p>
            </div>
          </div>
        </Chapter>
      </Chapters>
    </div>
  );
}

/**
 * The MCP hub (R4, lot 6), the skills hub's sibling: a centred hero with a search and tool names to try, the recommended
 * servers on the section's card, one security line, four ways in, the categories drawn in pencil, then the page's own
 * content (the comparison table). Same blocks, same rhythm (96 between them).
 */
export type McpShelf = { id: string; title: string; count: number; scene: SceneId };
export function McpHubView({ lang, link, shelves, query, onQuery, onSearch, recommended, compare }: {
  lang: Lang; link: GuideLink; shelves: McpShelf[]; query: string; onQuery: (query: string) => void; onSearch: (query: string) => void;
  recommended?: ReactNode;
  /** The comparison: its title, a one-line legend, the table and the folded questions. */
  compare?: { title: string; legend: string; table: ReactNode; faq: ReactNode };
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const PALETTE = ["sky", "mint", "butter", "coral"] as const;
  const arrow = (to: string, label: string) => link(to, linkClass(), <>{label}<LinkArrow shown /></>);
  const start: { icon: ReactNode; title: string; text: string; to: string }[] = [
    { icon: <HelpCircle />, title: t("C'est quoi un serveur MCP ?", "What is an MCP server?"), text: t("Une connexion : ton assistant travaille dans ton outil.", "A connection: your assistant works inside your tool."), to: "/agents/start#connectors" },
    { icon: <GitCompare />, title: t("Serveur MCP ou skill ?", "MCP server or skill?"), text: t("MCP : l'accès à un outil. Skill : une méthode.", "MCP: access to a tool. Skill: a method."), to: "/agents#agents-compare-title" },
    { icon: <Rocket />, title: t("Ton premier branchement en 2 min", "Your first connection in 2 min"), text: t("Notion, en lecture seule pour commencer.", "Notion, read-only to start."), to: "/mcp/notion-mcp#notion-mcp-brancher" },
    { icon: <ShieldCheck />, title: t("Qu'est-ce que je laisse faire ?", "What do I let it do?"), text: t("Lire, modifier, supprimer : tu choisis.", "Read, change, delete: you choose."), to: "/mcp/notion-mcp#control" },
  ];
  return (
    <div className={styles.sheet} data-agent-sheet="mcp-hub">
      <Chapters>
        <Chapter chapter="head" as="header" width="wide">
          <div className={styles.hubHero} data-slab="">
            <span className={styles.hubHeroLight} aria-hidden="true" />
            <h1 className={styles.hubTitleBig}>{t("Serveurs MCP", "MCP servers")}</h1>
            <p className={styles.hubSub}>{t("Branche ton IA à tes outils : Notion, Stripe, Canva…", "Plug your AI into your tools: Notion, Stripe, Canva…")}</p>
            <form className={styles.hubSearch} role="search" onSubmit={(event) => { event.preventDefault(); onSearch(query.trim()); }}>
              <Search className={styles.hubSearchIcon} aria-hidden="true" />
              <input className={styles.hubSearchField} type="search" value={query} onChange={(event) => onQuery(event.target.value)} aria-label={t("Chercher un serveur", "Search for a server")} placeholder={t("Notion, Stripe, Canva…", "Notion, Stripe, Canva…")} />
              <SearchClear value={query} onClear={() => onQuery("")} label={t("Effacer la recherche", "Clear the search")} />
              <button type="submit" className={styles.hubSearchGo}>{t("Chercher", "Search")}</button>
            </form>
            <div className={styles.hubTry}>
              <span className={styles.hubLabel}>{t("Essaie :", "Try:")}</span>
              <ul className={styles.chips} aria-label={t("Essayer", "Try")}>{MCP_TRY_CHIPS.map((item) => <li key={item.qFr}>{link(`/mcp/all?q=${encodeURIComponent(lang === "en" ? item.qEn : item.qFr)}`, styles.chipLink, lang === "en" ? item.en : item.fr)}</li>)}</ul>
            </div>
          </div>
        </Chapter>

        {recommended && (
          <Chapter chapter="recommended" width="wide">
            <div className={styles.hubHeadRow}>
              <h2 className={styles.hubTitle}>{t("Recommandés pour commencer", "Recommended to start")}</h2>
              {arrow("/agents", t("Tout voir", "See all"))}
            </div>
            {recommended}
          </Chapter>
        )}

        <Chapter chapter="security" width="wide">
          <p className={styles.hubTrust}>
            <ShieldCheck className={styles.hubTrustMark} size={20} strokeWidth={1.5} aria-hidden="true" />
            <span>{t("Chaque serveur est vérifié dans la doc de l'éditeur : ce qu'il lit, modifie ou supprime.", "Every server is checked against the vendor's docs: what it reads, changes or deletes.")}</span>
          </p>
        </Chapter>

        <Chapter chapter="how" width="wide">
          <div className={styles.hubHeadRow}><h2 className={styles.hubTitle}>{t("Nouveau avec les MCP ?", "New to MCP?")}</h2></div>
          <ul className={styles.hubCards}>
            {start.map((card, index) => (
              <li key={card.to} className={styles.hubCard}>
                <SkillMark icon={card.icon} palette={PALETTE[index % PALETTE.length]} />
                <h3 className={styles.hubCardTitle}>{link(card.to, styles.hubCardLink, card.title)}</h3>
                <p className={styles.hubCardText}>{card.text}</p>
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="categories" width="wide">
          <div className={styles.hubHeadRow}>
            <h2 className={styles.hubTitle}>{t("Parcourir par catégorie", "Browse by category")}</h2>
            {arrow("/agents", t("Tout voir", "See all"))}
          </div>
          <ul className={styles.hubCats}>
            {shelves.map((shelf) => (
              <li key={shelf.id}>{link(`/agents?rayon=${encodeURIComponent(shelf.id)}`, styles.hubCat, <>
                <SituationArt scene={shelf.scene} height={80} />
                <span className={styles.hubCatName}>{shelf.title}<sup className={styles.hubCatCount} aria-label={`${shelf.count} ${lang === "en" ? "servers" : "serveurs"}`}>{shelf.count}</sup></span>
              </>)}</li>
            ))}
          </ul>
        </Chapter>
        {compare && (
          <Chapter chapter="compare" id="mcp-compare-title" width="wide">
            <div className={styles.compareBlock}>
              <h2 className={styles.hubTitle}>{compare.title}</h2>
              <p className={styles.compareLegend}>{compare.legend}</p>
              {compare.table}
              <div className={styles.compareFaq}>{compare.faq}</div>
            </div>
          </Chapter>
        )}
      </Chapters>
    </div>
  );
}

/** « D'autres serveurs MCP » or « D'autres skills » at the foot of a sheet: a title, « Tout voir → », three of the section's cards. */
export function MoreSheets({ lang, title, cards, link, to }: { lang: Lang; title: string; cards: AgentCardData[]; link: GuideLink; to: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  if (!cards.length) return null;
  return (
    <section aria-label={title} className={styles.moreSheets}>
      <div className={styles.hubHeadRow}>
        <h2 className={styles.hubTitle}>{title}</h2>
        {link(to, linkClass(), <>{t("Tout voir", "See all")}<LinkArrow shown /></>)}
      </div>
      <AgentCards lang={lang} variant="refined" link={link} cards={cards} />
    </section>
  );
}

/** A row of assistants' marks, with the names on hover. */
export function MarkRow({ clients, title }: { clients: ClientId[]; title: string }) {
  return <span className={styles.markRow} title={title} role="img" aria-label={title}>{clients.map((client) => <ClientMark key={client} client={client} size={20} />)}</span>;
}

export type ListSkill = { slug: string; name: string; display_name?: Pair; publisher: string; category: string | null; summary: Pair; agents: string[]; everyone?: boolean; listed?: boolean; safety?: SafetyLevel; for?: Pair; recommended?: boolean; checked_on?: string; installless?: boolean; works_with?: string[] };
export type ListCategory = { id: string; title: Pair; skills: string[]; legacy: string[] };

const worksWith = (skill: ListSkill) => {
  const set = new Set<string>(skill.works_with ?? []);
  for (const agent of skill.agents) {
    const a = agent.toLowerCase();
    if (a === "any") { set.add("claude_web"); set.add("chatgpt"); set.add("code_tool"); }
    if (a === "claude") set.add("claude_web");
    if (a === "chatgpt") set.add("chatgpt");
    if (["claude-code", "codex", "cursor"].includes(a)) set.add("code_tool");
  }
  return set;
};
const WORKS_LABEL: Record<string, [string, string]> = { claude_web: ["Claude.ai", "Claude.ai"], code_tool: ["Claude Code", "Claude Code"], chatgpt: ["ChatGPT", "ChatGPT"] };

/** The list on the directories' category page: filters on the left (a drawer on a phone), ToolTrim's sort, cards with the security level. */
export function SkillsListView({ lang, skills, categories, params, setParam, clear, link, cardOf }: {
  /** The page's card builder: the results are then the section's own skill cards (the same as /agents). */
  cardOf?: (skill: ListSkill) => AgentCardData;
  lang: Lang; skills: ListSkill[]; categories: ListCategory[]; params: URLSearchParams; setParam: (key: string, value: string) => void; clear: () => void; link: GuideLink;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [open, setOpen] = useState(false);
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const works = params.get("works") ?? "";
  const level = params.get("niveau") ?? "";
  const withDev = params.get("dev") === "1";
  const sort = params.get("sort") ?? "recommended";
  const cat = categories.find((c) => c.id === category);
  type Filters = { cat: string; works: string; level: string };
  const passes = (skill: ListSkill, f: Filters) => {
    if (q && !matchesSkill(q, skill, categories.filter((x) => x.skills.includes(skill.slug) || (skill.category !== null && x.legacy.includes(skill.category))).map((x) => x.title))) return false;
    const c = categories.find((x) => x.id === f.cat);
    if (c && !(c.skills.includes(skill.slug) || (skill.category !== null && c.legacy.includes(skill.category)))) return false;
    if (f.works && !worksWith(skill).has(f.works)) return false;
    if (f.level && skill.safety !== f.level) return false;
    if (!withDev && skill.listed === false) return false;
    return true;
  };
  const current: Filters = { cat: category, works, level };
  const rank: Record<string, number> = { safe: 3, review: 2, careful: 1 };
  const shown = skills.filter((skill) => passes(skill, current)).sort((a, b) => sort === "recent" ? (b.checked_on ?? "").localeCompare(a.checked_on ?? "") : recommendedRank(a.slug) - recommendedRank(b.slug) || (rank[b.safety ?? ""] ?? 0) - (rank[a.safety ?? ""] ?? 0));
  // A facet's count is what the list would show if it were chosen, the other filters kept; with none, the choice is off.
  const count = (key: keyof Filters, value: string) => skills.filter((skill) => passes(skill, { ...current, [key]: value })).length;
  const active = [q, category, works, level, withDev ? "1" : ""].filter(Boolean).length;
  const option = (param: string, key: keyof Filters, value: string, label: string, selected: string) => {
    const n = count(key, value);
    return (
      <button key={value} type="button" className={styles.filterOption} aria-pressed={selected === value} disabled={n === 0 && selected !== value} onClick={() => setParam(param, value)}>
        {label}{value !== "" && <span className={styles.filterCount} aria-label={skillCount(n)}>{n}</span>}
      </button>
    );
  };
  const radio = (key: string, value: string, label: string, current: string) => (
    <button key={value} type="button" className={styles.filterOption} aria-pressed={current === value} onClick={() => setParam(key, value)}>{label}</button>
  );
  const visibleCategories = categories.filter((c) => skills.some((skill) => (withDev || skill.listed !== false) && (c.skills.includes(skill.slug) || (skill.category !== null && c.legacy.includes(skill.category)))));
  return (
    <div className={styles.sheet} data-agent-sheet="skills-list">
      <Chapters tight>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{cat ? say(lang, cat.title) : t("Tous les skills", "All skills")}</h1>
          <p className={styles.lead}>{t("Cherche un skill et regarde son niveau de sécurité avant de l'installer.", "Search for a skill and look at its security level before installing it.")}</p>
        </Chapter>
        <Chapter chapter="list" width="wide">
          <div className={styles.listCols}>
            <p className={`${styles.trust} ${styles.listCount}`} aria-live="polite">{skillCount(shown.length)}</p>
            <aside className={styles.filters} aria-label={t("Filtres", "Filters")}>
              <h2 className={styles.srOnly}>{t("Filtres", "Filters")}</h2>
              <button type="button" className={`${styles.chip} ${styles.filterOpen}`} aria-expanded={open} onClick={() => setOpen(!open)}>{t("Filtres", "Filters")}{active > 0 ? ` (${active})` : ""}</button>
              <div className={styles.filtersBody} data-open={open}>
                <div className={styles.hubSearch} data-compact="" role="search">
                  <Search className={styles.hubSearchIcon} aria-hidden="true" />
                  <input className={styles.hubSearchField} type="search" value={params.get("q") ?? ""} onChange={(event) => setParam("q", event.target.value)} aria-label={t("Chercher un skill", "Search for a skill")} placeholder={t("Devis, facture…", "Quote, invoice…")} />
                  <SearchClear value={params.get("q") ?? ""} onClear={() => setParam("q", "")} label={t("Effacer la recherche", "Clear the search")} />
                </div>
                <Fold group label={t("Trier par", "Sort by")}>
                  <div className={styles.filterChips}>{radio("sort", "recent", t("Plus récents", "Most recent"), sort)}{radio("sort", "recommended", t("Recommandés par ToolTrim", "Recommended by ToolTrim"), sort)}</div>
                </Fold>
                <Fold group label={t("Catégorie", "Category")} defaultOpen>
                  <div className={styles.filterChips}>{option("category", "cat", "", t("Toutes", "All"), category)}{visibleCategories.map((c) => option("category", "cat", c.id, say(lang, c.title), category))}</div>
                </Fold>
                <Fold group label={t("Fonctionne avec", "Works with")}>
                  <div className={styles.filterChips}>{option("works", "works", "", t("Tout", "Any"), works)}{Object.entries(WORKS_LABEL).map(([id, label]) => option("works", "works", id, label[lang === "en" ? 1 : 0], works))}</div>
                </Fold>
                <Fold group label={t("Niveau", "Level")} defaultOpen>
                  <div className={styles.filterChips}>{option("niveau", "level", "", t("Tous", "All"), level)}{(["safe", "review", "careful"] as const).map((id) => option("niveau", "level", id, say(lang, SAFETY_WORDS[id].label), level))}</div>
                </Fold>
                <label className={styles.filterChoice}><input type="checkbox" checked={withDev} onChange={(event) => setParam("dev", event.target.checked ? "1" : "")} />{t("Afficher les skills pour développeurs", "Show the skills for developers")}</label>
                {active > 0 && shown.length > 0 && <TextButton tone="quiet" onClick={clear}>{t("Tout effacer", "Clear all")}</TextButton>}
              </div>
            </aside>
            <div className={styles.listResults}>
              <h2 className={styles.srOnly}>{t("Résultats", "Results")}</h2>
              {shown.length === 0 ? (
                <div className={styles.emptyState} role="status">
                  <p className={styles.reading}>{t("Aucun skill ne correspond.", "No skill matches.")}</p>
                  <Button variant="secondary" onClick={clear}>{t("Tout effacer", "Clear all")}</Button>
                  <p className={styles.meta}>{t("Ou essaie une recherche courante :", "Or try a popular search:")}</p>
                  <ul className={styles.chips} aria-label={t("Recherches courantes", "Popular searches")}>{TRY_CHIPS.slice(0, 3).map((item) => <li key={item.qFr}>{link(`/skills/all?q=${encodeURIComponent(lang === "en" ? item.qEn : item.qFr)}`, styles.chipLink, lang === "en" ? item.en : item.fr)}</li>)}</ul>
                </div>
              ) : cardOf ? <AgentCards lang={lang} variant="refined" link={link} cards={shown.map(cardOf)} /> : (
              <ul className={styles.results}>
                {shown.map((skill) => (
                  <li key={skill.slug} className={styles.resultCard}>
                    <div className={styles.resultHead}>
                      {link(`/skills/${skill.slug}`, styles.adviceTitle, skill.display_name ? say(lang, skill.display_name) : skill.name)}
                      {skill.safety && <SafetyBadge lang={lang} level={skill.safety} />}
                    </div>
                    <p className={styles.resultText}>{raise(say(lang, skill.summary))}</p>
                    <ul className={styles.chips}>
                      {[...worksWith(skill)].filter((w) => WORKS_LABEL[w]).map((w) => <li key={w} className={styles.chip}>{WORKS_LABEL[w][lang === "en" ? 1 : 0]}</li>)}
                    </ul>
                    {skill.for && <p className={styles.meta}><span className={styles.strong}>{t("Pour : ", "For: ")}</span>{lower(say(lang, skill.for))}</p>}
                  </li>
                ))}
              </ul>
              )}
            </div>
          </div>
        </Chapter>
      </Chapters>
    </div>
  );
}

/** The clear cross of a search field (the convention): only when the field holds something, it empties it and gives the focus back. */
function SearchClear({ value, onClear, label }: { value: string; onClear: () => void; label: string }) {
  if (!value) return null;
  return <IconButton tone="quiet" size={32} label={label} title={label} icon={<X size={16} strokeWidth={1.5} />} onClick={(event) => { const field = event.currentTarget.closest("[role=search]")?.querySelector("input"); onClear(); field?.focus(); }} />;
}

/** A skill's mark in a list: its pictogram on a round of the palette, never letters. */
export function SkillMark({ icon, palette = "sky", size = 40, square = false }: { icon: ReactNode; palette?: "sky" | "mint" | "butter" | "coral"; size?: 32 | 40; /** The white square of a tool's logo, the pictogram inside. */ square?: boolean }) {
  return <span className={styles.tilePastille} data-palette={palette} data-size={size} data-shape={square ? "tile" : undefined} aria-hidden="true">{icon}</span>;
}

export type AgentCardData = {
  key: string; mark: ReactNode; name: string; to: string;
  /** « Par Notion · Officiel »: who publishes it, and that it is the vendor's own. */
  by: string; text: string; foot: { icon?: ReactNode; label: string }[]; safety?: SafetyLevel; action?: ReactNode;
  /** The refined card (R4): the publisher alone with a verified mark, a one-line foot in small muted type, assistants as marks. */
  refined?: { publisher: string; showPublisher: boolean; facts: { icon?: ReactNode; label: string; dot?: "read" | "write" }[]; marks?: ClientId[] };
};

/**
 * The cards of /agents' sections (R4): a white card with a fine line, no shadow. The mark, the name and the bookmark; who
 * publishes it; up to three lines of what it is; a foot of short facts, each with its pictogram. All of one row share a height.
 */
export function AgentCards({ lang, cards, link, variant }: { lang: Lang; cards: AgentCardData[]; link: GuideLink; variant?: "refined" }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  // French typography on what the cards say (a colon or a guillemet never starts a line).
  const fx = (text: string) => (lang === "en" ? text : typo(text));
  return (
    <ul className={styles.agentCards}>
      {cards.map((card) => card.refined && variant === "refined" ? (
        <li key={card.key} className={styles.agentCard} data-refined="">
          <div className={styles.agentCardHead}>
            <span className={styles.agentCardName}>
              {card.mark}
              <span className={styles.agentCardTitles}>
                <span className={styles.agentCardNameRow}>{link(card.to, styles.agentCardTitle, <span className={styles.agentCardTitleText}>{card.name}</span>)}{!card.refined.showPublisher && <BadgeCheck className={styles.verified} role="img" aria-label={t("Officiel", "Official")}><title>{t("Officiel", "Official")}</title></BadgeCheck>}</span>
                {card.refined.showPublisher && <span className={styles.agentCardBy}><PublisherMark publisher={card.refined.publisher} className={styles.publisherMark} />{card.refined.publisher}<BadgeCheck className={styles.verified} role="img" aria-label={t("Officiel", "Official")}><title>{t("Officiel", "Official")}</title></BadgeCheck></span>}</span>
            </span>
            {card.action && <span className={styles.agentCardAction}>{card.action}</span>}
          </div>
          <p className={styles.agentCardLine}>{fx(card.text)}</p>
          <ul className={styles.agentCardMeta} aria-label={t("En bref", "At a glance")}>
            {card.refined.facts.map((fact) => <li key={fact.label} className={styles.agentCardMetaItem}>{fact.dot ? <span className={styles.accessDot} data-level={fact.dot} aria-hidden="true" /> : fact.icon}<span>{fact.label}</span></li>)}
            {card.refined.marks && card.refined.marks.length > 0 && <li className={styles.agentCardMetaItem}><span className={styles.markRow}>{card.refined.marks.map((client) => <ClientMark key={client} client={client} size={14} />)}</span></li>}
            {card.safety && <li className={styles.agentCardGrade}><SafetyBadge lang={lang} level={card.safety} /></li>}
          </ul>
        </li>
      ) : (
        <li key={card.key} className={styles.agentCard}>
          <div className={styles.agentCardHead}>
            <span className={styles.agentCardName}>
              {card.mark}
              <span className={styles.agentCardTitles}>{link(card.to, styles.agentCardTitle, <span className={styles.agentCardTitleText}>{card.name}</span>)}<span className={styles.agentCardBy}>{card.by}</span></span>
            </span>
            {card.action && <span className={styles.agentCardAction}>{card.action}</span>}
          </div>
          <p className={styles.agentCardText}>{fx(card.text)}</p>
          <ul className={styles.agentCardFoot} aria-label={t("En bref", "At a glance")}>
            {card.foot.slice(0, 1).map((fact) => <li key={fact.label} className={styles.agentCardFact}>{fact.icon}<span>{fact.label}</span></li>)}
            {card.safety && <li className={styles.agentCardGrade}><SafetyBadge lang={lang} level={card.safety} /></li>}
            {card.foot.slice(1).map((fact) => <li key={fact.label} className={styles.agentCardFact}>{fact.icon}<span>{fact.label}</span></li>)}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** The centred « Voir plus » under a grid. */
export function AgentMore({ children }: { children: ReactNode }) {
  return <div className={styles.moreRow}>{children}</div>;
}

/** « Serveur MCP ou skill ? »: two columns that show the difference by an example, a hairline between, no surface. */
export function AgentsCompare({ lang, columns, marks }: { lang: Lang; columns: { id: string; title: string; kind: string; ask: string; answer: string; key: string }[]; marks: Record<string, ReactNode> }) {
  return (
    <div>
      <div className={styles.compare}>
        {columns.map((column) => (
          <section key={column.id} className={styles.compareColumn} aria-label={column.title}>
            <div className={styles.compareHead}>
              <span className={styles.compareMark} aria-hidden="true">{marks[column.id]}</span>
              <div className={styles.compareTitles}>
                <h3 className={styles.compareTitle}>{column.title}</h3>
                <p className={styles.compareKind}>{column.kind}</p>
              </div>
            </div>
            <Prompt text={column.ask} lang={lang} copyable={false} />
            <p className={styles.reading}><span aria-hidden="true">→ </span>{column.answer}</p>
            <p className={styles.compareKey}>{column.key}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

/** The trust band: the method, what is not recommended, the date of the check. The only solid block of the page. */
export function AgentsTrust({ lang, link, checkedOn }: { lang: Lang; link: GuideLink; checkedOn: string }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const date = new Date(`${checkedOn}T00:00:00Z`).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div className={styles.solidBand}>
      <span className={styles.bigGrade} aria-hidden="true"><ShieldCheck /></span>
      <div className={styles.solidText}>
        <p className={styles.step3Title}>{t("Chaque serveur est vérifié dans la doc de son éditeur. Chaque skill est lu dans son code.", "Each server is checked in its vendor's docs. Each skill is read in its code.")}</p>
        <p className={styles.meta}>{t(`Vérifié le ${date}.`, `Checked on ${date}.`)}</p>
      </div>
    </div>
  );
}

/* ── The list of the MCP servers (/mcp/all), the skills' list's sibling ─────────────────────────────────────────────── */

export type McpListRow = {
  slug: string; card: AgentCardData;
  /** What the search reads: the server's words and its tool's name. */
  server: Parameters<typeof matchesServer>[1]; toolName: string;
  shelf: string; connection: "online" | "technical"; access: "read" | "write"; assistants: string[];
  /** How you sign in: with your account (« oauth »), with a key to copy, or both. */
  signIn: ("account" | "key")[];
};

/**
 * /mcp/all (R4, 03/12/2026): the same page as the skills' list: a field and filters (category, connection, access, assistants)
 * on the left, the servers' cards on the right, the count above them; every filter lives in the address. An empty result
 * advises: a catalogue tool with no official server listed says so and points to Zapier or Make and to the tool's sheet.
 */
export function McpListView({ lang, rows, shelves, params, setParam, clear, link, missing }: {
  lang: Lang; rows: McpListRow[]; shelves: { id: string; title: string }[]; params: URLSearchParams; setParam: (key: string, value: string) => void; clear: () => void; link: GuideLink;
  /** A tool of the catalogue the search names, that has no official server listed here: the sheet to open. */
  missing?: { name: string; href: string } | null;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [open, setOpen] = useState(false);
  const q = params.get("q") ?? "";
  const filters = { shelf: params.get("category") ?? "", connection: params.get("connexion") ?? "", signIn: params.get("identification") ?? "", access: params.get("acces") ?? "", assistant: params.get("assistant") ?? "" };
  type Filters = typeof filters;
  const passes = (row: McpListRow, f: Filters) =>
    (!q || matchesServer(q, row.server, row.toolName)) && (!f.shelf || row.shelf === f.shelf) && (!f.connection || row.connection === f.connection)
    && (!f.signIn || row.signIn.includes(f.signIn as "account" | "key")) && (!f.access || row.access === f.access) && (!f.assistant || row.assistants.includes(f.assistant));
  const shown = rows.filter((row) => passes(row, filters));
  const count = (key: keyof Filters, value: string) => rows.filter((row) => passes(row, { ...filters, [key]: value })).length;
  const active = [q, ...Object.values(filters)].filter(Boolean).length;
  const serverCount = (n: number) => lang === "en" ? `${n} MCP server${n === 1 ? "" : "s"}` : `${n} serveur${n === 1 ? "" : "s"} MCP`;
  const option = (param: string, key: keyof Filters, value: string, label: string, selected: string) => {
    const n = count(key, value);
    return (
      <button key={value} type="button" className={styles.filterOption} aria-pressed={selected === value} disabled={n === 0 && selected !== value} onClick={() => setParam(param, value)}>
        {label}{value !== "" && <span className={styles.filterCount} aria-label={serverCount(n)}>{n}</span>}
      </button>
    );
  };
  const ASSISTANTS = [["claude", "Claude"], ["chatgpt", "ChatGPT"], ["gemini", "Gemini"], ["copilot", "Copilot"]] as const;
  return (
    <div className={styles.sheet} data-agent-sheet="mcp-list">
      <Chapters tight>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{t("Tous les serveurs MCP", "All MCP servers")}</h1>
          <p className={styles.lead}>{t("Cherche un serveur, regarde ce que ton assistant peut y faire et comment le brancher.", "Search for a server, see what your assistant can do there and how to plug it in.")}</p>
        </Chapter>
        <Chapter chapter="list" width="wide">
          <div className={styles.listCols}>
            <p className={`${styles.trust} ${styles.listCount}`} aria-live="polite">{serverCount(shown.length)}</p>
            <aside className={styles.filters} aria-label={t("Filtres", "Filters")}>
              <h2 className={styles.srOnly}>{t("Filtres", "Filters")}</h2>
              <button type="button" className={`${styles.chip} ${styles.filterOpen}`} aria-expanded={open} onClick={() => setOpen(!open)}>{t("Filtres", "Filters")}{active > 0 ? ` (${active})` : ""}</button>
              <div className={styles.filtersBody} data-open={open}>
                <div className={styles.hubSearch} data-compact="" role="search">
                  <Search className={styles.hubSearchIcon} aria-hidden="true" />
                  <input className={styles.hubSearchField} type="search" value={q} onChange={(event) => setParam("q", event.target.value)} aria-label={t("Chercher un serveur", "Search for a server")} placeholder={t("Notion, paiements…", "Notion, payments…")} />
                  <SearchClear value={q} onClear={() => setParam("q", "")} label={t("Effacer la recherche", "Clear the search")} />
                </div>
                <Fold group label={t("Catégorie", "Category")} defaultOpen>
                  <div className={styles.filterChips}>{option("category", "shelf", "", t("Toutes", "All"), filters.shelf)}{shelves.map((shelf) => option("category", "shelf", shelf.id, shelf.title, filters.shelf))}</div>
                </Fold>
                <Fold group label={t("Connexion", "Connection")}>
                  <div className={styles.filterChips}>{option("connexion", "connection", "", t("Toutes", "All"), filters.connection)}{option("connexion", "connection", "online", t("En un clic, en ligne", "One click, online"), filters.connection)}{option("connexion", "connection", "technical", t("Installation technique", "Technical setup"), filters.connection)}</div>
                </Fold>
                <Fold group label={t("Comment tu te connectes", "How you sign in")}>
                  <div className={styles.filterChips}>{option("identification", "signIn", "", t("Tout", "Any"), filters.signIn)}{option("identification", "signIn", "account", t("Avec ton compte", "With your account"), filters.signIn)}{option("identification", "signIn", "key", t("Clé à copier", "Key to copy"), filters.signIn)}</div>
                </Fold>
                <Fold group label={t("Niveau d'accès", "Access level")}>
                  <div className={styles.filterChips}>{option("acces", "access", "", t("Tous", "All"), filters.access)}{option("acces", "access", "read", t("Lecture seule", "Read only"), filters.access)}{option("acces", "access", "write", t("Peut modifier", "Can change things"), filters.access)}</div>
                </Fold>
                <Fold group label={t("Fonctionne avec", "Works with")}>
                  <div className={styles.filterChips}>{option("assistant", "assistant", "", t("Tous", "Any"), filters.assistant)}{ASSISTANTS.map(([id, name]) => option("assistant", "assistant", id, name, filters.assistant))}</div>
                </Fold>
                {active > 0 && shown.length > 0 && <TextButton tone="quiet" onClick={clear}>{t("Tout effacer", "Clear all")}</TextButton>}
              </div>
            </aside>
            <div className={styles.listResults}>
              <h2 className={styles.srOnly}>{t("Résultats", "Results")}</h2>
              {shown.length === 0 ? (
                <div className={styles.emptyState} role="status">
                  {missing
                    ? <>
                      <p className={styles.reading}>{t(`${missing.name} n'a pas encore de serveur officiel recensé ici.`, `${missing.name} has no official server listed here yet.`)}</p>
                      <ul className={styles.chips} aria-label={t("Que faire", "What to do")}>
                        <li>{link("/mcp/zapier-mcp", styles.chipLink, t("Passer par Zapier (fiche MCP)", "Go through Zapier (MCP sheet)"))}</li>
                        <li>{link("/mcp/make-mcp", styles.chipLink, t("Passer par Make (fiche MCP)", "Go through Make (MCP sheet)"))}</li>
                        <li>{link(missing.href, styles.chipLink, t(`Voir la fiche ${missing.name}`, `See the ${missing.name} sheet`))}</li>
                      </ul>
                    </>
                    : <>
                      <p className={styles.reading}>{t("Aucun serveur ne correspond.", "No server matches.")}</p>
                      <Button variant="secondary" onClick={clear}>{t("Tout effacer", "Clear all")}</Button>
                      <p className={styles.meta}>{t("Ou essaie une recherche courante :", "Or try a popular search:")}</p>
                      <ul className={styles.chips} aria-label={t("Recherches courantes", "Popular searches")}>{MCP_TRY_CHIPS.slice(0, 3).map((item) => <li key={item.qFr}>{link(`/mcp/all?q=${encodeURIComponent(lang === "en" ? item.qEn : item.qFr)}`, styles.chipLink, lang === "en" ? item.en : item.fr)}</li>)}</ul>
                    </>}
                </div>
              ) : <AgentCards lang={lang} variant="refined" link={link} cards={shown.map((row) => row.card)} />}
            </div>
          </div>
        </Chapter>
      </Chapters>
    </div>
  );
}
