import { useState } from "react";
import { Link } from "@/lib/routerLinks";
import { useLang } from "@/hooks/useLang";
import { trackEvent } from "@/lib/analytics";
import { STACK_ASSISTANT_ENABLED } from "@/config/features";
import { CONNECT_LINE, CONNECT_STACK_LINE } from "@/data/agents/connectGuide";
import ConnectAssistant from "@/ds/ConnectAssistant/ConnectAssistant";
import type { ConnectPlace } from "./ConnectAssistantButton";

export default function ConnectAssistantWindow({ place, open, onClose }: { place: ConnectPlace; open: boolean; onClose: () => void }) {
  const { lang: raw, prefix } = useLang();
  const lang = raw === "en" ? "en" : "fr";
  // From Ma stack the person has their tools in mind: the box starts ticked. Elsewhere nothing asks for an account.
  const [checked, setChecked] = useState(place === "ma-stack");
  const withStack = STACK_ASSISTANT_ENABLED && checked;
  return (
    <ConnectAssistant lang={lang} open={open} onClose={onClose} line={(withStack ? CONNECT_STACK_LINE : CONNECT_LINE)[lang]}
      stack={STACK_ASSISTANT_ENABLED ? { checked, onChange: setChecked } : undefined}
      onCopied={() => trackEvent("assistant_connect_copy", { place, stack: withStack })}
      renderGuide={(className, content) => <Link to={`${prefix}/agents/connect`} className={className} onClick={onClose}>{content}</Link>} />
  );
}
