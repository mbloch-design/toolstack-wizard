import { useState, type ReactNode } from "react";
import { ArrowUpRight, Code2, FileText, Palette, PenLine, Database, UserRound } from "@/lib/icons";
import { say, skillTitle, typo, type Lang, type Pair, type SkillSheet } from "@/lib/agents";
import { ClientMark, CopyBlock, Sources, SkillBrief, SkillPlug, pageTitles } from "../AgentSheet/AgentSheet";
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

export function SkillsEntryView({ lang, howto, needs, publishers, link, allHref }: {
  lang: Lang; howto: HowToTable; needs: GuideNeed[];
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

        {Object.keys(howto).length > 0 && (
          <Chapter chapter="plug" width="wide" title={t("Comment en ajouter un", "How to add one")}
            lead={t("Les étapes que les éditeurs donnent eux-mêmes, selon l'endroit où vous utilisez l'IA.", "The steps the vendors give themselves, depending on where you use AI.")}>
            <HowToAdd howto={howto} lang={lang} />
          </Chapter>
        )}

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
        {vendor.groups.map((group) => (
          <Chapter key={group.id} chapter="group" width="wide" title={say(lang, group.title)} lead={say(lang, group.lead)}>
            <ul className={styles.adviceCards}>
              {group.skills.map((slug) => by.get(slug)).filter((skill): skill is SkillSheet => !!skill).map((skill) => (
                <GuideCard key={skill.slug} icon={group.code ? <Code2 /> : <FileText />} palette={group.code ? "butter" : "sky"} title={skillTitle(skill, lang)}
                  action={link(`/skills/${skill.slug}`, linkClass(), <>{t("Voir le skill", "See the skill")}<LinkArrow shown /></>)}>
                  {raise(say(lang, skill.summary))}
                </GuideCard>
              ))}
            </ul>
          </Chapter>
        ))}
      </Chapters>
    </div>
  );
}
