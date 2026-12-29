import { useState } from "react";
import Button from "@/ds/Button/Button";
import Field from "@/ds/Field/Field";
import { Collapse } from "@/ds/Motion/Motion";
import Segmented from "@/ds/Segmented/Segmented";
import EditorLayout, { EditorBlock } from "@/ds/ToolSheet/CostEditor";
import { CardPanel, DisclosureRow } from "@/ds/ToolSheet/ToolSheet";
import { useStackRenewals } from "@/hooks/useStackRenewals";
import { trackEvent } from "@/lib/analytics";
import { SEO_BASE } from "@/lib/seo";
import { isRenewalDate, localToday, longDay, nextRenewalDate, reminderDate, renewalCalendar, type Renewal, type RenewalRepeat } from "@/lib/stackRenewals";

export function renewalDay(date: string, lang: "fr" | "en"): string {
  const year = date.slice(0, 4) !== localToday().slice(0, 4);
  return year ? `${longDay(date, lang)} ${date.slice(0, 4)}` : longDay(date, lang);
}

/** Hands the reminder to the person's own calendar, as a file made in the browser. Nothing is sent. */
export function downloadRenewal(tool: { slug: string; name: string }, renewal: Renewal, lang: "fr" | "en", source: "tile" | "sheet") {
  const file = renewalCalendar({ ...tool, renewal, today: localToday(), lang, url: `${SEO_BASE}/${lang}/ma-stack?outil=${encodeURIComponent(tool.slug)}&rappel=agenda` });
  if (!file) return;
  const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `tooltrim-${tool.slug}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  trackEvent("stack_reminder_calendar", { source, repeat: renewal.repeat });
}

/** In a tool's sheet: the day its subscription comes back or its trial ends, and the reminder in the calendar. */
export default function StackRenewal({ slug, name, lang, startOpen = false }: { slug: string; name: string; lang: "fr" | "en"; startOpen?: boolean }) {
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const { renewals, setRenewal } = useStackRenewals();
  const saved = renewals[slug];
  const [open, setOpen] = useState(startOpen);
  const [date, setDate] = useState(saved?.date ?? "");
  const [repeat, setRepeat] = useState<RenewalRepeat>(saved?.repeat ?? "yearly");
  const today = localToday();
  const save = (nextDate: string, nextRepeat: RenewalRepeat) => {
    setDate(nextDate); setRepeat(nextRepeat);
    // A date being typed is not one yet: the saved one stays until a whole day is written.
    if (!isRenewalDate(nextDate)) return;
    if (!saved) trackEvent("stack_renewal_set", { repeat: nextRepeat });
    setRenewal(slug, { date: nextDate, repeat: nextRepeat });
  };
  const next = saved ? nextRenewalDate(saved, today) : null;
  const past = !!next && next < today;
  const note = !saved || !next ? t("Notez la date pour décider à temps", "Write the date to decide in time")
    : past ? t(`Terminé le ${renewalDay(next, lang)}`, `Ended on ${renewalDay(next, lang)}`)
    : saved.repeat === "yearly" ? t(`Se renouvelle le ${renewalDay(next, lang)}`, `Renews on ${renewalDay(next, lang)}`)
    : t(`Se termine le ${renewalDay(next, lang)}`, `Ends on ${renewalDay(next, lang)}`);
  return <>
    <DisclosureRow open={open} onToggle={() => setOpen((value) => !value)} title={t("Renouvellement ou fin d'essai", "Renewal or end of trial")} note={note} />
    <Collapse open={open}><CardPanel>
      <EditorLayout
        blocks={<>
          <EditorBlock label={t("Cette date", "This date")}>
            <Segmented<RenewalRepeat> label={t("Cette date", "This date")} value={repeat} onChange={(value) => save(date, value)}
              options={[{ value: "yearly", label: t("Revient chaque année", "Comes back yearly") }, { value: "once", label: t("Une seule fois", "Only once") }]} />
          </EditorBlock>
          <Field type="date" label={repeat === "yearly" ? t("Prochain renouvellement", "Next renewal") : t("Fin de l'essai ou de l'engagement", "End of the trial or commitment")} value={date}
            onChange={(event) => save(event.target.value, repeat)} help={t("Elle est sur votre facture ou dans votre compte chez l'éditeur.", "It is on your invoice or in your account with the vendor.")} />
        </>}
        previewLabel={t("Votre rappel", "Your reminder")}
        preview={next && !past ? renewalDay(reminderDate(next, today), lang) : t("Pas de date", "No date")}
        previewNote={next && !past ? t("Une semaine avant, dans votre agenda. Aucun e-mail.", "A week before, in your calendar. No e-mail.") : undefined}
        actions={<>
          {saved && <Button variant="quiet" onClick={() => { setRenewal(slug, null); setDate(""); }}>{t("Effacer", "Clear")}</Button>}
          <Button variant="primary" disabled={!saved || past} onClick={() => saved && downloadRenewal({ slug, name }, saved, lang, "sheet")}>{t("Ajouter à l'agenda", "Add to calendar")}</Button>
        </>} />
    </CardPanel></Collapse>
  </>;
}
