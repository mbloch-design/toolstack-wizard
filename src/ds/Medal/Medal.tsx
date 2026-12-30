import styles from "./Medal.module.css";

export type MedalProps = {
  /** What the medal stands for, always read aloud. Never a score or an award: a paid place must say so. */
  label: string;
  /** Print the label beside the medal instead of only reading it aloud. */
  showLabel?: boolean;
};

/** A partner's medal, after its name. A plain disc on a ribbon: no star, no figure, nothing that reads as a rating. */
export default function Medal({ label, showLabel = false }: MedalProps) {
  return (
    <span className={styles.medal} title={showLabel ? undefined : label}>
      <svg className={styles.mark} viewBox="0 0 20 24" aria-hidden="true" focusable="false">
        <path className={styles.ribbon} d="M5.5 12 3.5 23l6.5-3.6L16.5 23l-2-11z" />
        <circle className={styles.disc} cx="10" cy="9" r="8.5" />
        <circle className={styles.ring} cx="10" cy="9" r="5.2" />
      </svg>
      <span className={showLabel ? styles.label : styles.hidden}>{label}</span>
    </span>
  );
}
