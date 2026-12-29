import { useEffect, useState } from "react";
import { TextButton } from "@/ds/Button/Button";
import { Checkbox } from "@/ds/Field/Field";
import { NoticeText } from "@/ds/Notice/Notice";
import { useAccountExperience } from "@/components/account/AccountExperienceProvider";
import { STACK_ALERTS_ENABLED } from "@/config/features";
import { useLang } from "@/hooks/useLang";
import { useStackAccount } from "@/hooks/useStackAccount";
import { trackEvent } from "@/lib/analytics";
import { loadStackAlerts, saveStackAlerts } from "@/lib/stackAlertsApi";

const tokenOf = async (read: () => Promise<string | null>) => { const token = await read(); if (!token) throw new Error("ACCOUNT_SESSION_INVALID"); return token; };

/**
 * « Me prévenir par e-mail » (29/12/2026): asked for by the person, never ticked in advance. A visitor is offered an
 * account first: the message needs a confirmed address, and the stack saved online.
 */
export default function StackAlertOptIn({ placement }: { placement: "tile" | "settings" }) {
  const account = useStackAccount(), experience = useAccountExperience();
  const { t, lang } = useLang();
  const userId = account.user?.id ?? null, getAccessToken = account.getAccessToken;
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "load-error" | "save-error">("idle");
  const active = STACK_ALERTS_ENABLED && account.enabled;
  useEffect(() => {
    setEnabled(null); setState("idle");
    if (!active || !userId) return;
    const controller = new AbortController();
    tokenOf(getAccessToken).then((token) => loadStackAlerts(token, controller.signal))
      .then((value) => { if (!controller.signal.aborted) setEnabled(value); }, () => { if (!controller.signal.aborted) setState("load-error"); });
    return () => controller.abort();
  }, [active, userId, getAccessToken]);

  if (!active) return null;
  if (!userId) return <span><TextButton arrow onClick={() => { trackEvent("stack_alert_signup"); experience.openAuth("signup"); }}>{t("Être prévenu par e-mail : créer un compte gratuit", "Get an e-mail before each date: create a free account")}</TextButton></span>;
  if (state === "load-error") return <NoticeText>{t("Les alertes par e-mail ne répondent pas pour le moment.", "E-mail alerts are not answering right now.")}</NoticeText>;
  const change = async (next: boolean) => {
    setState("busy");
    try {
      const saved = await saveStackAlerts(await tokenOf(getAccessToken), next, lang === "fr" ? "fr" : "en");
      setEnabled(saved); setState("idle"); trackEvent("stack_alert_set", { enabled: saved, source: placement });
    } catch { setState("save-error"); }
  };
  return <div>
    <Checkbox checked={enabled ?? false} disabled={enabled === null || state === "busy"} onChange={(event) => void change(event.target.checked)}
      label={t("Me prévenir par e-mail", "Tell me by e-mail")}
      note={t("Une semaine avant chaque date, et quand un éditeur annonce un nouveau prix. Rien d'autre.", "A week before each date, and when a publisher announces a new price. Nothing else.")} />
    <div role="status">{state === "save-error" && <NoticeText>{t("Le choix n'a pas été enregistré. Réessayez.", "Your choice was not saved. Try again.")}</NoticeText>}</div>
  </div>;
}
