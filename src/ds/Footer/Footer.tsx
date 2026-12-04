import { forwardRef, useId, useState, type ReactNode } from "react";
import { ButtonArrow, buttonAttrs } from "../Button/Button";
import type { ShellLink, ShellLinkProps } from "../Shell/Shell";
import styles from "./Footer.module.css";

/*
 * The site's footer, the signature at the end of every page (Michael, 04/12/2026: « digne d'une entreprise du CAC 40
 * dans le monde de l'IA, c'est la signature de ToolTrim »). The page above ends as a white sheet with rounded corners;
 * the footer lies on the grey of the navigation (rule of 11/11/2026). Four parts, in this order:
 *   1. the promise: the claim in 42 with its gesture, one line of voice, one action;
 *   2. the index: every place of the site, in groups of three to five, in 14 (a heading in ink, links a shade lighter);
 *   3. the rail: © and the legal pages in 14 (a shade lighter, never grey), the language in words;
 *   4. the cut: the wordmark set very large, already trimmed along the dashed line, on a computer only (Michael,
 *      04/12/2026: « il manque un twist », then « la coupe ordinateur ; sans animation »).
 * Directory badges show on the home page only (they are checked there), in a quiet strip above the rail.
 * Router-free: every link is drawn by `link`, so the site passes its router link and Storybook a plain anchor.
 */

export type FooterLink = { label: string; to: string };
export type FooterGroup = { id: string; title: string; links: FooterLink[] };
export type FooterBadge = { href: string; rel: string; label: string; src: string; alt: string; width: number; height: number; title?: string; fallback?: string };
export type FooterLegal = { label: string; to?: string; onClick?: () => void };
export type FooterLanguage = { code: string; label: string; to: string; current?: boolean; title?: string };

const PlainLink: ShellLink = forwardRef<HTMLAnchorElement, ShellLinkProps>(function PlainLink({ to, children, ...rest }, ref) {
  return <a ref={ref} href={to} {...rest}>{children}</a>;
});

/**
 * The cut, the footer's last word, on a computer only (Michael, 04/12/2026: « go pour la coupe ordinateur ; sans
 * animation »). The wordmark, white on the grey, signs the page like the name at the end of a letter, already trimmed:
 * the dashed line blue, the strip under it gone. No motion. Drawn by a mask (the letters live once, in the CSS), so
 * each prerendered page carries a few tags only.
 */
function Cut({ home, label, link: Link }: { home: string; label: string; link: ShellLink }) {
  return (
    <Link to={home} className={styles.cut} aria-label={label}>
      <span className={styles.cutKeep} aria-hidden="true" />
      <span className={styles.cutLine} aria-hidden="true" />
    </Link>
  );
}

/** A group of the index. On a phone it folds under its heading (a row of 44 that opens), on a wider screen it is a column. */
function Group({ group, link: Link }: { group: FooterGroup; link: ShellLink }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  return (
    <section className={styles.group} data-open={open || undefined} aria-labelledby={`${listId}-title`}>
      <h2 id={`${listId}-title`} className={styles.groupTitle}>
        <span className={styles.groupName}>{group.title}</span>
        <button type="button" className={styles.groupToggle} aria-expanded={open} aria-controls={listId} onClick={() => setOpen((value) => !value)}>
          <span>{group.title}</span>
          <svg className={styles.groupChevron} viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
        </button>
      </h2>
      <ul id={listId} className={styles.groupList}>
        {group.links.map((item) => <li key={item.to}><Link to={item.to} className={styles.indexLink}>{item.label}</Link></li>)}
      </ul>
    </section>
  );
}

export default function Footer({ link: Link = PlainLink, logo, cut = false, home, homeLabel, signature, gesture, voice, action, indexLabel, groups, badges, badgesLabel, copyright, legal, languages, languagesLabel, languageIcon }: {
  link?: ShellLink;
  /** A small wordmark above the promise, a link home. Left out when the cut signs the footer. */
  logo?: ReactNode;
  /** End with the cut, on a computer: the wordmark set very large, already trimmed, a link home. */
  cut?: boolean;
  home: string;
  homeLabel: string;
  /** The promise, said in 42; the gesture follows its last word. */
  signature: string;
  gesture?: ReactNode;
  voice?: string;
  /** The one action of the footer, already drawn (the site passes its router link with the button's look). */
  action?: ReactNode;
  indexLabel: string;
  groups: FooterGroup[];
  /** Directory badges: kept in the HTML where they are checked (the home page). */
  badges?: FooterBadge[];
  badgesLabel?: string;
  copyright: string;
  legal: FooterLegal[];
  languages: FooterLanguage[];
  languagesLabel: string;
  languageIcon?: ReactNode;
}) {
  const cutAt = signature.lastIndexOf(" ") + 1;
  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.inner}>
        <div className={styles.signature}>
          <div className={styles.promise}>
            {logo && <Link to={home} className={styles.home} aria-label={homeLabel}>{logo}</Link>}
            {/* The gesture follows the last word, even when the line wraps. */}
            <p className={styles.claim}>{signature.slice(0, cutAt)}<span className={styles.claimEnd}>{signature.slice(cutAt)}{gesture}</span></p>
            {voice && <p className={styles.voice}>{voice}</p>}
          </div>
          {action && <div className={styles.action}>{action}</div>}
        </div>

        <nav className={styles.index} aria-label={indexLabel}>
          {groups.map((group) => <Group key={group.id} group={group} link={Link} />)}
        </nav>

        {badges && badges.length > 0 && (
          <section className={styles.badges} aria-label={badgesLabel}>
            {badgesLabel && <p className={styles.badgesLabel}>{badgesLabel}</p>}
            <ul className={styles.badgeList}>
              {badges.map((badge) => (
                <li key={badge.href}>
                  <a href={badge.href} target="_blank" rel={badge.rel} title={badge.title} className={styles.badge} aria-label={badge.label}>
                    <img src={badge.src} alt={badge.alt} width={badge.width} height={badge.height} loading="lazy" decoding="async"
                      onError={badge.fallback ? (event) => { event.currentTarget.hidden = true; event.currentTarget.parentElement?.setAttribute("data-fallback", badge.fallback as string); } : undefined} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className={styles.rail}>
          <p className={styles.legal}>
            <span>{copyright}</span>
            {legal.map((item) => item.to
              ? <Link key={item.label} to={item.to} className={styles.legalLink}>{item.label}</Link>
              : <button key={item.label} type="button" className={styles.legalLink} onClick={item.onClick}>{item.label}</button>)}
          </p>
          <nav className={styles.languages} aria-label={languagesLabel}>
            {languageIcon && <span className={styles.languageIcon} aria-hidden="true">{languageIcon}</span>}
            {languages.map((language) => language.current
              ? <span key={language.code} className={styles.language} aria-current="true" lang={language.code}>{language.label}</span>
              : <Link key={language.code} to={language.to} className={styles.language} hrefLang={language.code} lang={language.code} title={language.title}>{language.label}</Link>)}
          </nav>
        </div>

        {cut && <Cut home={home} label={homeLabel} link={Link} />}
      </div>
    </footer>
  );
}

/** The footer's action: a router link with the system's primary button look and its arrow. */
export function footerActionAttrs() {
  return buttonAttrs("primary");
}
export { ButtonArrow as FooterActionArrow };
