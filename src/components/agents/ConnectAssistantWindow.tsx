import { useState } from "react";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import { trackEvent } from "@/lib/analytics";
import { ASSISTANT_REVIEWS_ENABLED, STACK_ASSISTANT_ENABLED } from "@/config/features";
import { connectLine } from "@/data/agents/connectGuide";
import ConnectAssistant from "@/ds/ConnectAssistant/ConnectAssistant";
import type { ConnectPlace } from "./ConnectAssistantButton";

export default function ConnectAssistantWindow({ place, open, onClose }: { place: ConnectPlace; open: boolean; onClose: () => void }) {
  const { lang: raw, prefix } = useLang();
  const lang = raw === "en" ? "en" : "fr";
  // With the account by default (Michael, 29/12/2026): the assistant is worth more when it knows the stack. The catalogue alone stays one click away.
  const [checked, setChecked] = useState(true);
  const [reviews, setReviews] = useState(false);
  const withStack = STACK_ASSISTANT_ENABLED && checked;
  const withReviews = ASSISTANT_REVIEWS_ENABLED && withStack && reviews;
  return (
    <ConnectAssistant lang={lang} open={open} onClose={onClose} line={connectLine(lang, withStack, withReviews)}
      stack={STACK_ASSISTANT_ENABLED ? { checked, onChange: (next) => { setChecked(next); trackEvent("assistant_connect_mode", { place, stack: next }); } } : undefined}
      reviews={ASSISTANT_REVIEWS_ENABLED ? { checked: reviews, onChange: setReviews } : undefined}
      onCopied={() => trackEvent("assistant_connect_copy", { place, stack: withStack, reviews: withReviews })}
      renderGuide={(className, content) => <Link to={`${prefix}/agents/connect`} className={className} onClick={onClose}>{content}</Link>} />
  );
}
