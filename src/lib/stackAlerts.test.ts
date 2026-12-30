import { describe, expect, it } from "vitest";
import { normalizePersonalStack } from "./personalStack";
import { stackAlerts } from "./stackAlerts";
import { PRICE_CHANGES } from "./priceChanges";

const stack = (extra: object, intent = "stack") => normalizePersonalStack({ version: 4, decisions: {}, billing: { paid: ["xero"], reviewed: ["xero"], choices: {} },
  selection: { version: 3, needs: [], pinnedToolSlugs: ["xero"], toolEntries: [{ toolSlug: "xero", needIds: [], intent, assignmentMode: "pending", addedAt: "2026-10-19T12:00:00.000Z" }] }, ...extra });
const run = (state: ReturnType<typeof stack>, today = "2026-12-29", since = "2026-12-29", changes = PRICE_CHANGES) => stackAlerts({ state, today, since, changes });
const plan = (label: string, source = "plan") => ({ billing: { paid: ["xero"], reviewed: ["xero"], choices: { xero: { source, label, amount: 55, currency: "USD", period: "monthly" } } } });

describe("Ma stack alerts", () => {
  it("speaks from a week before the date to the day itself, never after", () => {
    const state = stack({ renewals: { xero: { date: "2027-01-10", repeat: "once" } } });
    const days = (today: string) => run(state, today, today, []).map((item) => item.key);
    expect(days("2027-01-02")).toEqual([]);
    expect(days("2027-01-03")).toEqual(["renewal:xero:2027-01-10"]);
    expect(days("2027-01-10")).toEqual(["renewal:xero:2027-01-10"]);
    expect(days("2027-01-11")).toEqual([]);
  });
  it("gives each yearly renewal its own key, so next year speaks again", () => {
    const state = stack({ renewals: { xero: { date: "2026-03-04", repeat: "yearly" } } });
    expect(run(state, "2027-03-01", "2027-03-01", [])[0].key).toBe("renewal:xero:2027-03-04");
    expect(run(state, "2028-03-01", "2028-03-01", [])[0].key).toBe("renewal:xero:2028-03-04");
  });
  it("tells the price of the person's own plan, or of every changed plan when it is unknown", () => {
    expect(run(stack(plan("Growing"))).map((item) => item.key)).toEqual(["price:xero:growing:2026-10-01"]);
    expect(run(stack({}))).toHaveLength(3);
    expect(run(stack(plan("Other")))).toEqual([]);
    expect(run(stack(plan("", "custom")))).toEqual([]);
  });
  it("stays silent about old changes, unpaid tools and wished tools", () => {
    expect(run(stack({}), "2026-12-30", "2026-12-30")).toEqual([]);
    expect(run(stack({ billing: { paid: [], reviewed: [], choices: {} } }))).toEqual([]);
    expect(run(stack({ renewals: { xero: { date: "2026-12-30", repeat: "once" } } }, "wishlist"))).toEqual([]);
  });
});
