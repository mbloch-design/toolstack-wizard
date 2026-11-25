import { useState, type ReactNode } from "react";
import { ArrowUpRight, Code2, FileText, Palette, PenLine, Database, Plug, UserRound } from "@/lib/icons";
import { say, skillTitle, typo, type Lang, type Pair, type SkillSheet } from "@/lib/agents";
import { ClientMark, CopyBlock, Sources, SkillBrief, SkillCues, SkillPlug, pageTitles, skillCues } from "../AgentSheet/AgentSheet";
import { CLIENTS, clientLabel, type ClientId } from "@/lib/agentClients";
import { LinkArrow, linkClass } from "../Button/Button";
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
export type GuideKit = { id: string; status: "ready" | "soon"; title: Pair; lead: Pair; intro: Pair; first: string; next: string[] };
export type HowTo = { source: string; steps: Pair[]; commands?: string[] };
export type HowToTable = Partial<Record<ClientId, HowTo>>;

const raise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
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

/** « Outils pour l'IA »: a short fork, not a mixed shelf. The AI acts in your tools (MCP), or does a task better (skills). */
export function AgentsForkView({ lang, link }: { lang: Lang; link: GuideLink }) {
  const t = (fr: string, en: string) => typo(lang === "en" ? en : fr);
  return (
    <div className={styles.sheet} data-agent-sheet="fork">
      <Chapters>
        <Chapter chapter="head" as="header">
          <h1 className={styles.title}>{t("Outils pour l'IA", "Tools for AI")}</h1>
          <p className={styles.lead}>{t("Deux choses différentes pour aider votre assistant IA. Dites ce que vous voulez qu'il fasse, et suivez le bon chemin.", "Two different things to help your AI assistant. Say what you want it to do, and follow the right path.")}</p>
        </Chapter>
        <Chapter chapter="fork" width="wide">
          <ul className={styles.adviceCards}>
            <GuideCard icon={<Plug />} palette="sky" title={t("Brancher vos outils", "Plug in your tools")}
              action={link("/mcp", linkClass(), <>{t("Voir les serveurs MCP", "See the MCP servers")}<LinkArrow shown /></>)}>
              {t("Votre IA doit agir dans vos outils : lire vos pages Notion, voir vos factures. Un serveur MCP l'y branche, et vous voyez ce qu'elle pourra toucher.", "Your AI has to act in your tools: read your Notion pages, see your invoices. An MCP server plugs it in, and you see what it will be able to touch.")}
            </GuideCard>
            <GuideCard icon={<FileText />} palette="mint" title={t("Ajouter des skills", "Add skills")}
              action={link("/skills", linkClass(), <>{t("Voir les skills", "See the skills")}<LinkArrow shown /></>)}>
              {t("Votre IA doit mieux faire une tâche : un devis, un compte rendu. Un skill lui apprend la méthode, sans toucher à vos comptes.", "Your AI has to do a task better: a quote, a report. A skill teaches it the method, without touching your accounts.")}
            </GuideCard>
          </ul>
        </Chapter>
      </Chapters>
    </div>
  );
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

export function SkillKitView({ lang, kit, first, next, link, reportHref }: { lang: Lang; kit: GuideKit; first: SkillSheet; next: SkillSheet[]; link: GuideLink; reportHref: string }) {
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
        <Chapter chapter="annex" tone="notes" width="wide">
          <Sources lang={lang} reportHref={reportHref} groups={[{ title: t("Pages des éditeurs", "Vendors' pages"), links: pageTitles(sources, lang) }]} />
        </Chapter>
      </Chapters>
    </div>
  );
}
