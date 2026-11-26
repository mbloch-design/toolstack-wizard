import { useState, type ReactNode } from "react";
import { ArrowUpRight, BarChart3, ShieldCheck, Check, ClipboardCheck, Code2, Copy, FileText, Globe, Megaphone, MessageSquare, Palette, PenLine, Database, Plug, Receipt, Search, UserRound, Workflow } from "@/lib/icons";
import SituationArt from "../Situation/SituationArt";
import Logo from "../Logo/Logo";
import { say, skillTitle, typo, type Lang, type Pair, type SkillSheet } from "@/lib/agents";
import { ClientMark, CopyBlock, Sources, SkillBrief, SkillCues, SkillPlug, pageTitles, skillCues } from "../AgentSheet/AgentSheet";
import { CLIENTS, clientLabel, type ClientId } from "@/lib/agentClients";
import Button, { IconButton, LinkArrow, TextButton, buttonAttrs, linkClass } from "../Button/Button";
import Tabs from "../Tabs/Tabs";
import Chapter, { Chapters } from "../Chapter/Chapter";
// The same wide chapters and grey cards as the sheets: their stylesheet, not a copy of it.
import styles from "../AgentSheet/AgentSheet.module.css";

/*
 * The skills section's guides (R4, 26/11/2026): « Les skills, en clair » (what a skill is, how to add one, where to start),
 * a need (« Documents et livrables »: its skills, each with its header, its install and a free's view) and a vendor's guide
 * (its skills sorted by use). The same wide chapters and grey cards as the sheets; a link is the page's own router link.
 */
export type GuideLink = (to: string, className: string, content: ReactNode) => ReactNode;
export type GuideNeed = { id: string; status: "ready" | "soon"; title: Pair; lead: Pair; intro?: Pair; skills: string[] };
export type GuideVendor = { id: string; publisher: string; title: Pair; tagline: Pair; intro: Pair; groups: { id: string; code: boolean; title: Pair; lead: Pair; skills: string[] }[] };
export type GuideKit = { id: string; status: "ready" | "soon"; title: Pair; lead: Pair; intro: Pair; first: string; next: string[]; mcp?: string[] };
export type HowTo = { source: string; steps: Pair[]; commands?: string[] };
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
    <Tabs label={t("Où utilisez-vous l'IA ?", "Where do you use AI?")} value={current} onChange={setCurrent} panelId="skills-howto"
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
      {(how.commands ?? []).map((command) => <CopyBlock key={command} value={command} type="command" lang={lang} label={t("Copier la commande", "Copy the command")} />)}
      <p className={styles.meta}><a className={linkClass()} href={how.source} target="_blank" rel="noopener noreferrer">{t(`La page de ${CLIENTS[current].name.fr}`, `${CLIENTS[current].name.en}'s page`)}<ArrowUpRight aria-hidden="true" /></a></p>
    </div>
  </>;
}

