import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "@/lib/icons";
import { Collapse } from "../Motion/Motion";
import styles from "./Fold.module.css";

/** A fold (R4, 27/11/2026): a title row with a chevron that turns, the content below. A real button (aria-expanded, aria-controls), the content animated by the system's Collapse. */
export default function Fold({ label, children, onOpenChange, defaultOpen = false, group = false }: { label: string; children: ReactNode; onOpenChange?: (open: boolean) => void; /** Open at first (a filter group in use). */ defaultOpen?: boolean; /** A group in a column of filters: the whole row is the button, 14 medium, the chevron at the end. */ group?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const panel = useId();
  const toggle = () => { setOpen(!open); onOpenChange?.(!open); };
  return (
    <div className={styles.fold} data-open={open || undefined} data-group={group || undefined}>
      <button type="button" className={styles.trigger} aria-expanded={open} aria-controls={panel} onClick={toggle}>
        <span>{label}</span>
        <ChevronDown size={16} strokeWidth={1.5} className={styles.chevron} aria-hidden="true" />
      </button>
      <div id={panel}><Collapse open={open}><div className={styles.body}>{children}</div></Collapse></div>
    </div>
  );
}
