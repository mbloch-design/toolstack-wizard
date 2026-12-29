// Explicit activation for isolated acceptance; public builds stay disabled by default.
// The server independently requires STACK_ACCOUNT_ENABLED=true.
export const STACK_ACCOUNT_ENABLED = import.meta.env.VITE_STACK_ACCOUNT_ENABLED === "true";

/** « Inclure Ma stack » : the assistant reads the account's stack. Off until Supabase's OAuth server is set (docs/ASSISTANT_STACK.md). */
export const STACK_ASSISTANT_ENABLED = STACK_ACCOUNT_ENABLED && import.meta.env.VITE_STACK_ASSISTANT_ENABLED === "true";

export const ACCOUNT_GOOGLE_ENABLED = import.meta.env.VITE_ACCOUNT_GOOGLE_ENABLED === "true";
export const ACCOUNT_GITHUB_ENABLED = import.meta.env.VITE_ACCOUNT_GITHUB_ENABLED === "true";

/** E-mail alerts of Ma stack (29/12/2026): off until the sending is set up; the server has its own STACK_ALERTS_ENABLED. */
export const STACK_ALERTS_ENABLED = import.meta.env.VITE_STACK_ALERTS_ENABLED === "true";
