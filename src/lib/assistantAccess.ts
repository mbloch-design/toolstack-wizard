import { supabase } from "@/integrations/supabase/client";

/** « Inclure Ma stack »: the person's side of the agreement (Supabase OAuth server, docs/ASSISTANT_STACK.md). */
export type AssistantRequest = { kind: "ask"; name: string; destination: string; email: string } | { kind: "leave"; url: string };
export type ConnectedAssistant = { clientId: string; name: string; since: string };

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
/** Where the answer goes, or null when it must not go there: a script, a file, or a page without encryption outside this computer. */
export function assistantDestination(input: string): { url: string; host: string; local: boolean } | null {
  try {
    const url = new URL(input);
    if (/^(javascript|data|vbscript|blob|file|about|filesystem|view-source):$/.test(url.protocol)) return null;
    const local = LOOPBACK.has(url.hostname);
    if (url.protocol === "http:" && !local) return null;
    // An application's own link (cursor://…) has no host that means anything: its scheme names it.
    return { url: url.href, local, host: /^https?:$/.test(url.protocol) ? url.host : url.protocol.slice(0, -1) };
  } catch { return null; }
}

const usable = (url: string) => {
  const destination = assistantDestination(url);
  if (!destination) throw new Error("ASSISTANT_DESTINATION_REFUSED");
  return destination.url;
};

export async function readAssistantRequest(id: string): Promise<AssistantRequest> {
  const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(id);
  if (error || !data) throw error ?? new Error("ASSISTANT_REQUEST_UNAVAILABLE");
  // Already agreed: Supabase answers with the way back at once.
  if (!("client" in data)) return { kind: "leave", url: usable(data.redirect_url) };
  return { kind: "ask", name: data.client.name, destination: usable(data.redirect_uri), email: data.user.email };
}

export async function answerAssistantRequest(id: string, agree: boolean): Promise<string> {
  const { data, error } = agree
    ? await supabase.auth.oauth.approveAuthorization(id, { skipBrowserRedirect: true })
    : await supabase.auth.oauth.denyAuthorization(id, { skipBrowserRedirect: true });
  if (error || !data) throw error ?? new Error("ASSISTANT_REQUEST_UNAVAILABLE");
  return usable(data.redirect_url);
}

export async function listConnectedAssistants(): Promise<ConnectedAssistant[]> {
  const { data, error } = await supabase.auth.oauth.listGrants();
  if (error || !data) throw error ?? new Error("ASSISTANT_LIST_UNAVAILABLE");
  return data.map((grant) => ({ clientId: grant.client.id, name: grant.client.name, since: grant.granted_at }));
}

/** Supabase deletes the assistant's sessions with it: its next read is refused. */
export async function removeConnectedAssistant(clientId: string): Promise<void> {
  const { error } = await supabase.auth.oauth.revokeGrant({ clientId });
  if (error) throw error;
}

export const leaveTo = (url: string) => window.location.assign(url);
