import { useId } from "react";
import styles from "./Medal.module.css";

/** Ten round lobes on a 24 box. */
const SEAL = "M12 2.4A3.06 3.06 0 0 1 17.64 4.23A3.06 3.06 0 0 1 21.13 9.03A3.06 3.06 0 0 1 21.13 14.97A3.06 3.06 0 0 1 17.64 19.77A3.06 3.06 0 0 1 12 21.6A3.06 3.06 0 0 1 6.36 19.77A3.06 3.06 0 0 1 2.87 14.97A3.06 3.06 0 0 1 2.87 9.03A3.06 3.06 0 0 1 6.36 4.23A3.06 3.06 0 0 1 12 2.4Z";
/** The mark inside the seal: change this one path to change the medal. */
const MARK = "m8 12.3 2.8 2.8 5.3-5.6";

/**
 * A partner's medal, after its name: a small scalloped seal in the hero's blue to violet (Michael, 30/12/2026).
 * Its word (« Sponsorisé » when the place is paid) appears, tiny, when the row is hovered or focused. Screen readers
 * always get it, and a touch screen, which has no hover, always shows it.
 */
export default function Medal({ label }: { label: string }) {
  const fill = useId();
  return (
    <span className={styles.medal}>
      <svg className={styles.seal} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <linearGradient id={fill} x1="0" y1="0" x2="1" y2="1">
          <stop className={styles.from} />
          <stop className={styles.to} offset="1" />
        </linearGradient>
        <path d={SEAL} fill={`url(#${fill})`} />
        <path className={styles.mark} d={MARK} />
      </svg>
      <span className={styles.label}>{label}</span>
    </span>
  );
}
