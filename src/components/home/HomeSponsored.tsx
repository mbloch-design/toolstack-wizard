import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@/lib/routerLinks";
import { activePlacements } from "@/data/catalogPlacements";
import ToolLogo from "@/components/ToolLogo";
import Medal from "@/ds/Medal/Medal";
import Tag from "@/ds/Tag/Tag";
import { displayText } from "@/lib/typography";

type HomeTool = { id: string; slug?: string; name: string; shortDescription?: string; shortDescriptionEn?: string };

type Translate = (fr: string, en: string) => string;
type Props = { tools: HomeTool[]; lang: string; prefix: string; t: Translate };

/**
 * Only entries marked `sponsored` in catalogPlacements.ts get in, so an editorial pick can never pass for one, nor the
 * other way round. Drawn after mount: the page is prerendered, and a deal that ended since the build must not show.
 */
function usePaid(placement: string, tools: HomeTool[], max: number) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  return useMemo(() => !today ? [] : activePlacements(today)
    .filter((entry) => entry.placement === placement && entry.sponsored)
    .flatMap((entry) => {
      const tool = tools.find((candidate) => (candidate.slug || candidate.id) === entry.slug);
      return tool ? [{ entry, tool }] : [];
    }).slice(0, max), [today, tools, placement, max]);
}

function PaidRow({ entry, tool, lang, prefix, mark }: ReturnType<typeof usePaid>[number] & { lang: string; prefix: string; mark: ReactNode }) {
  return (
    <li>
      <Link to={`${prefix}/tool/${entry.slug}`} className="v2-shelf-pick">
        <ToolLogo tool={tool as any} size={52} className="v2-shelf-pick-logo" alt="" />
        <span className="v2-shelf-pick-copy">
          <span className="v2-shelf-pick-name">{tool.name} {mark}</span>
          <span className="v2-shelf-pick-take">{displayText((lang === "en"
            ? entry.pitchEn || tool.shortDescriptionEn : entry.pitchFr || tool.shortDescription) || "", lang)}</span>
        </span>
      </Link>
    </li>
  );
}

/** The paid place of one need: it takes the third row from the last editorial pick (`children`), which returns when the
 * deal ends. Always three rows; the medal tells it apart (Michael, 30/12/2026). */
export function HomeNeedSponsored({ categoryId, tools, lang, prefix, t, children }: Props & { categoryId: string; children?: ReactNode }) {
  const [item] = usePaid(`home:${categoryId}`, tools, 1);
  return item ? <PaidRow {...item} lang={lang} prefix={prefix} mark={<Medal label={t("Sponsorisé", "Sponsored")} />} /> : <>{children}</>;
}

/**
 * The paid slot of the homepage (« Mise en avant », from $99). Nothing at all while nobody has paid: no title, no gap.
 */
export default function HomeSponsored({ tools, lang, prefix, t }: Props) {
  const items = usePaid("home", tools, 3);
  if (items.length === 0) return null;
  return (
    <section className="v2-catalog-section" aria-labelledby="home-sponsored-title">
      <div className="v2-section-head">
        <div className="v2-section-heading-copy">
          <h2 id="home-sponsored-title" className="v2-section-title">{t("Sponsorisé", "Sponsored")}</h2>
          <p>{t("Ces éditeurs ont payé pour être ici. Leur note n’en dépend pas.", "These vendors paid to be here. It doesn't affect their score.")}</p>
        </div>
      </div>
      <ul className="v2-shelf-picks v2-watch-list">
        {items.map((item) => <PaidRow key={item.entry.slug} {...item} lang={lang} prefix={prefix} mark={<Tag>{t("Sponsorisé", "Sponsored")}</Tag>} />)}
      </ul>
    </section>
  );
}
