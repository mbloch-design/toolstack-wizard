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
  // From Ma stack the person has their tools in mind: the box starts ticked. Elsewhere nothing asks for an account.
  const [checked, setChecked] = useState(place === "ma-stack");
  const [reviews, setReviews] = useState(false);
  const withReviews = ASSISTANT_REVIEWS_ENABLED && reviews;
  const withStack = STACK_ASSISTANT_ENABLED && checked;
  return (
    <ConnectAssistant lang={lang} open={open} onClose={onClose} line={connectLine(lang, withStack, withReviews)}
      stack={STACK_ASSISTANT_ENABLED ? { checked, onChange: setChecked } : undefined}
      reviews={ASSISTANT_REVIEWS_ENABLED ? { checked: reviews, onChange: setReviews } : undefined}
      onCopied={() => trackEvent("assistant_connect_copy", { place, stack: withStack, reviews: withReviews })}
      renderGuide={(className, content) => <Link to={`${prefix}/agents/connect`} className={className} onClick={onClose}>{content}</Link>} />
  );
}
