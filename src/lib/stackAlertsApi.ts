/** Alertes de Ma stack : le site parle à /api/stack-alerts (servi par la fonction account-profile, voir api/_stack-alerts.ts). */
async function request(token: string, init: RequestInit = {}): Promise<boolean> {
  const response = await fetch("/api/stack-alerts", { cache: "no-store", ...init, headers: { Authorization: `Bearer ${token}`, ...init.headers } });
  const value = await response.json() as { enabled?: unknown } | null;
  if (!response.ok || typeof value?.enabled !== "boolean") throw new Error("ALERTS_UNAVAILABLE");
  return value.enabled;
}
export const loadStackAlerts = (token: string, signal?: AbortSignal) => request(token, { signal });
export const saveStackAlerts = (token: string, enabled: boolean, lang: "fr" | "en") =>
  request(token, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled, lang }) });
