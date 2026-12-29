import type { ReactNode } from "react";
import { BentoRow, Tile } from "@/ds/Bento/Bento";
import { TextButton } from "@/ds/Button/Button";
import StackAlertOptIn from "@/components/stack/StackAlertOptIn";
import Logo from "@/ds/Logo/Logo";
import { Key } from "@/ds/Narrative/Narrative";
import { ToolRow, ToolRows } from "@/ds/ToolSheet/ToolSheet";
import { downloadRenewal, renewalDay } from "@/components/stack/StackRenewal";
import type { ToolSummary } from "@/hooks/useSupabaseData";
import { localToday, REMINDER_DAYS, upcomingRenewals, type Renewal, type UpcomingRenewal } from "@/lib/stackRenewals";
import { toolKey } from "@/lib/stackView";
import { STACK_ALERTS_ENABLED } from "@/config/features";

const SHOWN = 4;

/**
 * « À venir » (29/12/2026): the subscriptions that come back on their own and the trials about to end, the closest
 * first. A reason to open Ma stack at the right moment: before paying, not after. With no date yet, the tile offers
 * the costliest paid tools, since a wrong renewal costs most there.
 */
export default function StackUpcoming({ lang, entries, spend, format, onOpen }: {
  lang: "fr" | "en";
  entries: { tool: ToolSummary; renewal: Renewal | undefined }[];
  spend: { tool: ToolSummary; amount: number }[];
  format: (amount: number) => string;
  onOpen: (tool: ToolSummary) => void;
}) {
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const dated = upcomingRenewals(entries, localToday());
  const undated = spend.filter((row) => !dated.some((item) => item.tool.id === row.tool.id));
  if (dated.length === 0 && undated.length === 0) return null;
  const next = dated.find((item) => item.days >= 0);
  const count = (days: number) => days === 0 ? t("Aujourd'hui", "Today") : days === 1 ? t("Demain", "Tomorrow") : t(`${days}\u00a0jours`, `${days}\u00a0days`);
  const yearly = (item: UpcomingRenewal<ToolSummary>) => {
    const amount = item.renewal.repeat === "yearly" ? spend.find((row) => row.tool.id === item.tool.id)?.amount : undefined;
    return amount ? ` · ${format(Math.round(amount * 12))}${t("/an", "/yr")}` : "";
  };
  const line = (item: UpcomingRenewal<ToolSummary>) => item.days < 0 ? t(`Terminé le ${renewalDay(item.date, lang)}. Toujours abonné ?`, `Ended on ${renewalDay(item.date, lang)}. Still subscribed?`)
    : `${item.renewal.repeat === "yearly" ? t("Se renouvelle le", "Renews on") : t("Se termine le", "Ends on")} ${renewalDay(item.date, lang)}${yearly(item)}`;
  const open = (tool: ToolSummary) => (className: string, content: ReactNode) => <button type="button" className={className} onClick={() => onOpen(tool)}>{content}</button>;
  return <BentoRow>
    <Tile span={12} card="upcoming" palette="plain" label={t("À venir", "Coming up")}
      statement={next ? <><Key tone={next.days <= REMINDER_DAYS ? "overlap" : "brand"}>{count(next.days)}</Key>{next.days > 1 ? t(` avant ${next.tool.name}`, ` until ${next.tool.name}`) : t(` : ${next.tool.name}`, `: ${next.tool.name}`)}</>
        : dated.length ? t("Une date est passée", "A date has passed") : t("Rien de noté", "Nothing noted")}
      status={{ text: next ? (next.days <= REMINDER_DAYS ? t("C'est le moment de choisir : garder ou arrêter.", "Now is the time to choose: keep or stop.") : t("Mettez un rappel dans votre agenda, et n'y pensez plus.", "Put a reminder in your calendar, then forget about it."))
        : dated.length ? t("Mettez-la à jour, ou effacez-la.", "Update it, or clear it.")
        : t("Un abonnement annuel repart tout seul. Notez sa date et décidez avant de payer, pas après.", "A yearly plan comes back on its own. Write its date and decide before you pay, not after.") }}
      footer={<div style={{ display: "grid", gap: "var(--tt-space-4)" }}>
        <ToolRows>
          {dated.slice(0, SHOWN).map((item) => <ToolRow key={item.tool.id} logo={<Logo tool={item.tool} size={32} />} name={item.tool.name} note={line(item)} renderMain={open(item.tool)}
            action={item.days < 0 ? <TextButton onClick={() => onOpen(item.tool)}>{t("Mettre à jour", "Update")}</TextButton>
              : <TextButton aria-label={t(`Ajouter ${item.tool.name} à mon agenda`, `Add ${item.tool.name} to my calendar`)} onClick={() => downloadRenewal({ slug: toolKey(item.tool), name: item.tool.name }, item.renewal, lang, "tile")}>{t("Agenda", "Calendar")}</TextButton>} />)}
          {dated.length === 0 && undated.slice(0, 3).map(({ tool, amount }) => <ToolRow key={tool.id} logo={<Logo tool={tool} size={32} />} name={tool.name} note={`${format(amount)}${t("/mois", "/mo")}`} renderMain={open(tool)}
            action={<TextButton aria-label={t(`Ajouter la date de ${tool.name}`, `Add the date of ${tool.name}`)} onClick={() => onOpen(tool)}>{t("Ajouter la date", "Add the date")}</TextButton>} />)}
        </ToolRows>
        {dated.length > 0 && undated.length > 0 && <span><TextButton arrow onClick={() => onOpen(undated[0].tool)}>{t(`Noter aussi ${undated[0].tool.name}`, `Add ${undated[0].tool.name} too`)}</TextButton></span>}
        {STACK_ALERTS_ENABLED && dated.length > 0 && <StackAlertOptIn placement="tile" />}
      </div>} />
  </BentoRow>;
}
