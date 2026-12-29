import { FAST_TRACK_PRODUCT_ID } from "./fastTrack";

// Local preview only: a stand-in address replaces Creem. A production build never reads it.
const PREVIEW_URL: string = import.meta.env.DEV ? import.meta.env.VITE_FAST_TRACK_PREVIEW_URL ?? "" : "";
/** Off until the Creem product exists (src/lib/fastTrack.ts). */
export const fastTrackOpen = Boolean(FAST_TRACK_PRODUCT_ID || PREVIEW_URL);

export function fastTrackCheckoutUrl(submissionId: string, toolUrl: string): string {
  if (!FAST_TRACK_PRODUCT_ID) return PREVIEW_URL;
  const url = new URL(`https://www.creem.io/payment/${FAST_TRACK_PRODUCT_ID}`);
  url.searchParams.set("metadata[tooltrim_submission_id]", submissionId);
  url.searchParams.set("metadata[tooltrim_tool_url]", toolUrl);
  return url.href;
}

/** Creem comes back with checkout_id and product_id; fast_track=1 is ours, set in the product's return address. */
export const isFastTrackReturn = (params: URLSearchParams) => Boolean(params.get("checkout_id"))
  && (params.get("fast_track") === "1" || (FAST_TRACK_PRODUCT_ID !== "" && params.get("product_id") === FAST_TRACK_PRODUCT_ID));
