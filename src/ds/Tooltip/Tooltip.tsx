import * as RadixTooltip from "@radix-ui/react-tooltip";
import type { ReactElement, ReactNode } from "react";
import { Info } from "@/lib/icons";
import styles from "./Tooltip.module.css";

/**
 * The tooltip (planche, « Infobulle »): on hover or keyboard focus, a small ink note rises 4 px as it fades in.
 * It only explains: what it says is never the only way to know it (the control keeps its own name).
 */
export default function Tooltip({ label, side = "top", children }: { label: ReactNode; side?: "top" | "right" | "bottom" | "left"; children: ReactElement }) {
  return (
    <RadixTooltip.Provider delayDuration={250} skipDelayDuration={200}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content className={styles.tip} side={side} sideOffset={10} data-side={side}>
{label}</RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}

/** A discreet « i » after a claim that has a condition: hover or focus says it, a click or a tap opens the page that details it, in a new tab. */
export function InfoLink({ label, href, newTab }: { label: string; href: string;
  /** For screen readers, after the label (« nouvel onglet »). */
  newTab: string }) {
  return <Tooltip label={label}><a className={styles.info} href={href} target="_blank" rel="noopener" aria-label={`${label} (${newTab})`}><Info aria-hidden /></a></Tooltip>;
}
