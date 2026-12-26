import { Link } from "@/lib/routerLinks";
import { ChevronRight } from "@/lib/icons";
import ToolLogo from "@/components/ToolLogo";
import { useLang } from "@/hooks/useLang";
import type { ToolSummary } from "@/hooks/useSupabaseData";
import { linkClass, LinkArrow } from "@/ds/Button/Button";
import { say, typo, type Lang, type Pair, type SafetyLevel } from "@/lib/agents";
import stackKits from "@/data/agents/stack_kits.json";

type KitSkill = { slug: string; name: Pair; host_tool: string; line: Pair; minutes?: number; safety?: SafetyLevel };
type KitServer = { slug: string; name: string; host_tool: string; line: Pair };
type StackKit = { intro: Pair; claude_only: boolean; skills: KitSkill[]; servers: KitServer[] };
const KITS = stackKits as unknown as Record<string, StackKit | undefined>;

/** What the skill's safety level asks of you, in words that stand alone on a row. */
const CARE: Record<SafetyLevel, Pair> = {
  safe: { fr: "ni script ni internet", en: "no script, no internet" },
  review: { fr: "relis le résultat", en: "check the result" },
  careful: { fr: "va sur internet, vérifie avant de l'utiliser", en: "goes online, check before you use it" },
};

/**
 * The trade's kit on its stack (26/12/2026): the skill to start with, two for later, and the MCP servers of tools this
 * stack already holds. Same rows as « Quel outil pour quoi ? ». A stack without a kit shows nothing.
 */
export default function StackAiKit({ slug, toolBySlug }: { slug: string; toolBySlug: Map<string, ToolSummary> }) {
  const { lang: rawLang, prefix } = useLang();
  const lang: Lang = rawLang === "en" ? "en" : "fr";
  // French typography only: English takes no space before a question mark.
  const fx = (text: string) => (lang === "en" ? text : typo(text));
  const t = (fr: string, en: string) => fx(lang === "en" ? en : fr);
  const kit = KITS[slug];
  if (!kit) return null;
  const rows = [
    ...kit.skills.map((skill, i) => ({
      key: skill.slug, to: `/skills/${skill.slug}`, host: skill.host_tool, name: say(lang, skill.name), line: say(lang, skill.line), kind: "Skill",
      status: i === 0 ? t("Commence ici", "Start here") : t("Pour la suite", "For later"),
      tip: [skill.minutes ? t(`${skill.minutes} min à installer`, `${skill.minutes} min to install`) : null, skill.safety ? fx(say(lang, CARE[skill.safety])) : null].filter(Boolean).join(" · "),
    })),
    ...kit.servers.map((server) => ({
      key: server.slug, to: `/mcp/${server.slug}`, host: server.host_tool, name: server.name, line: say(lang, server.line),
      kind: t("Serveur MCP", "MCP server"), status: t("Dans ta stack", "In your stack"), tip: "",
    })),
  ];
  return (
    <section id="assistant-ia" className="sg-section">
      <div className="sg-section-heading"><span className="sg-eyebrow">05 / {t("Ton assistant IA", "Your AI assistant")}</span><h2>{t("Que lui confier dans cette stack ?", "What can it take on in this stack?")}</h2></div>
      <div className="sg-editorial">
        <p>{fx(say(lang, kit.intro))}</p>
      </div>
      <ul className="sg-apps">
        {rows.map((row) => (
          <li key={row.key} className="sg-apps-item">
            <Link className="sg-app" to={`${prefix}${row.to}`}>
              <ToolLogo tool={toolBySlug.get(row.host) ?? { name: row.host, slug: row.host }} size={56} className="sg-app-icon" />
              <span className="sg-app-body">
                <span className="sg-app-role">{row.kind}<span className="sg-app-status">{row.status}</span></span>
                <h3 className="sg-app-name">{row.name}</h3>
                <span className="sg-app-reason">{fx(row.line)}</span>
                {row.tip && <span className="sg-app-tip">{row.tip}</span>}
              </span>
              <ChevronRight size={18} className="sg-app-chevron" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <p className="sg-budget-note">
        {t("Un skill apprend une méthode à ton assistant. Un serveur MCP lui donne accès à un outil.", "A skill teaches your assistant a method. An MCP server gives it access to a tool.")}
        {kit.claude_only && <> {t("Ces skills s'installent dans Claude.", "These skills install in Claude.")}</>}
      </p>
      <p className="sg-budget-note">
        <Link to={`${prefix}/agents/start`} className={linkClass()}>{t("Les outils IA, en clair", "AI tools, plainly")}<LinkArrow shown /></Link>
      </p>
    </section>
  );
}
