import { useSyncExternalStore } from "react";
import type { Renewal } from "@/lib/stackRenewals";
import { readPersonalStack, updatePersonalStack, subscribePersonalStack, getServerPersonalStack } from "@/lib/personalStackStore";

const NONE: Record<string, Renewal> = {};
const getRenewals = () => readPersonalStack().renewals ?? NONE;
const getServerRenewals = () => getServerPersonalStack().renewals ?? NONE;

/** Renewal and trial-end dates, in the personal scope: they follow the account. */
export function useStackRenewals() {
  const renewals = useSyncExternalStore(subscribePersonalStack, getRenewals, getServerRenewals);
  const setRenewal = (slug: string, renewal: Renewal | null) => {
    updatePersonalStack(current => {
      const saved = current.renewals?.[slug];
      if (renewal ? saved?.date === renewal.date && saved.repeat === renewal.repeat : !saved) return current;
      const { [slug]: _, ...rest } = current.renewals ?? {};
      return { ...current, renewals: renewal ? { ...rest, [slug]: renewal } : rest };
    });
  };
  return { renewals, setRenewal };
}
