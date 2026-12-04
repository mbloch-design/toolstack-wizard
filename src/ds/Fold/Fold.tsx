import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "@/lib/icons";
import { Collapse } from "../Motion/Motion";
import styles from "./Fold.module.css";

/** A fold (R4, 27/11/2026; the convention, 02/12/2026): the whole row is the button, full width of its column under a hairline, an optional 16 pictogram and the label at the left, the chevron at the right edge, turning when it opens. A real button (aria-expanded, aria-controls), the content animated by the system's Collapse. */
export default function Fold({ label, children, onOpenChange, defaultOpen = false, group = false, icon }: { label: string; children: ReactNode; /** A 16 pictogram at the left of the label (« aide »). */ icon?: ReactNode; onOpenChange?: (open: boolean) => void; /** Open at first (a filter group in use). */ defaultOpen?: boolean; /** A group in a column of filters: the whole row is the button, 14 medium, the chevron at the end. */ group?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const panel = useId();
  const toggle = () => { setOpen(!open); onOpenChange?.(!open); };
  return (
    <div className={styles.fold} data-open={open || undefined} data-group={group || undefined}>
      <button type="button" className={styles.trigger} aria-expanded={open} aria-controls={panel} onClick={toggle}>
        <span className={styles.label}>{icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}<span>{label}</span></span>
        <ChevronDown size={16} strokeWidth={1.5} className={styles.chevron} aria-hidden="true" />
      </button>
      <div id={panel}><Collapse open={open}><div className={styles.body}>{children}</div></Collapse></div>
    </div>
  );
}
