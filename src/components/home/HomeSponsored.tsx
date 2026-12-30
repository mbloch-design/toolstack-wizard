import { useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/routerLinks";
import { activePlacements } from "@/data/catalogPlacements";
import ToolLogo from "@/components/ToolLogo";
import Medal from "@/ds/Medal/Medal";
import Tag from "@/ds/Tag/Tag";
import { displayText } from "@/lib/typography";

type HomeTool = { id: string; slug?: string; name: string; shortDescription?: string; shortDescriptionEn?: string };

/**
 * The paid slot of the homepage (« Mise en avant », from $99). Nothing at all while nobody has paid: no title, no gap.
 * Only entries marked `sponsored` or `medal` in catalogPlacements.ts get in, so an editorial pick can never pass for
 * one. A partner wears a medal instead of the tag; when the place is paid, the medal says « Sponsorisé » beside it. Drawn after mount: the page is prerendered, and a deal that ended since the build must not show.
 */
export default function HomeSponsored({ tools, lang, prefix, t }: { tools: HomeTool[]; lang: string; prefix: string; t: (fr: string, en: string) => string }) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const items = useMemo(() => !today ? [] : activePlacements(today)
    .filter((entry) => entry.placement === "home" && (entry.sponsored || entry.medal))
    .flatMap((entry) => {
      const tool = tools.find((candidate) => (candidate.slug || candidate.id) === entry.slug);
      return tool ? [{ entry, tool }] : [];
    }).slice(0, 3), [today, tools]);
  if (items.length === 0) return null;
  const partners = items.every(({ entry }) => entry.medal);
  return (
    <section className="v2-catalog-section" aria-labelledby="home-sponsored-title">
      <div className="v2-section-head">
        <div className="v2-section-heading-copy">
          <h2 id="home-sponsored-title" className="v2-section-title">{partners
            ? items.length > 1 ? t("Partenaires", "Partners") : t("Partenaire", "Partner")
            : t("Sponsorisé", "Sponsored")}</h2>
          {!partners && <p>{t("Ces éditeurs ont payé pour être ici. Leur note n’en dépend pas.", "These vendors paid to be here. It doesn't affect their score.")}</p>}
        </div>
      </div>
      <ul className="v2-shelf-picks v2-watch-list">
        {items.map(({ entry, tool }) => (
          <li key={entry.slug}>
            <Link to={`${prefix}/tool/${entry.slug}`} className="v2-shelf-pick">
              <ToolLogo tool={tool as any} size={52} className="v2-shelf-pick-logo" alt="" />
              <span className="v2-shelf-pick-copy">
                <span className="v2-shelf-pick-name">{tool.name} {entry.medal
                  ? <Medal label={entry.sponsored ? t("Sponsorisé", "Sponsored") : t("Partenaire", "Partner")} showLabel={entry.sponsored} />
                  : <Tag>{t("Sponsorisé", "Sponsored")}</Tag>}</span>
                <span className="v2-shelf-pick-take">{displayText((lang === "en"
                  ? entry.pitchEn || tool.shortDescriptionEn : entry.pitchFr || tool.shortDescription) || "", lang)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
