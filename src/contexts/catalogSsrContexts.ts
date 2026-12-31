import { createContext } from "react";
import type { Tool } from "@/data/types";
import type { ComparisonSnapshot } from "@/lib/comparisonSnapshotContract";
import type { ToolPageSnapshot } from "@/lib/toolPageSnapshotContract";
import type { Post } from "@/hooks/useSupabaseData";

// Ne dépend jamais du catalogue statique : ce module est importé à l'entrée SSR.
// Pre-resolved tool data injected by the SSR build step (see entry-server.tsx),
// so useToolBySlug can skip its loading state when the markup was already
// server-rendered for this exact slug — avoids a hydration-time spinner flash.
export const SsrToolContext = createContext<Tool | undefined>(undefined);

// Route-local public fiche projection; never an input to the global catalogue store.
export const SsrToolPageSnapshotContext = createContext<ToolPageSnapshot | undefined>(undefined);

// Same idea, for the small "related guides" list ToolDetailPage shows in its
// desktop sidebar: usePosts() below has no static fallback (posts start at
// []), so that block goes from absent to present once its fetch resolves —
// a guaranteed, deterministic layout shift on every load of an SSR'd tool
// page. Pre-computed server-side and passed through here instead.
export const SsrRelatedPostsContext = createContext<Pick<Post, "slug" | "title" | "readTime">[] | undefined>(undefined);

// Same idea, for ComparePage (see entry-server.tsx's renderComparePage) - so
// useToolPair can skip its loading state when the pair was already
// server-rendered for this exact slugA/slugB.
export const SsrComparePairContext = createContext<{ toolA: Tool; toolB: Tool; snapshot?: ComparisonSnapshot } | undefined>(undefined);

// Same idea, for GuideDetailPage (see entry-server.tsx's renderGuidePage) - so
// usePostBySlug can skip its client-only fetch when the post was already
// server-rendered for this exact slug/lang.
export const SsrPostContext = createContext<Post | undefined>(undefined);
