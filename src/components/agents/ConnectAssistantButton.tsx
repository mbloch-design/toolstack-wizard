import { lazy, Suspense, useState, type ReactNode } from "react";
import Button from "@/ds/Button/Button";
import { useLang } from "@/hooks/useLang";
import { trackEvent } from "@/lib/analytics";

export type ConnectPlace = "home" | "agents" | "ma-stack";
// The window is fetched at the first click: the home page does not carry it.
const ConnectAssistantWindow = lazy(() => import("./ConnectAssistantWindow"));

/** « Connecter mon assistant »: the same window wherever it is placed. `render` when the place has its own button (the home page's hero). */
export default function ConnectAssistantButton({ place, variant = "secondary", render }: {
  place: ConnectPlace; variant?: "primary" | "secondary"; render?: (label: string, open: () => void) => ReactNode;
}) {
  const { t } = useLang();
  const [state, setState] = useState<"idle" | "open" | "closed">("idle");
  const label = t("Connecter mon assistant", "Connect my assistant");
  const open = () => { setState("open"); trackEvent("assistant_connect_open", { place }); };
  return <>
    {render ? render(label, open) : <Button variant={variant} aria-haspopup="dialog" onClick={open}>{label}</Button>}
    {state !== "idle" && <Suspense fallback={null}><ConnectAssistantWindow place={place} open={state === "open"} onClose={() => setState("closed")} /></Suspense>}
  </>;
}
