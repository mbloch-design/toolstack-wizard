import { expect, it } from "vitest";
import { isRenewal, nextRenewalDate, reminderDate, renewalCalendar, upcomingRenewals } from "./stackRenewals";
import { mergeAnonymousDraft, normalizePersonalStack, personalStackFingerprint, validatePersonalStack } from "./personalStack";

const today = "2026-12-29";
it("accepts real days only", () => {
  expect(isRenewal({ date: "2027-03-12", repeat: "yearly" })).toBe(true);
  for (const value of [{ date: "2027-02-30", repeat: "yearly" }, { date: "0027-03-12", repeat: "once" }, { date: "2027-03-12", repeat: "monthly" }, null, []]) expect(isRenewal(value)).toBe(false);
});
it("rolls a yearly date to its next anniversary and leaves a single one alone", () => {
  expect(nextRenewalDate({ date: "2025-03-12", repeat: "yearly" }, today)).toBe("2027-03-12");
  expect(nextRenewalDate({ date: today, repeat: "yearly" }, today)).toBe(today);
  expect(nextRenewalDate({ date: "2024-02-29", repeat: "yearly" }, today)).toBe("2027-02-28");
  expect(nextRenewalDate({ date: "2026-12-01", repeat: "once" }, today)).toBe("2026-12-01");
});
it("puts the closest first", () => {
  const rows = upcomingRenewals([{ tool: "a", renewal: { date: "2027-05-01", repeat: "once" } }, { tool: "b", renewal: undefined }, { tool: "c", renewal: { date: "2026-01-02", repeat: "yearly" } }], today);
  expect(rows.map((row) => [row.tool, row.days])).toEqual([["c", 4], ["a", 123]]);
});
it("reminds a week before, or today when it is closer", () => {
  expect(reminderDate("2027-03-12", today)).toBe("2027-03-05");
  expect(reminderDate("2027-01-02", today)).toBe(today);
});
it("writes a calendar file any calendar can read", () => {
  const file = renewalCalendar({ slug: "canva", name: "Canva, Pro; été", renewal: { date: "2027-03-12", repeat: "yearly" }, today, lang: "fr", url: "https://tooltrim.com/fr/ma-stack?outil=canva&rappel=agenda", stamp: new Date("2026-12-29T10:00:00.123Z") })!;
  expect(file).toContain("DTSTART;VALUE=DATE:20270305\r\nDTEND;VALUE=DATE:20270306\r\nRRULE:FREQ=YEARLY\r\n");
  expect(file).toContain("DTSTAMP:20261229T100000Z");
  expect(file.replace(/\r\n /g, "")).toContain("SUMMARY:Canva\\, Pro\\; été se renouvelle le 12 mars : garder ou arrêter ?");
  for (const line of file.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  expect(renewalCalendar({ slug: "x", name: "X", renewal: { date: "2026-12-01", repeat: "once" }, today, lang: "en", url: "https://tooltrim.com" })).toBeNull();
});
it("follows the personal stack without changing the ones that have no date", () => {
  const empty = normalizePersonalStack(null);
  expect(empty).not.toHaveProperty("renewals");
  const canva = { date: "2027-03-12", repeat: "yearly" as const };
  const pinned = { version: 3, needs: [], toolEntries: [{ toolSlug: "canva", needIds: [], addedAt: "2026-12-29T00:00:00.000Z", assignmentMode: "auto", intent: "stack" }], pinnedToolSlugs: ["canva"] };
  const draft = normalizePersonalStack({ ...empty, selection: pinned, renewals: { canva, figma: { date: "bad", repeat: "once" } } });
  expect(draft.renewals).toEqual({ canva });
  expect(validatePersonalStack(draft).renewals).toEqual({ canva });
  expect(() => validatePersonalStack({ ...draft, renewals: { canva: { date: "bad", repeat: "once" } } })).toThrow();
  expect(mergeAnonymousDraft(empty, draft).renewals).toEqual({ canva });
  expect(personalStackFingerprint(draft)).not.toBe(personalStackFingerprint({ ...draft, renewals: {} }));
});