export function SkillsEntryView({ lang, howto, needs, kits, publishers, link, allHref }: {
  lang: Lang; howto: HowToTable; needs: GuideNeed[]; kits: GuideKit[];
  /** Every vendor with skills: its guide when it has one (`id`), else only its count. */
  publishers: { name: string; count: number; id?: string }[];
  link: GuideLink;
  /** The full list of the vendors' skills. */
  allHref: string;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const first = needs.find((need) => need.status === "ready");
  const soon = t("Bientôt", "Coming soon");
  const sources = [...new Map(Object.values(howto).map((how) => [how!.source, { label: how!.source.replace(/^https:\/\//, "").split("/")[0], url: how!.source }])).values()];
  return (
    <div className={styles.sheet} data-agent-sheet="skills-entry">
      <Chapters>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{t("Les skills, en clair", "Skills, plainly")}</h1>
          <SkillBrief lang={lang} advice={{
            tagline: { fr: "Un skill, c'est une compétence que vous ajoutez à votre assistant IA : une fiche de consignes qu'il relit avant de travailler.", en: "A skill is an ability you add to your AI assistant: a sheet of instructions it rereads before it works." },
            without: { fr: "vous demandez un devis, l'assistant vous écrit du texte, et vous refaites la mise en page dans Word.", en: "you ask for a quote, the assistant writes text, and you redo the layout in Word." },
            with: { fr: "vous lui ajoutez le skill Word : il vous rend le fichier, prêt à envoyer.", en: "you add the Word skill: it hands you the file, ready to send." },
            facts: [{ fr: "Un dossier de consignes", en: "A folder of instructions" }, { fr: "Se choisit selon votre besoin", en: "Picked for what you need" }, { fr: "S'ajoute à votre assistant", en: "Added to your assistant" }],
          }} />
        </Chapter>

        <Chapter chapter="mcp" width="wide" title={t("Skill ou serveur MCP ?", "Skill or MCP server?")}
          lead={t("Deux mots qu'on confond. L'un apprend une méthode à l'assistant, l'autre lui ouvre la porte d'un outil.", "Two words that get mixed up. One teaches the assistant a method, the other opens the door to a tool.")}>
          <ul className={styles.adviceCards}>
            <GuideCard icon={<FileText />} palette="sky" title={t("Un skill, c'est une méthode", "A skill is a method")}>
              {t("Il dit à l'assistant comment faire : le plan d'un devis, la mise en page d'un compte rendu. Il ne touche à aucun de vos comptes.", "It tells the assistant how to do something: a quote's outline, a report's layout. It touches none of your accounts.")}
            </GuideCard>
            <GuideCard icon={<Code2 />} palette="butter" title={t("Un serveur MCP, c'est une connexion", "An MCP server is a connection")}
              action={link("/mcp", linkClass(), <>{t("Voir les serveurs MCP", "See the MCP servers")}<LinkArrow shown /></>)}>
              {t("Il donne à l'assistant l'accès à un outil : lire vos pages Notion, voir vos factures. Les deux se complètent.", "It gives the assistant access to a tool: read your Notion pages, see your invoices. The two complete each other.")}
            </GuideCard>
          </ul>
        </Chapter>

        {Object.keys(howto).length > 0 && (
          <Chapter chapter="plug" width="wide" title={t("Votre premier skill en 2 minutes", "Your first skill in 2 minutes")}
            lead={t("Un seul, sur une tâche que vous répétez. Les étapes que les éditeurs donnent eux-mêmes, selon l'endroit où vous utilisez l'IA.", "Just one, for a task you repeat. The steps the vendors give themselves, depending on where you use AI.")}>
            <HowToAdd howto={howto} lang={lang} />
          </Chapter>
        )}

        <Chapter chapter="kits" width="wide" title={t("Votre métier", "Your trade")}
          lead={t("Un kit par métier : le premier skill à installer, puis deux pour la suite.", "One kit per trade: the first skill to install, then two for later.")}>
          <ul className={styles.adviceCards}>
            {kits.map((kit) => (
              <GuideCard key={kit.id} icon={<UserRound />} palette={kit.status === "ready" ? "mint" : "butter"} title={say(lang, kit.title)}
                action={kit.status === "ready" ? link(`/skills/kits/${kit.id}`, linkClass(), <>{t("Voir le kit", "See the kit")}<LinkArrow shown /></>) : <span className={styles.meta}>{soon}</span>}>
                {raise(say(lang, kit.lead))}
              </GuideCard>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="start" width="wide" title={t("Par où commencer", "Where to start")}>
          <ul className={styles.adviceCards}>
            <GuideCard icon={<UserRound />} palette="mint" title={t("Vous ne codez pas", "You do not code")}
              action={first && link(`/skills/needs/${first.id}`, linkClass(), <>{t("Voir les skills de documents", "See the document skills")}<LinkArrow shown /></>)}>
              {t("Commencez par les documents : Word, Excel, PowerPoint. Vous les demandez en conversation, comme n'importe quelle tâche.", "Start with documents: Word, Excel, PowerPoint. You ask for them in conversation, like any other task.")}
            </GuideCard>
            <GuideCard icon={<Code2 />} palette="butter" title={t("Vous codez", "You code")}
              action={publishers.find((p) => p.id) && link(`/skills/vendors/${publishers.find((p) => p.id)!.id}`, linkClass(), <>{t(`Voir les skills ${publishers.find((p) => p.id)!.name}`, `See ${publishers.find((p) => p.id)!.name}'s skills`)}<LinkArrow shown /></>)}>
              {t("Les skills des éditeurs (Webflow, Stripe, Figma…) se règlent avec une commande dans votre outil de code, et vous évitent des allers-retours.", "Vendors' skills (Webflow, Stripe, Figma…) are set up with one command in your coding tool, and save you back and forth.")}
            </GuideCard>
          </ul>
        </Chapter>

        <Chapter chapter="needs" width="wide" title={t("Les skills par besoin", "Skills by need")}
          lead={t("Choisissez par ce que vous voulez produire, pas par un nom de skill.", "Pick by what you want to produce, not by a skill's name.")}>
          <ul className={styles.adviceCards}>
            {needs.map((need) => (
              <GuideCard key={need.id} icon={NEED_ICON[need.id as keyof typeof NEED_ICON] ?? <FileText />} palette={need.status === "ready" ? "sky" : "butter"} title={say(lang, need.title)}
                action={need.status === "ready" ? link(`/skills/needs/${need.id}`, linkClass(), <>{t("Voir ces skills", "See these skills")}<LinkArrow shown /></>) : <span className={styles.meta}>{soon}</span>}>
                {raise(say(lang, need.lead))}
              </GuideCard>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="vendors" width="wide" title={t("Liés à vos outils", "Tied to your tools")}
          lead={t("Les éditeurs de vos outils publient aussi des skills. Un guide par éditeur, trié par usage, qui dit ce qui demande de coder.", "The makers of your tools also publish skills. One guide per vendor, sorted by use, saying what takes code.")}>
          <ul className={styles.adviceCards}>
            {publishers.map((publisher) => (
              <GuideCard key={publisher.name} icon={<Code2 />} palette="butter" title={publisher.name}
                action={publisher.id ? link(`/skills/vendors/${publisher.id}`, linkClass(), <>{t("Le guide", "The guide")}<LinkArrow shown /></>) : <span className={styles.meta}>{soon}</span>}>
                {lang === "en" ? `${publisher.count} skills` : `${publisher.count} skills`}
              </GuideCard>
            ))}
          </ul>
          <p className={styles.reading}>{link(allHref, linkClass(), <>{t("Voir la liste de tous les skills des éditeurs", "See the list of every vendor skill")}<LinkArrow shown /></>)}</p>
        </Chapter>

        {sources.length > 0 && (
          <Chapter chapter="annex" tone="notes" width="wide">
            <Sources lang={lang} reportHref="/contact" groups={[{ title: t("Pages officielles", "Official pages"), links: pageTitles(sources, lang) }]} />
          </Chapter>
        )}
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
          lead={t("Le reste du catalogue Webflow demande de programmer. Il est là si vous travaillez avec un développeur.", "The rest of Webflow's catalogue takes programming. It is here if you work with a developer.")}>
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
          <Chapter chapter="next" width="wide" title={t("Pour la suite", "For later")} lead={t("Quand le premier fait partie de vos habitudes, pas avant.", "Once the first is part of your routine, not before.")}>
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

const TRY = [
  { q: "devis", fr: "devis", en: "quote" }, { q: "facture", fr: "facture", en: "invoice" }, { q: "compte rendu", fr: "compte rendu", en: "report" },
  { q: "présentation", fr: "présentation client", en: "client deck" }, { q: "excel", fr: "tableau Excel", en: "Excel sheet" }, { q: "pdf", fr: "PDF", en: "PDF" },
  { q: "word", fr: "contrat", en: "contract" }, { q: "publier", fr: "mise en ligne", en: "publishing" },
];

export type HubCategory = { id: string; title: Pair; lead: Pair; count: number };
export type HubSkill = { slug: string; name: string; display_name?: Pair; grade?: string; for?: Pair };

/** « 1 skill », « 3 skills »: the plural agrees. */
const skillCount = (n: number) => `${n} skill${n === 1 ? "" : "s"}`;

/**
 * The hub as a home page (R4): a two-column hero (the total in the line, the search, six tasks, a developer's line; a pencil
 * scene on the right), a three-step band, the recommended skills on equal cards, the tasks as tiles, one solid security
 * band, a foot line. Blocks sit 96 apart; a section title is 21 with its link at the right, 24 above its content.
 */
const SKILL_ICON: Record<string, ReactNode> = { docx: <FileText />, xlsx: <BarChart3 />, pptx: <Megaphone />, "notion-skills": <ClipboardCheck />, "stripe-best-practices": <Receipt />, "webflow-safe-publish": <Globe /> };
const TASK_ICON: Record<string, ReactNode> = { documents: <FileText />, presentations: <Megaphone />, data: <BarChart3 />, invoices: <Receipt />, writing: <ClipboardCheck />, design: <Palette />, automation: <Workflow />, web: <Globe /> };
const TASK_PALETTE = ["sky", "mint", "butter", "coral"] as const;

export function SkillsHubView({ lang, total, recommended, categories, link, onSearch, command, shareHref }: {
  lang: Lang; total: number; recommended: HubSkill[]; categories: HubCategory[]; link: GuideLink; onSearch: (query: string) => void;
  command: string; shareHref: string;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const head = (title: string, action?: ReactNode) => <div className={styles.hubHead}><h2 className={styles.hubTitle}>{title}</h2>{action}</div>;
  const arrow = (to: string, label: string) => link(to, linkClass(), <>{label}<LinkArrow shown /></>);
  const steps: [ReactNode, string, "sky" | "mint" | "butter" | "coral"][] = [
    [<Search key="s" />, t("Choisir un skill", "Pick a skill"), "sky"],
    [<Plug key="p" />, t("L'ajouter à Claude (2 min)", "Add it to Claude (2 min)"), "mint"],
    [<MessageSquare key="m" />, t("Demander le travail", "Ask for the work"), "butter"],
  ];
  return (
    <div className={styles.sheet} data-agent-sheet="skills-hub">
      <Chapters>
        <Chapter chapter="head" as="header" width="wide">
          <div className={styles.heroCols}>
            <div className={styles.heroText}>
              <h1 className={styles.title}>{t("Les skills", "Skills")}</h1>
              <p className={styles.lead}>{lang === "en" ? `${total} skills so your AI does your quotes, reports, decks better` : `${total} skills pour que votre IA fasse mieux vos devis, comptes rendus, présentations`}</p>
              <form className={styles.heroSearch} role="search" onSubmit={(event) => { event.preventDefault(); onSearch(query.trim()); }}>
                <input className={styles.searchField} type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("Chercher un skill", "Search for a skill")} placeholder={t("Chercher : devis, compte rendu…", "Search: quote, report…")} />
                <Button variant="primary" type="submit">{t("Chercher", "Search")}</Button>
              </form>
              <ul className={styles.chips} aria-label={t("Essayer", "Try")}>{TRY.slice(0, 6).map((item) => <li key={item.q}>{link(`/skills/all?q=${encodeURIComponent(item.q)}`, styles.chipLink, lang === "en" ? item.en : item.fr)}</li>)}</ul>
              <p className={styles.devText}>
                <span>{t("Développeur ?", "Developer?")}</span>
                <code className={styles.devCode} tabIndex={0}>{command}</code>
                <TextButton tone="quiet" onClick={() => { void navigator.clipboard?.writeText(command).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }); }}>{copied ? t("Copié", "Copied") : t("Copier", "Copy")}</TextButton>
              </p>
            </div>
            <div className={styles.heroArt} aria-hidden="true"><SituationArt scene="canva-deck" /></div>
          </div>
        </Chapter>

        <Chapter chapter="how" width="wide">
          {head(t("Comment ça marche", "How it works"), arrow("/skills/start", t("Votre premier skill en 2 minutes", "Your first skill in 2 minutes")))}
          <ol className={styles.steps3}>
            {steps.map(([icon, label, palette]) => (
              <li key={label} className={styles.step3}><span className={styles.tilePastille} data-palette={palette} aria-hidden="true">{icon}</span><p className={styles.step3Title}>{label}</p></li>
            ))}
          </ol>
          <p className={styles.softLinks}>{arrow("/skills/start", t("C'est quoi un skill", "What is a skill"))}{arrow("/agents", t("Skill ou MCP", "Skill or MCP"))}</p>
        </Chapter>

        <Chapter chapter="recommended" width="wide">
          {head(t("Recommandés pour commencer", "Recommended to start"), arrow("/skills/all", t("Voir tous les skills", "See every skill")))}
          <ul className={styles.recoGrid}>
            {recommended.map((skill, index) => (
              <li key={skill.slug} className={styles.recoCard}>
                <div className={styles.recoHead}>
                  <span className={styles.recoName}>
                    <span className={styles.tilePastille} data-palette={TASK_PALETTE[index % 4]} aria-hidden="true">{SKILL_ICON[skill.slug] ?? <FileText />}</span>
                    {link(`/skills/${skill.slug}`, styles.adviceTitle, skill.display_name ? say(lang, skill.display_name) : skill.name)}
                  </span>
                  {skill.grade && <span className={styles.gradeLetter}>{t("Note", "Grade")} {skill.grade}</span>}
                </div>
                {skill.for && <p className={styles.meta}><span className={styles.strong}>{t("Pour : ", "For: ")}</span>{lower(say(lang, skill.for))}</p>}
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="categories" width="wide">
          {head(t("Par tâche", "By task"), arrow("/skills/all", t("Tout voir", "See all")))}
          <ul className={styles.taskTiles}>
            {categories.map((cat, index) => (
              <li key={cat.id}>{link(`/skills/all?category=${cat.id}`, styles.taskTile, <>
                <span className={styles.tilePastille} data-palette={TASK_PALETTE[index % 4]} aria-hidden="true">{TASK_ICON[cat.id] ?? <FileText />}</span>
                <span className={styles.taskLabel}>{say(lang, cat.title)}<sup className={styles.count} aria-label={skillCount(cat.count)}>{cat.count}</sup></span></>)}</li>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="security" width="wide">
          <div className={styles.solidBand}>
            <span className={styles.bigGrade} aria-hidden="true">A</span>
            <div className={styles.solidText}>
              <p className={styles.step3Title}>{t("Chaque skill est lu avant d'être recommandé.", "Every skill is read before it is recommended.")}</p>
              <p className={styles.reading}>{arrow("/skills/docx#analyse", t("Comment on analyse", "How we analyse"))}</p>
            </div>
          </div>
        </Chapter>

        <Chapter chapter="share" width="wide">
          <p className={styles.footLine}>{t("Vous avez un skill ? ", "Have a skill? ")}{link(shareHref, linkClass(), <>{t("Proposez-le", "Suggest it")}<LinkArrow shown /></>)}</p>
        </Chapter>
      </Chapters>
    </div>
  );
}

export type ListSkill = { slug: string; name: string; display_name?: Pair; publisher: string; category: string | null; summary: Pair; agents: string[]; grade?: string; for?: Pair; recommended?: boolean; checked_on?: string; installless?: boolean; works_with?: string[] };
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

/** The list on the directories' category page: filters on the left (a drawer on a phone), ToolTrim's sort, cards with the grade. */
export function SkillsListView({ lang, skills, categories, params, setParam, clear, link }: {
  lang: Lang; skills: ListSkill[]; categories: ListCategory[]; params: URLSearchParams; setParam: (key: string, value: string) => void; clear: () => void; link: GuideLink;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [open, setOpen] = useState(false);
  const q = (params.get("q") ?? "").toLowerCase();
  const category = params.get("category") ?? "";
  const works = params.get("works") ?? "";
  const minGrade = params.get("grade") ?? "";
  const onlyA = params.get("a") === "1";
  const sort = params.get("sort") ?? "recommended";
  const cat = categories.find((c) => c.id === category);
  const rank: Record<string, number> = { A: 4, B: 3, C: 2, D: 1 };
  const shown = skills.filter((skill) => {
    const title = `${skill.display_name ? say(lang, skill.display_name) : skill.name} ${say(lang, skill.summary)} ${skill.publisher}`.toLowerCase();
    if (q && !q.split(/\s+/).every((word) => title.includes(word))) return false;
    if (cat && !(cat.skills.includes(skill.slug) || (skill.category !== null && cat.legacy.includes(skill.category)))) return false;
    if (works && !worksWith(skill).has(works)) return false;
    if (onlyA && skill.grade !== "A") return false;
    if (minGrade && (rank[skill.grade ?? ""] ?? 0) < rank[minGrade]) return false;
    return true;
  }).sort((a, b) => sort === "recent" ? (b.checked_on ?? "").localeCompare(a.checked_on ?? "") : Number(!!b.recommended) - Number(!!a.recommended) || (rank[b.grade ?? ""] ?? 0) - (rank[a.grade ?? ""] ?? 0));
  const radio = (key: string, value: string, label: string, current: string) => (
    <label className={styles.filterChoice}><input type="radio" name={key} checked={current === value} onChange={() => setParam(key, value)} />{label}</label>
  );
  return (
    <div className={styles.sheet} data-agent-sheet="skills-list">
      <Chapters>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{cat ? say(lang, cat.title) : t("Les skills", "Skills")}</h1>
          <p className={styles.lead}>{t("Cherchez un skill et regardez sa note de sécurité avant de l'installer.", "Search for a skill and look at its security grade before installing it.")}</p>
          <p className={styles.reading}>{link("/skills", linkClass(), <>{t("Retour à l'accueil des skills", "Back to the skills home")}<LinkArrow shown /></>)}</p>
        </Chapter>
        <Chapter chapter="list" width="wide">
          <div className={styles.listCols}>
            <aside className={styles.filters} aria-label={t("Filtres", "Filters")}>
              <button type="button" className={`${styles.chip} ${styles.filterOpen}`} aria-expanded={open} onClick={() => setOpen(!open)}>{t("Filtres", "Filters")}</button>
              <div className={styles.filtersBody} data-open={open}>
                <fieldset className={styles.filterGroup}><legend className={styles.filterLabel}>{t("Recherche", "Search")}</legend>
                  <input className={styles.searchField} type="search" value={params.get("q") ?? ""} onChange={(event) => setParam("q", event.target.value)} aria-label={t("Chercher un skill", "Search for a skill")} /></fieldset>
                <fieldset className={styles.filterGroup}><legend className={styles.filterLabel}>{t("Trier par", "Sort by")}</legend>
                  {radio("sort", "recent", t("Plus récents", "Most recent"), sort)}{radio("sort", "recommended", t("Recommandés par ToolTrim", "Recommended by ToolTrim"), sort)}</fieldset>
                <fieldset className={styles.filterGroup}><legend className={styles.filterLabel}>{t("Catégorie", "Category")}</legend>
                  {radio("category", "", t("Toutes", "All"), category)}{categories.map((c) => <span key={c.id}>{radio("category", c.id, say(lang, c.title), category)}</span>)}</fieldset>
                <fieldset className={styles.filterGroup}><legend className={styles.filterLabel}>{t("Fonctionne avec", "Works with")}</legend>
                  {radio("works", "", t("Tout", "Any"), works)}{Object.entries(WORKS_LABEL).map(([id, label]) => <span key={id}>{radio("works", id, label[lang === "en" ? 1 : 0], works)}</span>)}</fieldset>
                <fieldset className={styles.filterGroup}><legend className={styles.filterLabel}>{t("Note minimale", "Minimum grade")}</legend>
                  {radio("grade", "", t("Toutes", "All"), minGrade)}{["A", "B", "C"].map((g) => <span key={g}>{radio("grade", g, g, minGrade)}</span>)}
                  <label className={styles.filterChoice}><input type="checkbox" checked={onlyA} onChange={(event) => setParam("a", event.target.checked ? "1" : "")} />{t("Seulement les notes A", "Only A grades")}</label></fieldset>
                <TextButton tone="quiet" onClick={clear}>{t("Effacer les filtres", "Clear filters")}</TextButton>
              </div>
            </aside>
            <div>
              <p className={styles.trust} aria-live="polite">{skillCount(shown.length)}</p>
              <ul className={styles.results}>
                {shown.map((skill) => (
                  <li key={skill.slug} className={styles.resultCard}>
                    <div className={styles.resultHead}>
                      {link(`/skills/${skill.slug}`, styles.adviceTitle, skill.display_name ? say(lang, skill.display_name) : skill.name)}
                      {skill.grade && <span className={styles.gradeLetter}>{t("Note", "Grade")} {skill.grade}</span>}
                    </div>
                    <p className={styles.resultText}>{raise(say(lang, skill.summary))}</p>
                    <ul className={styles.chips}>
                      {[...worksWith(skill)].filter((w) => WORKS_LABEL[w]).map((w) => <li key={w} className={styles.chip}>{WORKS_LABEL[w][lang === "en" ? 1 : 0]}</li>)}
                    </ul>
                    {skill.for && <p className={styles.meta}><span className={styles.strong}>{t("Pour : ", "For: ")}</span>{lower(say(lang, skill.for))}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Chapter>
      </Chapters>
    </div>
  );
}

export type HubResults = { mcp: { slug: string; name: string }[]; skills: { slug: string; name: string }[] };
export type HubMcp = { slug: string; name: string; host_tool: string };

type JobId = "graphiste" | "consultant" | "developpeur" | "redacteur" | "ecommerce";
type LevelId = "debute" | "utilise" | "outille";
type Dual = readonly [string, string];
const JOBS: { id: JobId; label: Dual; plan: "graphiste" | "consultant" | "dev" }[] = [
  { id: "graphiste", label: ["graphiste", "a designer"], plan: "graphiste" },
  { id: "consultant", label: ["consultant·e", "a consultant"], plan: "consultant" },
  { id: "redacteur", label: ["rédacteur·rice", "a writer"], plan: "consultant" },
  { id: "developpeur", label: ["développeur·se", "a developer"], plan: "dev" },
  { id: "ecommerce", label: ["en e-commerce", "in e-commerce"], plan: "dev" },
];
const LEVELS: { id: LevelId; label: Dual }[] = [
  { id: "debute", label: ["je débute", "I'm starting"] }, { id: "utilise", label: ["je l'utilise", "I use it"] }, { id: "outille", label: ["je l'outille", "I tool it up"] },
];
const PICK_TOOLS = [{ slug: "notion", name: "Notion" }, { slug: "canva", name: "Canva" }, { slug: "stripe", name: "Stripe" }, { slug: "slack", name: "Slack" }, { slug: "hubspot", name: "HubSpot" }, { slug: "figma", name: "Figma" }];

/** Plan examples (a mock-up: static, in HTML at load): the job it answers, its level, the skill and the server it points to. */
const PLAN_EXAMPLES = [
  { id: "graphiste" as const, job: "graphiste" as JobId, level: "debute" as LevelId, to: "/skills/kits/graphiste", icon: <Palette />, palette: "sky" as const, skill: "pptx", mcp: "canva-mcp",
    title: ["Graphiste qui débute", "Designer just starting"] as Dual,
    gain: ["Un pitch en fichier PowerPoint, avec le skill PowerPoint.", "A pitch as a PowerPoint file, with the PowerPoint skill."] as Dual,
    next: ["Brancher Canva pour retrouver vos visuels.", "Plug in Canva to find your visuals."] as Dual,
    avoid: ["Laisser l'IA écrire dans vos outils avant d'avoir relu ses premiers résultats.", "Letting the AI write in your tools before you have reread its first results."] as Dual },
  { id: "consultant" as const, job: "consultant" as JobId, level: "utilise" as LevelId, to: "/skills/kits/consultant", icon: <ClipboardCheck />, palette: "mint" as const, skill: "docx", mcp: "notion-mcp",
    title: ["Consultante déjà sur Claude", "Consultant already on Claude"] as Dual,
    gain: ["Une proposition en Word prête à envoyer, avec le skill Word.", "A proposal in Word ready to send, with the Word skill."] as Dual,
    next: ["Brancher Notion pour retrouver vos notes de réunion.", "Plug in Notion to find your meeting notes."] as Dual,
    avoid: ["Envoyer un fichier sans l'ouvrir : le skill contrôle le rendu, pas votre client.", "Sending a file without opening it: the skill checks the rendering, not your client."] as Dual },
  { id: "dev" as const, job: "developpeur" as JobId, level: "outille" as LevelId, to: "/skills/all", icon: <Code2 />, palette: "butter" as const, skill: "stripe-best-practices", mcp: "stripe-mcp",
    title: ["Développeur qui l'outille", "Developer tooling up"] as Dual,
    gain: ["Les règles de Stripe avant de coder un paiement, avec le skill Bonnes pratiques Stripe.", "Stripe's rules before coding a payment, with the Stripe best practices skill."] as Dual,
    next: ["Brancher Stripe pour lire vos paiements, en lecture d'abord.", "Plug in Stripe to read your payments, read-only first."] as Dual,
    avoid: ["Installer un skill sans lire son analyse : il peut lancer des scripts.", "Installing a skill without reading its analysis: it can run scripts."] as Dual },
];

/**
 * « Outils pour l'IA » as the home page (R4, mock-up v2): a short H1 with the keyword subtitle, one sentence to complete (trade,
 * tools as logos, level) whose answer shows right below, MCP servers and skills each in a section of their own (title, line and
 * link as one group), plan examples that fill the sentence, a one-minute FAQ, a trust band. The MCP cards are the catalogue's own.
 */
export function AgentsHubView({ lang, link, mcpCount, skillCount: skillTotal, mcpCards, mcpInfo, skills, checkedOn }: {
  lang: Lang; link: GuideLink; mcpCount: number; skillCount: number; mcpCards: ReactNode[]; mcpInfo: HubMcp[]; skills: HubSkill[]; checkedOn: string;
}) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  const [job, setJob] = useState<JobId>("graphiste");
  const [level, setLevel] = useState<LevelId>("debute");
  const [tools, setTools] = useState<string[]>(["canva"]);
  const group = (title: string, line: string, action: ReactNode) => (
    <div className={styles.hubGroup}>
      <div className={styles.hubGroupHead}><h2 className={styles.hubTitle}>{title}</h2>{action}</div>
      <p className={styles.reading}>{line}</p>
    </div>
  );
  const arrow = (to: string, label: string) => link(to, linkClass(), <>{label}<LinkArrow shown /></>);
  const pick = (pair: readonly [string, string]) => (lang === "en" ? pair[1] : pair[0]);
  const date = new Date(`${checkedOn}T00:00:00Z`).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const plan = PLAN_EXAMPLES.find((p) => p.id === JOBS.find((j) => j.id === job)!.plan)!;
  const planSkill = skills.find((s) => s.slug === plan.skill);
  const planMcp = mcpInfo.find((m) => m.slug === plan.mcp);
  const choose = (p: (typeof PLAN_EXAMPLES)[number]) => { setJob(p.job); setLevel(p.level); window.requestAnimationFrame(() => document.getElementById("plan-result")?.scrollIntoView({ behavior: "smooth", block: "center" })); };
  const faq: [string, string, string, string][] = [
    [t("C'est quoi un skill, c'est quoi un serveur MCP ?", "What is a skill, what is an MCP server?"), t("Un serveur MCP branche votre IA à un outil ; un skill lui apprend une tâche.", "An MCP server plugs your AI into a tool; a skill teaches it a task."), "/skills/start", t("Les skills, en clair", "Skills, plainly")],
    [t("Lequel choisir ?", "Which one should I pick?"), t("Un MCP pour qu'elle lise ou agisse dans un outil, un skill pour qu'elle livre un fichier à votre manière.", "An MCP for it to read or act in a tool, a skill for it to hand you a file your way."), "/mcp/notion-mcp", t("Brancher Notion à Claude", "Plug Notion into Claude")],
    [t("Comment commencer en 2 minutes ?", "How do I start in 2 minutes?"), t("Choisissez un seul skill, ajoutez-le à Claude, demandez le travail.", "Pick one skill, add it to Claude, ask for the work."), "/skills/start", t("Votre premier skill en 2 minutes", "Your first skill in 2 minutes")],
  ];
  return (
    <div className={styles.sheet} data-agent-sheet="agents-hub">
      <Chapters>
        <Chapter chapter="head" as="header" width="wide">
          <div className={styles.heroCols}>
            <div className={styles.heroText}>
              <h1 className={styles.title}>{t("Outils pour l'IA", "Tools for AI")}</h1>
              <p className={styles.lead}>{t("Ce que l'IA peut faire pour un freelance, avec ses outils.", "What AI can do for a freelancer, with their tools.")}</p>
              <div className={styles.sentence} role="group" aria-label={t("Votre situation", "Your situation")}>
                <span>{t("Je suis", "I am")}</span>
                <select className={styles.sentenceSelect} value={job} onChange={(event) => setJob(event.target.value as JobId)} aria-label={t("Votre métier", "Your trade")}>
                  {JOBS.map((j) => <option key={j.id} value={j.id}>{pick(j.label)}</option>)}
                </select>
                <span>{t(", j'utilise", ", I use")}</span>
                <span className={styles.toolPick} role="group" aria-label={t("Vos outils", "Your tools")}>
                  {PICK_TOOLS.map((tool) => (
                    <button key={tool.slug} type="button" className={styles.toolToggle} aria-pressed={tools.includes(tool.slug)} aria-label={tool.name} title={tool.name}
                      onClick={() => setTools(tools.includes(tool.slug) ? tools.filter((x) => x !== tool.slug) : [...tools, tool.slug])}><Logo tool={{ name: tool.name, slug: tool.slug }} size={24} localOnly /></button>
                  ))}
                </span>
                <span>{t(", et l'IA,", ", and AI,")}</span>
                <select className={styles.sentenceSelect} value={level} onChange={(event) => setLevel(event.target.value as LevelId)} aria-label={t("Votre niveau avec l'IA", "Your level with AI")}>
                  {LEVELS.map((l) => <option key={l.id} value={l.id}>{pick(l.label)}</option>)}
                </select>
                <span>.</span>
              </div>
            </div>
            <div className={styles.heroArt} aria-hidden="true"><SituationArt scene="make-scenarios" /></div>
          </div>
          <div id="plan-result" className={styles.resultBox} aria-live="polite">
            <div className={styles.resultCol}>
              <p className={styles.cueLabel}>{t("Gain n°1", "First gain")}</p>
              <p className={styles.reading}>{pick(plan.gain)}</p>
              {planSkill && link(`/skills/${planSkill.slug}`, styles.tile, <><span className={styles.tileLead}>{SKILL_ICON[planSkill.slug] ?? <FileText />}{planSkill.display_name ? say(lang, planSkill.display_name) : planSkill.name}</span>{planSkill.grade && <span className={styles.gradeLetter}>{t("Note", "Grade")} {planSkill.grade}</span>}</>)}
            </div>
            <div className={styles.resultCol}>
              <p className={styles.cueLabel}>{t("Ensuite", "Next")}</p>
              <p className={styles.reading}>{pick(plan.next)}</p>
              {planMcp && link(`/mcp/${planMcp.slug}`, styles.tile, <><span className={styles.tileLead}><Logo tool={{ name: planMcp.name, slug: planMcp.host_tool }} size={24} localOnly />{planMcp.name}</span><ArrowUpRight aria-hidden="true" /></>)}
            </div>
            <div className={styles.resultCol}>
              <p className={styles.cueLabel}>{t("À éviter", "Avoid")}</p>
              <p className={styles.reading}>{pick(plan.avoid)}</p>
            </div>
          </div>
        </Chapter>

        <Chapter chapter="mcp" width="wide">
          {group(t("Serveurs MCP pour brancher vos outils", "MCP servers to plug in your tools"), t("Votre IA lit vos pages Notion ou vos factures Stripe, avec les droits que vous lui donnez.", "Your AI reads your Notion pages or your Stripe invoices, with the rights you give it."), arrow("/mcp", t(`Voir les ${mcpCount}`, `See the ${mcpCount}`)))}
          <ul className={styles.mcpGrid}>{mcpCards}</ul>
        </Chapter>

        <Chapter chapter="skills" width="wide">
          {group(t("Skills pour apprendre vos tâches à Claude", "Skills to teach Claude your tasks"), t("Votre IA livre un vrai fichier Word, Excel ou PowerPoint, à votre manière.", "Your AI hands you a real Word, Excel or PowerPoint file, your way."), arrow("/skills", t(`Voir les ${skillTotal}`, `See the ${skillTotal}`)))}
          <ul className={styles.recoGrid}>
            {skills.map((skill, index) => (
              <li key={skill.slug} className={styles.recoCard}>
                <div className={styles.recoHead}>
                  <span className={styles.recoName}>
                    <span className={styles.tilePastille} data-palette={TASK_PALETTE[(index + 1) % 4]} aria-hidden="true">{SKILL_ICON[skill.slug] ?? <FileText />}</span>
                    {link(`/skills/${skill.slug}`, styles.adviceTitle, skill.display_name ? say(lang, skill.display_name) : skill.name)}
                  </span>
                  {skill.grade && <span className={styles.gradeLetter}>{t("Note", "Grade")} {skill.grade}</span>}
                </div>
                {skill.for && <p className={styles.meta}><span className={styles.strong}>{t("Pour : ", "For: ")}</span>{lower(say(lang, skill.for))}</p>}
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter chapter="plans" width="wide">
          {group(t("Exemples de plans par métier", "Plan examples by trade"), t("Un clic remplit la phrase du haut avec ce plan.", "One click fills the sentence at the top with this plan."), null)}
          <ul className={styles.planGrid}>
            {PLAN_EXAMPLES.map((p) => (
              <li key={p.id} className={styles.planCard}>
                <button type="button" className={styles.planPick} onClick={() => choose(p)} aria-pressed={plan.id === p.id}>
                  <span className={styles.recoName}><span className={styles.tilePastille} data-palette={p.palette} aria-hidden="true">{p.icon}</span><span className={styles.adviceTitle}>{pick(p.title)}</span></span>
                </button>
                <span className={styles.chip}>{pick(LEVELS.find((l) => l.id === p.level)!.label)}</span>
                <div><p className={styles.cueLabel}>{t("Gain n°1", "First gain")}</p><p className={styles.cueValue}>{pick(p.gain)}</p></div>
                <div><p className={styles.cueLabel}>{t("Ensuite", "Next")}</p><p className={styles.cueValue}>{pick(p.next)}</p></div>
                <div><p className={styles.cueLabel}>{t("À éviter", "Avoid")}</p><p className={styles.cueValue}>{pick(p.avoid)}</p></div>
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter id="comprendre" chapter="faq" width="wide">
          <div className={styles.hubHead}><h2 className={styles.hubTitle}>{t("Comprendre en 1 minute", "Understand in 1 minute")}</h2></div>
          <dl className={styles.faq}>
            {faq.map(([q, a, to, label]) => (
              <div key={q} className={styles.faqItem}><dt className={styles.step3Title}>{q}</dt><dd className={styles.reading}>{a}</dd><dd>{arrow(to, label)}</dd></div>
            ))}
          </dl>
        </Chapter>

        <Chapter chapter="security" width="wide">
          <div className={styles.solidBand}>
            <span className={styles.bigGrade} aria-hidden="true"><ShieldCheck /></span>
            <div className={styles.solidText}>
              <p className={styles.step3Title}>{t("Chaque serveur et chaque skill est lu avant d'être recommandé.", "Every server and every skill is read before it is recommended.")}</p>
              <p className={styles.reading}>{t("Nous ne recommandons pas : un skill dont la licence interdit de le partager, un serveur sans éditeur officiel.", "We do not recommend: a skill whose licence forbids sharing it, a server without an official vendor.")}</p>
              <p className={styles.meta}>{t(`Vérifié le ${date}. `, `Checked on ${date}. `)}{arrow("/skills/docx#analyse", t("Notre méthode d'analyse", "Our analysis method"))}</p>
            </div>
          </div>
        </Chapter>
      </Chapters>
    </div>
  );
}

