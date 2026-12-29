/**
 * Dates a subscription comes back on its own (29/12/2026): a yearly renewal, or the end of a trial or commitment.
 * The person writes the date; nothing is guessed from the catalogue. The reminder is a calendar file made in the
 * browser: no e-mail, no account, nothing sent.
 */
export type RenewalRepeat = "yearly" | "once";
export type Renewal = { date: string; repeat: RenewalRepeat };

/** How long before the date the calendar reminder falls. */
export const REMINDER_DAYS = 7;
const DAY = 86_400_000;

const utc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);

/** A real calendar day (« 2027-02-30 » is refused). */
export function isRenewalDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const time = utc(value);
  return Number.isFinite(time) && iso(time) === value;
}

export function isRenewal(value: unknown): value is Renewal {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return isRenewalDate(record.date) && (record.repeat === "yearly" || record.repeat === "once");
}

/** « 1er janvier », « 1 January »: the day as people say it. */
export function longDay(date: string, lang: "fr" | "en"): string {
  const day = new Date(utc(date)).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  return lang === "fr" ? day.replace(/^1 /, "1er ") : day;
}

/** The person's own day, not the UTC one: at 00:30 in Paris it is already tomorrow. */
export function localToday(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

export const daysBetween = (from: string, to: string) => Math.round((utc(to) - utc(from)) / DAY);

/** The date to show: a yearly one rolls to its next anniversary; a single one stays, even once passed. */
export function nextRenewalDate(renewal: Renewal, today: string): string {
  if (renewal.repeat === "once" || renewal.date >= today) return renewal.date;
  const monthDay = renewal.date.slice(5);
  for (let year = Number(today.slice(0, 4)); ; year += 1) {
    // 29 February falls back to the 28th in an ordinary year.
    const candidate = monthDay === "02-29" && !isRenewalDate(`${year}-02-29`) ? `${year}-02-28` : `${year}-${monthDay}`;
    if (candidate >= today) return candidate;
  }
}

export type UpcomingRenewal<T> = { tool: T; renewal: Renewal; date: string; days: number };

/** Every dated tool, the closest first; the passed single dates come first, since they wait for an answer. */
export function upcomingRenewals<T>(entries: { tool: T; renewal: Renewal | undefined }[], today: string): UpcomingRenewal<T>[] {
  return entries.flatMap(({ tool, renewal }) => {
    if (!renewal) return [];
    const date = nextRenewalDate(renewal, today);
    return [{ tool, renewal, date, days: daysBetween(today, date) }];
  }).sort((a, b) => a.days - b.days);
}

/** The day of the reminder: a week before the date, today when less than a week is left. */
export const reminderDate = (date: string, today: string) => iso(Math.max(utc(today), utc(date) - REMINDER_DAYS * DAY));

const escapeText = (value: string) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** RFC 5545: a line holds 75 bytes at most; the rest continues on a line that starts with a space. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = "", size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 74) { out += "\r\n "; size = 1; }
    out += char; size += bytes;
  }
  return out;
}

/**
 * The calendar file: one all-day event a week before the date. The event itself is early (not only its alarm),
 * because some calendars drop the alarms of an imported file. Less than a week left: the event is today.
 */
export function renewalCalendar({ slug, name, renewal, today, lang, url, stamp = new Date() }: {
  slug: string; name: string; renewal: Renewal; today: string; lang: "fr" | "en"; url: string; stamp?: Date;
}): string | null {
  const date = nextRenewalDate(renewal, today);
  if (date < today) return null;
  const start = reminderDate(date, today);
  const day = longDay(date, lang);
  const compact = (value: string) => value.replace(/-/g, "");
  const yearly = renewal.repeat === "yearly";
  const title = lang === "fr"
    ? (yearly ? `${name} se renouvelle le ${day} : garder ou arrêter ?` : `${name} : l'offre se termine le ${day}`)
    : (yearly ? `${name} renews on ${day}: keep or stop?` : `${name}: your offer ends on ${day}`);
  const description = lang === "fr" ? `Ma stack : ce que coûte ${name}, et par quoi le remplacer.\n${url}` : `My stack: what ${name} costs, and what could replace it.\n${url}`;
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ToolTrim//Ma stack//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:renewal-${slug}@tooltrim.com`, `DTSTAMP:${stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART;VALUE=DATE:${compact(start)}`, `DTEND;VALUE=DATE:${compact(iso(utc(start) + DAY))}`,
    ...(yearly ? ["RRULE:FREQ=YEARLY"] : []),
    `SUMMARY:${escapeText(title)}`, `DESCRIPTION:${escapeText(description)}`, `URL:${url}`, "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escapeText(title)}`, "TRIGGER:PT9H", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}
