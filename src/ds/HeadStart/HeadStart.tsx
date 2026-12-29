import type { ReactNode } from "react";
import styles from "./HeadStart.module.css";

export type Way = { icon: ReactNode; label: string; when: string; text: string };
export type Offer = { icon: ReactNode; label: string; title: string; text: string; note?: string; action?: ReactNode };

/** One full-width card: what it is, what it gives, its button. `lead` rings it in blue: what the person already has. */
export function OfferCard({ icon, label, title, text, note, action, lead = false }: Offer & { lead?: boolean }) {
  return (
    <div className={styles.other} data-lead={lead || undefined}>
      <div>
        <p className={styles.label}><span className={styles.icon} aria-hidden="true">{icon}</span>{label}</p>
        <p className={styles.when}>{title}</p>
        <p className={styles.text}>{text}</p>
        {note && <p className={styles.promise}>{note}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

/** Cards one under the other, with the air of the page after a submission. */
export function OfferStack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}

/** Two ways to wait, side by side, the faster one ringed in blue; then the main action, what removes the risk and the terms; a stronger offer on its own card; the way out last. */
export default function HeadStart({ name, label, slow, fast, action, promise, terms, exit, other }: {
  /** For the page and its tests: data-head-start="fast-track". */
  name?: string;
  label: string; slow: Way; fast: Way; action: ReactNode; promise: string; terms: string; exit: ReactNode;
  /** The stronger offer, on its own full-width card. */
  other?: Offer;
}) {
  return (
    <section className={styles.offer} aria-label={label} data-head-start={name ?? ""}>
      <div className={styles.ways}>
        {[slow, fast].map((way) => (
          <div key={way.label} className={styles.way} data-lead={way === fast || undefined}>
            <p className={styles.label}><span className={styles.icon} aria-hidden="true">{way.icon}</span>{way.label}</p>
            <p className={styles.when}>{way.when}</p>
            <p className={styles.text}>{way.text}</p>
          </div>
        ))}
      </div>
      <div className={styles.act}>
        <div className={styles.action}>{action}</div>
        <div className={styles.reassure}>
          <p className={styles.promise}>{promise}</p>
          <p className={styles.terms}>{terms}</p>
        </div>
      </div>
      {other && <OfferCard {...other} />}
      <div>{exit}</div>
    </section>
  );
}
