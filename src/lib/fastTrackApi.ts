import type { FastTrackRequest } from "./fastTrack";

/** Back-office : les coupe-file payés (servis par la fonction account-profile, voir api/_fast-track.ts). */
export class FastTrackApiError extends Error {
  constructor(readonly status: number) { super("FAST_TRACK_UNAVAILABLE"); this.name = "FastTrackApiError"; }
}
async function request(token: string, init: RequestInit = {}): Promise<Record<string, unknown>> {
  const response = await fetch("/api/fast-track", { cache: "no-store", ...init, headers: { Authorization: `Bearer ${token}`, ...init.headers } });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body || typeof body !== "object") throw new FastTrackApiError(response.ok ? 503 : response.status);
  return body;
}
export async function loadFastTrack(token: string, signal?: AbortSignal): Promise<FastTrackRequest[]> {
  const { requests } = await request(token, { signal });
  if (!Array.isArray(requests)) throw new FastTrackApiError(503);
  return requests as FastTrackRequest[];
}
export async function setFastTrackHandled(token: string, id: string, handled: boolean): Promise<FastTrackRequest> {
  const body = await request(token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, handled }) });
  if (!body.request) throw new FastTrackApiError(503);
  return body.request as FastTrackRequest;
}
