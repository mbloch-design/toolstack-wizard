import type { ReactNode } from "react";
import styles from "./HeadStart.module.css";

export type Way = { label: string; when: string; text: string };

/** Two ways to wait, side by side, the faster one ringed in blue; then the one action, what removes the risk, the terms and the way out. */
export default function HeadStart({ name, label, slow, fast, action, promise, terms, exit }: {
  /** For the page and its tests: data-head-start="fast-track". */
  name?: string;
  label: string; slow: Way; fast: Way; action: ReactNode; promise: string; terms: string; exit: ReactNode;
}) {
  return (
    <section className={styles.offer} aria-label={label} data-head-start={name ?? ""}>
      <div className={styles.ways}>
        {[slow, fast].map((way) => (
          <div key={way.label} className={styles.way} data-lead={way === fast || undefined}>
            <p className={styles.label}>{way.label}</p>
            <p className={styles.when}>{way.when}</p>
            <p className={styles.text}>{way.text}</p>
          </div>
        ))}
      </div>
      <div className={styles.act}>
        <div className={styles.action}>{action}</div>
        <p className={styles.promise}>{promise}</p>
        <p className={styles.terms}>{terms}</p>
      </div>
      <div>{exit}</div>
    </section>
  );
}
