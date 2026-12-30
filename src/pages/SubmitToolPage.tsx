import type React from "react";
import { FormEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import Breadcrumb from "@/components/Breadcrumb";
import ToolLogo from "@/components/ToolLogo";
import { FastTrackReturn, FreeRequestSent } from "@/components/FastTrack";
import { PRIORITY_FROM_EMAIL, PRIORITY_PROMO, PRIORITY_PROMO_KEY } from "@/lib/fastTrack";
import { fastTrackOpen, isFastTrackReturn } from "@/lib/fastTrackSite";
import Button, { buttonAttrs, ClipboardButton } from "@/ds/Button/Button";
import { Notice, NoticeText, StatusLine } from "@/ds/Notice/Notice";
import { Offers } from "@/ds/Offers/Offers";
import { InfoLink } from "@/ds/Tooltip/Tooltip";
import Segmented from "@/ds/Segmented/Segmented";
import { useLang } from "@/hooks/useLang";
import { ArrowRight, ArrowUpRight, Check, Clock, CreditCard, FileText, Gauge, Globe, Link2, Mail, Minus, PenLine, Scale, ShieldCheck, StarSolid, User, BadgeCheck, SearchCheck, Home, Layers, Megaphone } from "@/lib/icons";
import { cleanupSeo, SEO_BASE, setHreflang, setSeoTags } from "@/lib/seo";
import { trackEvent } from "@/lib/analytics";
import { normalizeSiteUrl, type NormalizeUrlFailure } from "@/lib/normalizeSiteUrl";
import { pickProofTools } from "@/lib/submitProofTools";
import { INVITE_PRIVATE_PARAMS, parseSubmitInvite } from "@/lib/submitInvite";
import toolsIndex from "@/data/tools_index.json";

const PROOF_TOOLS = pickProofTools(toolsIndex as { name?: string; slug?: string; websiteUrl?: string }[]);

type Step = 1 | 2 | 3;
type Status = "idle" | "saving" | "checking" | "submitting" | "success" | "error";
type ReviewPlan = "free" | "paid" | null;
type Submission = {
  toolName: string; toolUrl: string; submitterRole: string; name: string;
  email: string; message: string; badgeUrl: string; verificationToken: string;
  paymentReference: string; checkoutId: string; submissionId: string; attemptPayload: string;
};

const EMPTY_SUBMISSION: Submission = {
  toolName: "", toolUrl: "", submitterRole: "", name: "",
  email: "", message: "", badgeUrl: "", verificationToken: "", paymentReference: "", checkoutId: "", submissionId: "", attemptPayload: "",
};
const DRAFT_KEY = "tt_submit_draft";
const PAYMENT_URL = "https://www.creem.io/payment/prod_2LMoN4zyRhNAb53r3rWpwX";

const RECEIPT_KEY = "tt_submit_payment_return";
function parseDraft(value: string | null): Submission | null {
  try {
    const parsed = JSON.parse(value || "null");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const draft = { ...EMPTY_SUBMISSION, ...parsed };
    if (Object.keys(EMPTY_SUBMISSION).some((key) => typeof draft[key] !== "string")) return null;
    if (!draft.submissionId && /^[0-9a-f-]{36}$/i.test(draft.paymentReference)) draft.submissionId = draft.paymentReference;
    return draft;
  } catch { return null; }
}
function saveDraft(draft: Submission) {
  // Separate keys preserve overlapping tabs and non-primary-click navigation.
  if (draft.paymentReference) window.localStorage.setItem(`${DRAFT_KEY}:${draft.paymentReference}`, JSON.stringify(draft));
  window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}
function readDrafts(): Submission[] {
  const drafts: Submission[] = [];
  try {
    const current = parseDraft(window.localStorage.getItem(DRAFT_KEY));
    if (current) drafts.push(current);
    for (let index = 0; index < window.localStorage.length; index++) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith(`${DRAFT_KEY}:`)) continue;
      const draft = parseDraft(window.localStorage.getItem(key));
      if (draft && !drafts.some((other) => other.paymentReference === draft.paymentReference)) drafts.push(draft);
    }
  } catch { /* Existing readable drafts remain usable. */ }
  return drafts;
}

const SubmitForm = () => {
  const { t, lang, prefix } = useLang();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<ReviewPlan>(null);
  const [step, setStep] = useState<Step>(1);
  const [status, setStatus] = useState<Status>("idle");
  const [paid, setPaid] = useState(false);
  const [paymentRecovery, setPaymentRecovery] = useState(false);
  const [paymentRetry, setPaymentRetry] = useState(0);
  const [badgeTheme, setBadgeTheme] = useState<"light" | "dark">("light");
  const [error, setError] = useState("");
  // The half-price priority review, for someone who has just paid the fast track. Kept for the tab: Creem's back button must not lose it.
  const [promo, setPromo] = useState(() => { try { return PRIORITY_PROMO.code !== "" && window.sessionStorage.getItem(PRIORITY_PROMO_KEY) === "1"; } catch { return false; } });
  const keepPromo = (on: boolean) => {
    setPromo(on);
    try { if (on) window.sessionStorage.setItem(PRIORITY_PROMO_KEY, "1"); else window.sessionStorage.removeItem(PRIORITY_PROMO_KEY); } catch { /* The code can still be typed at checkout. */ }
  };
  const [submission, setSubmission] = useState<Submission>(EMPTY_SUBMISSION);
  const submissionAcceptedRef = useRef(false);
  const sentProgressRef = useRef(new Set<string>());

  useEffect(() => {
    if (submissionAcceptedRef.current) return;
    const drafts = readDrafts();
    let savedReceipt = "";
    try { savedReceipt = window.localStorage.getItem(RECEIPT_KEY) || ""; } catch { /* URL recovery still works. */ }
    const checkoutId = searchParams.get("checkout_id") || savedReceipt || drafts.find((draft) => draft.checkoutId)?.checkoutId || "";
    if (searchParams.get("paid") !== "1" && !checkoutId) {
      const candidate=drafts[0];if(candidate)setSubmission(candidate);
      let attempted:Record<string,unknown>|undefined;
      try{if(candidate?.attemptPayload)attempted=JSON.parse(candidate.attemptPayload);}catch{/* Preserve the editable draft. */}
      if(candidate && attempted?.submissionType==='tool' && attempted.paid===false && attempted.submissionId===candidate.submissionId){
        const controller=new AbortController();
        const endpoint="/api/contact";
        void fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({...attempted,replayOnly:true})}).then(async response=>{
          const result=await response.json().catch(()=>({}));if(controller.signal.aborted||!response.ok||result.success!==true)return;
          submissionAcceptedRef.current=true;setPaid(false);
          try{if(parseDraft(window.localStorage.getItem(DRAFT_KEY))?.submissionId===candidate.submissionId)window.localStorage.removeItem(DRAFT_KEY);if(candidate.paymentReference)window.localStorage.removeItem(`${DRAFT_KEY}:${candidate.paymentReference}`);}catch{/* Accepted record remains durable. */}
          setStatus('success');
        }).catch(()=>{/* A missing/unavailable record leaves the full draft editable. */});
        return ()=>controller.abort();
      }
      return;
    }
    setPaymentRecovery(true); setPaid(false); setPlan("paid"); setStatus("checking"); setError("");
    const candidates = drafts.filter((draft) => draft.toolName && draft.paymentReference).sort((a,b)=>(b.checkoutId===checkoutId&&b.attemptPayload?1:0)-(a.checkoutId===checkoutId&&a.attemptPayload?1:0)).slice(0, 20);
    if (!candidates.length || !checkoutId) {
      setStatus("error");
      setError(t(
        "Les informations nécessaires à la vérification n’ont pas été retrouvées. Ne payez pas une seconde fois : écrivez à contact@tooltrim.com avec votre reçu Creem.",
        "The details needed for verification could not be recovered. Do not pay again: email contact@tooltrim.com with your Creem receipt.",
      ));
      return;
    }
    try { window.localStorage.setItem(RECEIPT_KEY, checkoutId); } catch { /* Keep the receipt in the URL. */ }
    const controller = new AbortController();
    const endpoint = "/api/verify-payment";
    void (async () => {
      try {
        for (const candidate of candidates) {
          if(candidate.attemptPayload){
            let attempted:Record<string,unknown>|undefined;
            try{attempted=JSON.parse(candidate.attemptPayload);}catch{/* Legacy or damaged attempt follows normal verification. */}
            if(attempted?.submissionType==='tool' && attempted.submissionId===candidate.submissionId && attempted.checkoutId===checkoutId && attempted.paid===true){
              const replayEndpoint="/api/contact";
              const replay=await fetch(replayEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({...attempted,replayOnly:true})});
              const result=await replay.json().catch(()=>({}));
              if(controller.signal.aborted)return;
              if(replay.ok && result.success===true){
                submissionAcceptedRef.current=true;setPaid(true);
                try{if(parseDraft(window.localStorage.getItem(DRAFT_KEY))?.submissionId===candidate.submissionId)window.localStorage.removeItem(DRAFT_KEY);window.localStorage.removeItem(`${DRAFT_KEY}:${candidate.paymentReference}`);window.localStorage.removeItem(RECEIPT_KEY);}catch{/* Accepted state is durable. */}
                const next=new URLSearchParams(searchParams);for(const key of ['paid','checkout_id','order_id','customer_id','subscription_id','product_id','request_id','signature'])next.delete(key);setSearchParams(next,{replace:true});setStatus('success');return;
              }
              if(replay.status!==404)throw new Error('submission_recovery_unavailable');
            }
          }
          const response = await fetch(endpoint, {
            method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
            body: JSON.stringify({ checkoutId, paymentReference: candidate.paymentReference, toolUrl: candidate.toolUrl }),
          });
          const payload = await response.json().catch(() => ({}));
          if (controller.signal.aborted) return;
          if (response.status === 400) continue;
          if (!response.ok || payload.verified !== true) throw new Error("payment_unverified");
          const recovered = { ...candidate, checkoutId };
          setSubmission(recovered);
          try { saveDraft(recovered); } catch { /* Keep the receipt in the URL. */ }
          setPaid(true); setStep(3); setStatus("idle");
          return;
        }
        throw new Error("payment_unverified");
      } catch {
        if (controller.signal.aborted) return;
        setStatus("error");
        setError(t(
          "Le paiement n’a pas encore pu être vérifié. Votre brouillon est conservé. Ne payez pas une seconde fois : relancez la vérification ou écrivez à contact@tooltrim.com avec votre reçu.",
          "Payment could not yet be verified. Your draft is kept. Do not pay again: retry verification or email contact@tooltrim.com with your receipt.",
        ));
      }
    })();
    return () => controller.abort();
  }, [searchParams, t, paymentRetry]);

  const invite = parseSubmitInvite(searchParams);
  const inviteName = invite?.toolName || "";
  const inviteUrl = invite?.toolUrl || "";
  const inviteEmail = invite?.email || "";
  const inviteContact = invite?.name || "";
  useEffect(() => {
    if (!inviteName || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return;
    const seenKey = `tt_invite_seen:${inviteName.toLowerCase()}`;
    try { if (window.sessionStorage.getItem(seenKey)) return; window.sessionStorage.setItem(seenKey, "1"); } catch { /* The server still deduplicates. */ }
    void fetch("/api/invite-visit", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ tool: inviteName, site: inviteUrl, lang }) }).catch(() => undefined);
  }, [inviteName, inviteUrl, lang]);

  useEffect(() => {
    if (!inviteName) return;
    setSubmission((current) => ({ ...current, toolName: current.toolName || inviteName, toolUrl: current.toolUrl || inviteUrl, email: current.email || inviteEmail, name: current.name || inviteContact }));
    if (inviteEmail || inviteContact) {
      const next = new URLSearchParams(searchParams);
      INVITE_PRIVATE_PARAMS.forEach((key) => next.delete(key));
      setSearchParams(next, { replace: true });
    }
  }, [inviteName, inviteUrl, inviteEmail, inviteContact]);

  // Coming from the paid fast track, on its page or by its email: the priority review, with the tool already filled in. Read once, then cleared from the history.
  useEffect(() => {
    const priority = (location.state as { priority?: { toolName?: unknown; toolUrl?: unknown; promo?: unknown } } | null)?.priority;
    const byEmail = searchParams.get("from") === PRIORITY_FROM_EMAIL;
    if (!priority && !byEmail) return;
    const text = (value: unknown) => typeof value === "string" ? value.slice(0, 300) : "";
    setSubmission({ ...EMPTY_SUBMISSION, toolName: text(priority ? priority.toolName : searchParams.get("product")), toolUrl: text(priority ? priority.toolUrl : searchParams.get("url")) });
    choosePlan("paid", priority ? "fast_track_paid" : PRIORITY_FROM_EMAIL);
    keepPromo((byEmail || priority?.promo === true) && PRIORITY_PROMO.code !== "");
    const next = new URLSearchParams(location.search);
    ["from", "product", "url"].forEach((key) => next.delete(key));
    navigate({ pathname: location.pathname, search: next.toString() }, { replace: true, state: null });
  }, []);

  useEffect(() => {
    const root = document.querySelector(".stp-page");
    if (!root || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = Array.from(root.querySelectorAll("[data-reveal]"));
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    root.classList.add("sp-reveal-ready");
    targets.forEach((target) => observer.observe(target));
    return () => { observer.disconnect(); root.classList.remove("sp-reveal-ready"); };
  }, [status, paymentRecovery]);

  useEffect(() => {
    if (document.querySelector('script[src="https://www.creem.io/embed.js"]')) return;
    const script = document.createElement("script");
    script.src = "https://www.creem.io/embed.js"; script.async = true; document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (!plan) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("submit-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [plan]);

  useEffect(() => {
    setSeoTags({
      title: t("Soumettre un outil SaaS : fiche indépendante en 5 jours | ToolTrim", "Submit your SaaS tool: independent review in 5 days | ToolTrim"),
      description: t("Votre fiche rédigée par l’équipe ToolTrim, vue par les freelances et petites équipes qui choisissent leurs outils. En ligne sous 5 jours, option gratuite.", "Get your tool reviewed by ToolTrim’s editors and found by freelancers and small teams choosing software. Live in 5 business days. Free option available."),
      url: `${SEO_BASE}/${lang}/submit`,
    });
    setHreflang(`/${lang}/submit`); return () => cleanupSeo([]);
  }, [lang, t]);

  const update = (field: keyof Submission, value: string) => {
    setSubmission((current) => {
      const next = { ...current, [field]: value };
      if (paymentRecovery || next.submissionId) {
        try { saveDraft(next); } catch { /* Keep the current form usable. */ }
      }
      return next;
    }); setError("");
    if (status === "error") setStatus("idle");
  };
  const urlErrorMessage = (reason: NormalizeUrlFailure) => {
    if (reason === "empty") return t("Indiquez l'adresse du site.", "Enter the website address.");
    if (reason === "unsupported_scheme") return t("Indiquez une adresse de site web, pas un autre type de lien.", "Enter a website address, not another kind of link.");
    if (reason === "port_not_allowed") return t("Les adresses avec un numéro de port ne peuvent pas être vérifiées.", "Addresses with a port number cannot be verified.");
    return t("Cette adresse ne semble pas valide. Exemple : exemple.com", "This address does not look valid. Example: example.com");
  };
  /** Rewrites the field in place so the person sees exactly what we will fetch. */
  const tidyUrlField = (field: "toolUrl") => {
    const current = submission[field];
    if (!current.trim()) return;
    const result = normalizeSiteUrl(current);
    if (result.ok && result.changed) update(field, result.url);
  };
  const source = submission.toolName.trim().toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "submitted-tool";
  const badgeAsset = badgeTheme === "dark" ? "tooltrim-badge-dark.svg" : "tooltrim-badge.svg";
  const badgeAlt = t("ToolTrim : choisir ses logiciels quand on est freelance", "ToolTrim: choose the right software as a freelancer");
  // Straight to the page of the visitor's language: the bare domain only redirects. The width keeps the page from moving while the image loads.
  const badgeHtml = `<a href="https://tooltrim.com/${lang}?utm_source=${encodeURIComponent(source)}&amp;utm_medium=badge&amp;utm_campaign=tool_submission" target="_blank" rel="noopener"><img src="https://tooltrim.com/${badgeAsset}" alt="${badgeAlt}" width="216" height="54" loading="lazy"></a>`;
  const price = t("29 $", "$29");
  const planPrice = promo ? t(PRIORITY_PROMO.fr, PRIORITY_PROMO.en) : price;
  /** The listed page as people write it: example.com, example.com/product. */
  const badgePlace = submission.toolUrl.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "") || t("votre site", "your site");

  const choosePlan = (next: Exclude<ReviewPlan, null>, source = "offers") => {
    setPlan(next); setPaid(false); setStep(1); setStatus("idle"); setError(""); keepPromo(false);
    trackEvent("submit_plan_select", { plan: next, source, personalized: Boolean(inviteName) });
  };
  // The form closes below the offers: without this, the visitor stays where it was and nothing seems to happen.
  const backToOffers = () => {
    setPlan(null);
    window.requestAnimationFrame(() => {
      const title = document.getElementById("submit-plans-title");
      title?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      title?.focus({ preventScroll: true });
    });
  };
  const upgradeToPaid = () => {
    const next = { ...submission, submissionId: submission.submissionId || crypto.randomUUID(), paymentReference: submission.paymentReference || crypto.randomUUID(), checkoutId: "" };
    try { saveDraft(next); }
    catch { setError(t("Autorisez le stockage du brouillon dans ce navigateur avant de continuer.", "Allow draft storage in this browser before continuing.")); return; }
    setSubmission(next);
    setPlan("paid"); setPaid(false); setStep(2); setStatus("idle"); setError("");
    trackEvent("submit_plan_upgrade", { from: "free", to: "paid", source: "badge_step" });
  };
  // One email to the team when someone starts; the next one is the finished form (contact.ts).
  const sendProgress = async (paidPath: boolean, overrides: Partial<Submission>) => {
    // State updates are not applied yet when this runs, so normalised values are passed in.
    const payload = { ...submission, ...overrides };
    const signature = `${paidPath}:${JSON.stringify(payload)}`;
    if (sentProgressRef.current.has(signature)) return;
    const endpoint = "/api/submission-progress";
    const response = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
      body: JSON.stringify({ ...payload, progressStep: 1, paid: paidPath, lang }),
    });
    if (!response.ok) throw new Error("progress_email_failed");
    sentProgressRef.current.add(signature);
  };
  const continueFromContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const site = normalizeSiteUrl(submission.toolUrl);
    if (!site.ok) { setStatus("error"); setError(urlErrorMessage(site.reason)); return; }
    if (site.changed) update("toolUrl", site.url);
    setStatus("saving"); setError("");
    try {
      // Most badges sit in the footer of the home page: the address is ready, and can be changed.
      const next = { ...submission, toolUrl: site.url, badgeUrl: plan === "free" ? site.url : "", submissionId: submission.submissionId || crypto.randomUUID(), ...(plan === 'paid' ? { paymentReference: submission.paymentReference || crypto.randomUUID(), checkoutId: '' } : {}) };
      saveDraft(next); setSubmission(next);
      // A fresh durable draft is a funnel start; reopening a draft is not a new lead.
      if (!submission.submissionId) trackEvent("submit_start", { plan: plan === "paid" ? "paid" : "free" });
      void sendProgress(plan === "paid", next).catch(() => undefined);
      setStep(2); setStatus("idle");
      document.getElementById("submit-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch { setStatus("error"); setError(t("L'enregistrement a échoué. Réessayez.", "This step could not be saved. Try again.")); }
  };
  const verifyBadge = async () => {
    // The badge goes on the page we list: the one given at the first step, never asked twice.
    const badgePage = normalizeSiteUrl(submission.toolUrl);
    if (!badgePage.ok) { setStatus("error"); setError(urlErrorMessage(badgePage.reason)); return; }
    setStatus("checking"); setError("");
    try {
      const endpoint = "/api/verify-badge";
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ badgeUrl: badgePage.url, toolUrl: submission.toolUrl }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || (response.status >= 500 ? "server_unavailable" : "badge_not_found"));
      if (typeof payload.token !== "string" || !payload.token.trim()) throw new Error("verification_unavailable");
      setSubmission((current) => ({ ...current, verificationToken: payload.token || "" }));
      const next = { ...submission, badgeUrl: badgePage.url, verificationToken: payload.token || "" };
      try { saveDraft(next); } catch { /* Final POST requires a complete recoverable draft. */ }
      setStep(3); setStatus("idle");
    } catch (caught) {
      const reason = caught instanceof TypeError ? "server_unavailable" : caught instanceof Error ? caught.message : "verification_failed";
      setStatus("error");
      setError(reason === "badge_wrong_domain"
        ? t("L'URL du badge doit appartenir au site soumis.", "The badge URL must be on the submitted website.")
        : reason === "page_unreachable"
          ? t(`Nous n’arrivons pas à ouvrir ${badgePlace}. Vérifiez que la page est en ligne, puis réessayez.`, `We cannot open ${badgePlace}. Check that the page is live, then try again.`)
          : reason === "server_unavailable" || reason === "verification_unavailable"
            ? t("La vérification est momentanément indisponible de notre côté. Votre badge n'est pas en cause : réessayez dans quelques minutes ou écrivez à contact@tooltrim.com.", "Verification is temporarily unavailable on our side. Your badge is not the problem: try again in a few minutes or email contact@tooltrim.com.")
            : t(`Badge introuvable sur ${badgePlace}. Publiez la page avec le code, puis réessayez.`, `Badge not found on ${badgePlace}. Publish the page with the code, then try again.`));
    }
  };
  const checkoutUrl = new URL(PAYMENT_URL);
  checkoutUrl.searchParams.set("metadata[tooltrim_submission_id]", submission.paymentReference);
  const checkoutSite = normalizeSiteUrl(submission.toolUrl);
  checkoutUrl.searchParams.set("metadata[tooltrim_tool_url]", checkoutSite.ok ? new URL(checkoutSite.url).href : "");
  if (promo) checkoutUrl.searchParams.set("discount_code", PRIORITY_PROMO.code);
  const beginCheckout = (event: MouseEvent<HTMLAnchorElement>) => {
    try { saveDraft(submission); }
    catch {
      event.preventDefault(); event.stopPropagation();
      setError(t("Autorisez le stockage du brouillon dans ce navigateur avant de continuer.", "Allow draft storage in this browser before continuing."));
      return;
    }
    trackEvent("submit_priority_checkout", { price: promo ? PRIORITY_PROMO.amount : 29, currency: "USD" });
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setStatus("submitting"); setError("");
    try {
      const endpoint = "/api/contact";
      const { attemptPayload: _previousAttempt, ...fields } = submission;
      const attempted = { ...fields, subject: t("Soumission d'un outil", "Tool submission"), submissionType: "tool", badgeReview: plan === "free", paid, lang };
      const prepared = { ...submission, attemptPayload: JSON.stringify(attempted) };
      saveDraft(prepared); setSubmission(prepared);
      const response = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: prepared.attemptPayload,
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.success !== true) throw new Error(payload.error || "submission_failed");
      if (!submissionAcceptedRef.current) {
        submissionAcceptedRef.current = true;
        // Only a successful server response; never include free-form names or payment IDs.
        const role = ["founder", "user", "agency", "other"].includes(submission.submitterRole) ? submission.submitterRole : "other";
        trackEvent("submit_tool", { submitter_role: role, plan: paid ? "paid" : "free" });
      }
      try {
        if (parseDraft(window.localStorage.getItem(DRAFT_KEY))?.paymentReference === submission.paymentReference) window.localStorage.removeItem(DRAFT_KEY);
        if (submission.paymentReference) window.localStorage.removeItem(`${DRAFT_KEY}:${submission.paymentReference}`);
        if (window.localStorage.getItem(RECEIPT_KEY) === submission.checkoutId) window.localStorage.removeItem(RECEIPT_KEY);
      } catch { /* Accepted submission remains successful. */ }
      const next = new URLSearchParams(searchParams);
      for (const key of ["paid", "checkout_id", "order_id", "customer_id", "subscription_id", "product_id", "request_id", "signature"]) next.delete(key);
      setSearchParams(next, { replace: true });
      setStatus("success");
    } catch (caught) {
      const reason = caught instanceof Error ? caught.message : "submission_failed";
      setStatus("error");
      setError(reason === "Badge must still be installed when the submission is sent"
        ? t("Le badge n’est plus détecté sur la page indiquée. Réinstallez-le avant d’envoyer le formulaire.", "The badge is no longer detected on the submitted page. Reinstall it before sending the form.")
        : t("L'envoi n'a pas abouti. Réessayez ou contactez-nous.", "The submission could not be sent. Try again or contact us."));
    }
  };

  if (status === "success") return (
    <div className="stp-page"><section className="sp-success">
      {paid ? <>
        <span className="tt-page-hero-eyebrow">{t("Demande reçue", "Request received")}</span>
        <h1>{t("Votre fiche prioritaire est lancée.", "Your priority review is underway.")}</h1>
        <p>{t("Elle est en ligne sous 5 jours ouvrés, sans badge, sauf outil contraire à nos conditions. Le paiement n'influence ni la note, ni le verdict, ni le classement.", "It goes live within 5 business days, with no badge, unless the tool breaches our terms. Payment does not influence the score, verdict or ranking.")}</p>
        <Link to={`${prefix}/tool/commutebar`} className="sp-success-link">{t("Voir une fiche publiée", "See a published review")}<ArrowRight size={15} /></Link>
      </> : <FreeRequestSent submissionId={submission.submissionId} toolName={submission.toolName} toolUrl={submission.toolUrl} priorityPrice={price}
        onPriority={() => { setSubmission((current) => ({ ...current, submissionId: "", paymentReference: "", checkoutId: "", attemptPayload: "", verificationToken: "", badgeUrl: "" })); submissionAcceptedRef.current = false; setStatus("idle"); choosePlan("paid", "success_upsell"); }} />}
    </section></div>
  );

  if (paymentRecovery && !paid) return (
    <div className="stp-page"><section className="sp-success" aria-live="polite">
      <h1>{t("Vérification du paiement", "Payment verification")}</h1>
      {status === "checking" ? <p>{t("Nous vérifions votre paiement auprès de Creem…", "We are verifying your payment with Creem…")}</p> : <>
        <p className="tt-form-error" role="alert">{error}</p>
        <button type="button" className="tt-button-primary" onClick={() => setPaymentRetry((current) => current + 1)}>{t("Réessayer la vérification", "Retry verification")}</button>
      </>}
      <p><a href="mailto:contact@tooltrim.com">contact@tooltrim.com</a></p>
    </section></div>
  );

  return <div className="stp-page">
    {!paymentRecovery && <header className="sp-hero">
      <div className="sp-hero-crumb"><Breadcrumb items={[{ label: t("Soumettre un outil", "Submit a tool") }]} /></div>
      <div className="sp-pitch">
        <div className="sp-pitch-copy">
          <span className="tt-page-hero-eyebrow">{inviteName ? t(`Pour l’équipe ${inviteName}`, `For the ${inviteName} team`) : t("Pour les créateurs d’outils SaaS", "For SaaS builders")}</span>
          <h1>{lang === "fr"
            ? <>Faites découvrir {inviteName || "votre produit"} <span className="tt-title-muted">aux gens qui choisissent leur prochain outil.</span></>
            : <>Get {inviteName || "your product"} found <span className="tt-title-muted">by people choosing their next tool.</span></>}</h1>
          <p className="sp-pitch-lead">{t("On rédige une fiche indépendante, publiée sous 5 jours ouvrés, avec un lien vers votre site. Vous n’avez rien à écrire.", "We write an independent review, publish it within 5 business days and link it to your site. You don’t write a word.")}</p>
          <div className="sp-hero-actions">
            <button type="button" className="tt-button-primary" onClick={() => choosePlan("paid", "hero")}>{inviteName ? t(`Faire découvrir ${inviteName} · ${price}`, `Get ${inviteName} found · ${price}`) : t(`Faire découvrir mon outil · ${price}`, `Get my tool found · ${price}`)}<ArrowRight size={16} /></button>
            <a className="sp-hero-cta-secondary" href="#submit-plans-title">{t("Ou gratuitement, avec un badge ›", "Or submit free with a badge ›")}</a>
          </div>
          <p className="sp-pitch-reassurance"><ShieldCheck size={15} />{t("Vous vérifiez les faits avant publication · paiement unique · sans badge", "You check the facts before it goes live · one-time payment · no badge")}</p>
          {inviteName && <p className="sp-founder-note">{t("Une question ? Réponds simplement à mon email. Michael, fondateur de ToolTrim", "Questions? Just reply to my email. Michael, founder of ToolTrim")}</p>}
        </div>
        <div className="sp-hero-visual" aria-hidden="true">
          <div className="sp-shot">
            <div className="sp-shot-bar"><span /><span /><span /><em>tooltrim.com/tool/{(inviteName || t("ton-outil", "your-tool")).toLowerCase().replace(/[^a-z0-9]+/g, "-")}</em></div>
            <div className="sp-shot-body">
              <div className="sp-shot-identity">
                <ToolLogo tool={{ name: inviteName || t("Votre outil", "Your tool"), slug: (inviteName || "your-tool").toLowerCase().replace(/[^a-z0-9]+/g, "-"), websiteUrl: inviteUrl || undefined }} size={48} />
                <div><strong>{inviteName || t("Votre outil", "Your tool")}</strong><span className="sp-shot-status"><i />{t("Fiche en cours de rédaction", "Review in progress")}</span></div>
              </div>
              <div className="sp-shot-tabs"><span>{t("Aperçu", "Overview")}</span><span>{t("Tarifs", "Pricing")}</span><span>{t("Alternatives", "Alternatives")}</span></div>
              <div className="sp-shot-lines"><span /><span /><span /></div>
              <div className="sp-shot-score"><span>{t("Note ToolTrim", "ToolTrim score")}</span><em>{t("après évaluation", "after review")}</em></div>
              <div className="sp-shot-cta">{t("Visiter le site", "Visit website")} ↗</div>
            </div>
          </div>
        </div>
      </div>
      <p className="sp-specs-label">{t(`Inclus dans l’offre à ${price}`, `Included in the ${price} review`)}</p>
      <dl className="sp-specs">
        <div><span className="sp-spec-icon"><Gauge size={20} /></span><dt>DR 43</dt><dd>{t("Domain Rating de tooltrim.com, octobre 2026", "Domain Rating of tooltrim.com, October 2026")}</dd></div>
        <div><span className="sp-spec-icon"><Link2 size={20} /></span><dt>Dofollow</dt><dd>{t("De votre fiche vers votre site. L’offre gratuite reste en nofollow.", "From your review to your site. Free submissions stay nofollow.")}</dd></div>
        <div><span className="sp-spec-icon"><Clock size={20} /></span><dt>{t("5 jours", "5 days")}</dt><dd>{t("Du paiement à la fiche publiée", "From payment to published review")}</dd></div>
        <div><span className="sp-spec-icon"><PenLine size={20} /></span><dt>{t("0 mot", "0 words")}</dt><dd>{t("À écrire de votre côté : on rédige tout", "For you to write: we draft everything")}</dd></div>
      </dl>
      <div className="sp-proof-row">
        <p className="sp-proof-row-title">{inviteName ? t(`${inviteName} rejoint plus de 1 200 outils comparés sur ToolTrim.`, `${inviteName} joins 1,200+ tools compared on ToolTrim.`) : t("Votre outil rejoint plus de 1 200 outils comparés sur ToolTrim.", "Your tool joins 1,200+ tools compared on ToolTrim.")}</p>
        <div className="sp-marquee">
          {[0, 1].map((copy) => (
            <ul key={copy} className="sp-marquee-track" aria-hidden={copy === 1 || undefined}>
              {PROOF_TOOLS.map((tool) => <li key={tool.slug}><Link to={`${prefix}/tool/${tool.slug}`} className="sp-proof-logo" tabIndex={copy === 1 ? -1 : undefined}><ToolLogo tool={tool} size={28} /><span>{tool.name}</span></Link></li>)}
            </ul>
          ))}
        </div>
      </div>
    </header>}

    <div className="sp-page-body">
      {!paymentRecovery && <><section className="sp-overview" aria-labelledby="submit-plans-title"><div className="sp-overview-inner">
        <div className="sp-overview-heading" data-reveal><h2 id="submit-plans-title" tabIndex={-1}>{lang === "fr" ? <>Choisissez votre chemin. <span className="tt-title-muted">Voici ce que vous obtenez.</span></> : <>Pick your path. <span className="tt-title-muted">Here’s what you get.</span></>}</h2></div>
        <div data-reveal><Offers label={t("Les offres de soumission", "Submission offers")} plans={[
          { name: t("Revue standard", "Standard review"), price: t("0\u00a0$", "$0"),
            result: t("Faites découvrir votre outil.", "Get your tool discovered."),
            benefits: [{ icon: BadgeCheck, text: t("Installation du badge requise", "Badge installation required") }, { icon: Clock, text: t("Examen de la demande en 4\u00a0à\u00a06\u00a0semaines environ", "Request reviewed in about 4\u00a0to\u00a06\u00a0weeks") }, { icon: Link2, text: t("Lien nofollow si l’outil est retenu", "Nofollow link if the tool is selected") }],
            action: <Button variant="raised" arrow onClick={() => choosePlan("free")}>{t("Soumettre gratuitement", "Submit for free")}</Button> },
          { name: t("Publication prioritaire", "Priority publication"), price: price.replace(" ", "\u00a0"), recommended: t("Recommandée", "Recommended"),
            result: t("Votre outil en\u00a0ligne, sans badge.", "Your tool live, no badge."),
            benefits: [{ icon: Clock, text: t("Publication garantie sous 5\u00a0jours ouvrés*", "Guaranteed live in 5\u00a0business\u00a0days*") }, { icon: Link2, text: t("Lien dofollow depuis ToolTrim", "Dofollow link from ToolTrim") }, { icon: BadgeCheck, text: t("Aucun badge à installer", "No badge to install") }, { icon: SearchCheck, text: t("Vérification des informations avant publication", "You check the facts before it goes live") }],
            action: <Button variant="primary" arrow onClick={() => choosePlan("paid")}>{t(`Publier sans badge ·\u00a0${price.replace(" ", "\u00a0")}`, `Publish, no badge ·\u00a0${price}`)}</Button> },
          { name: t("Visibilité renforcée", "Extra visibility"), from: t("À partir de", "From"), price: t("99\u00a0$", "$99"),
            result: t("Donnez plus de visibilité à votre outil.", "Give your tool more visibility."),
            includes: t("Tout ce qu’inclut la publication prioritaire", "Everything in priority publication"),
            benefits: [{ icon: Home, text: t("Mise en avant sur l’accueil", "Featured on the homepage") }, { icon: Layers, text: t("Présence dans les stacks, comparatifs et contenus pertinents selon l’offre", "Placement in relevant stacks, comparisons and content, depending on the offer") }, { icon: Megaphone, text: t("Emplacements sponsorisés clairement identifiés", "Sponsored placements clearly labeled") }],
            action: <Link {...buttonAttrs("raised")} to={`${prefix}/contact?subject=partnership`}>{t("Parlons de votre visibilité", "Let’s talk visibility")}<ArrowRight aria-hidden /></Link> },
        ]}>
          <NoticeText>{t("Dans les trois offres : une rédaction indépendante et une note expliquée, que le paiement ne change jamais.", "In all three offers: independent writing and an explained score, which payment never changes.")}</NoticeText>
          <NoticeText>{t("* Publication garantie sous réserve des ", "* Guaranteed publication, subject to our ")}<Link to={`${prefix}/terms`}>{t("conditions générales", "terms and conditions")}</Link>.</NoticeText>
        </Offers></div>
        <aside className="sp-rating-proof" data-reveal id="submit-score" aria-labelledby="submit-score-title">
          <div className="sp-rating-proof-copy">
            <h3 id="submit-score-title" className="sp-score-title">{t("5 critères.", "5 criteria.")}</h3>
            <p>{t("Chacun appuyé sur des faits sourcés. Les acheteurs font confiance à une note qu’ils peuvent vérifier.", "Each backed by sourced facts. Buyers trust a score they can check.")}</p>
            <figure className="sp-score-evidence">
              <figcaption>{t("Pourquoi Puissance obtient 3/5", "Why Performance gets 3/5")}</figcaption>
              <blockquote>{t("«\u00a0Outil spécialisé couvrant horaires, alertes, itinéraires et trois modes de transport, mais sans navigation détaillée ni plateforme mobile.\u00a0»", "“A focused utility covering schedules, alerts, routes, and three travel modes, but no turn-by-turn navigation or mobile platform.”")}</blockquote>
              <cite>{t("Sources : commute.bar et conditions, consultées le 7 sept. 2026", "Sources: commute.bar and terms, checked Sept. 7, 2026")}</cite>
            </figure>
          </div>
          <div className="sp-score-card">
            <div className="sp-score-head">
              <ToolLogo tool={{ name: "CommuteBar", slug: "commutebar", websiteUrl: "https://commute.bar/" }} size={44} />
              <div><span>{t("Exemple publié", "Published example")}</span><strong>CommuteBar</strong></div>
              <div className="sp-score-total"><strong>{t("3,8", "3.8")}</strong><span>/5 · {t("Très bon", "Great")}</span></div>
            </div>
            <ul className="sp-score-criteria">
              {([["Valeur ajoutée", "Added value", 4], ["Simplicité", "Simplicity", 4], ["Utilisation", "Fit for purpose", 4], ["Puissance", "Performance", 3], ["Réversibilité", "Reversibility", 4]] as const).map(([fr, en, value]) => (
                <li key={en}><span>{t(fr, en)}</span><i style={{ "--sp-score": value / 5 } as React.CSSProperties} aria-hidden="true" /><strong>{value}</strong></li>
              ))}
            </ul>
            <p className="sp-score-verdict">{t("Utile et simple si vous travaillez sur Mac avant un trajet régulier. Sa note reste mesurée, car l’outil est spécialisé et réservé au Mac.", "Useful and simple if you work on a Mac before a regular commute. Its score stays measured because the product is specialized and Mac-only.")}</p>
            <Link className="sp-score-link" to={`${prefix}/tool/commutebar`} target="_blank" rel="noopener" aria-label={t("Voir la fiche complète de CommuteBar (nouvel onglet)", "See CommuteBar’s full review (opens in a new tab)")}>{t("Voir la fiche complète", "See the full review")}<ArrowUpRight size={15} /></Link>
          </div>
        </aside>
      </div></section>

      <section className="sp-delivery" data-reveal aria-labelledby="submit-delivery-title">
        <div className="sp-section-intro"><h2 id="submit-delivery-title">{lang === "fr" ? <>En ligne sous 5 jours. <span className="tt-title-muted">Voici comment.</span></> : <>Live in 5 days. <span className="tt-title-muted">Here’s how.</span></>}</h2></div>
        <ol className="sp-timeline">
          <li><span className="sp-timeline-when">{t("Aujourd’hui, quelques minutes", "Today, a few minutes")}</span><p>{t("Indiquez votre site et votre email, puis payez une fois. Ni badge, ni abonnement.", "Share your site and email, then pay once. No badge, no subscription.")}</p></li>
          <li><span className="sp-timeline-when">{t("Sous 5 jours ouvrés", "Within 5 business days")}</span><p>{t("On étudie votre outil et on rédige la fiche. Vous vérifiez les faits avant publication.", "We research your tool and write the review. You check the facts before it goes live.")}</p></li>
          <li><span className="sp-timeline-when">{t("Jour de publication", "Publication day")}</span><p>{t("Votre fiche est en ligne, avec un lien dofollow vers votre site.", "Your review goes live, with a dofollow link to your site.")}</p></li>
        </ol>
        <p className="sp-timeline-policy"><Scale size={16} />{t("Le paiement couvre le travail, jamais le verdict.", "Payment covers the work, never the verdict.")} <Link to={`${prefix}/transparency`}>{t("Lire notre politique éditoriale", "Read our editorial policy")}<ArrowRight size={14} /></Link></p>
      </section>

      </>}
      {plan && <section className="sp-shell" id="submit-form">
        <div className="sp-selected-plan"><span>{t("Votre formule", "Your option")} <strong>{plan === "paid" ? t(`Fiche prioritaire · ${planPrice}`, `Priority review · ${planPrice}`) : t("Revue standard · gratuite", "Standard review · free")}</strong></span><ShieldCheck size={18} /></div>
        <ol className="sp-steps" aria-label={t("Étapes de la soumission", "Submission steps")}>
          {[1, 2, 3].map((number) => (
            <li key={number} className="sp-step-item">
              <span className={`sp-step${step === number ? " sp-step--active" : ""}${step > number ? " sp-step--done" : ""}`}>
                <span className="sp-step-dot">{step > number ? <Check size={14} /> : number}</span>
                <strong>{number === 1 ? "Contact" : number === 2 ? plan === "paid" ? t("Paiement", "Payment") : "Badge" : t("Détails", "Details")}</strong>
              </span>
              {number < 3 && <span className={`sp-step-connector${step > number ? " sp-step-connector--filled" : ""}`} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <div className="sp-card">
          {step === 1 && <form onSubmit={continueFromContact} className="sp-form">
            <div className="sp-section-heading"><span>01</span><div><h2>{t("Commençons par votre outil.", "Let’s start with your tool.")}</h2><p>{inviteName && submission.toolName === inviteName && submission.email ? t("Tout est déjà renseigné : vérifiez et continuez.", "Everything is filled in: just check and continue.") : inviteName && submission.toolName === inviteName ? t(`${inviteName} est déjà renseigné : il ne manque que votre email.`, `${inviteName} is already filled in: we only need your email.`) : t("Trois informations pour commencer. Vous pourrez préciser les détails à la dernière étape.", "Three details to get started. You can add more context in the final step.")}</p></div></div>
            <div className="sp-form-grid"><div className="tt-form-field"><label className="tt-form-label" htmlFor="submit-tool-url">{t("Site officiel", "Official website")}</label><div className="sp-input-wrap"><Globe size={16} /><input className="tt-form-input" id="submit-tool-url" required type="text" inputMode="url" autoComplete="url" spellCheck={false} maxLength={300} value={submission.toolUrl} onChange={(event) => update("toolUrl", event.target.value)} onBlur={() => tidyUrlField("toolUrl")} placeholder={t("exemple.com", "example.com")} /></div></div><div className="tt-form-field"><label className="tt-form-label" htmlFor="submit-tool-name">{t("Nom de l'outil", "Tool name")}</label><div className="sp-input-wrap"><User size={16} /><input className="tt-form-input" id="submit-tool-name" required maxLength={100} value={submission.toolName} onChange={(event) => update("toolName", event.target.value)} placeholder="Acme" /></div></div></div>
            <div className="tt-form-field"><label className="tt-form-label" htmlFor="submit-email">Email</label><div className="sp-input-wrap"><Mail size={16} /><input className="tt-form-input" id="submit-email" required type="email" autoComplete="email" maxLength={200} value={submission.email} onChange={(event) => update("email", event.target.value)} placeholder="you@example.com" /></div></div>
            <p className="sp-payment-meta">{t("Nous vous écrirons pour suivre votre demande et vous présenter nos options. Répondez « stop » pour ne plus recevoir d’offre. ", "We will write to follow your request and present our options. Reply “stop” to no longer receive offers. ")}<Link to={`${prefix}/privacy-policy`}>{t("Confidentialité", "Privacy")}</Link></p>
            {error && <p className="tt-form-error" role="alert">{error}</p>}
            <div className="sp-actions sp-actions--split"><button type="button" className="sp-button-secondary" onClick={backToOffers}>{t("← Revoir les offres", "← Review options")}</button><button type="submit" className="tt-button-primary" disabled={status === "saving"}>{status === "saving" ? t("Enregistrement…", "Saving…") : plan === "paid" ? t("Continuer vers le paiement →", "Continue to payment →") : t("Continuer vers le badge →", "Continue to the badge →")}</button></div>
          </form>}

          {step === 2 && plan === "paid" && <section className="sp-form">
            <div className="sp-section-heading"><span>02</span><div><h2>{t("Confirmer votre fiche prioritaire", "Confirm your priority review")}</h2><p>{t("Votre outil passe directement à la rédaction, sans installation sur votre site.", "Your tool goes directly to the editorial team, with nothing to install on your site.")}</p></div></div>
            <div className="sp-payment-summary"><div><span>{t("FICHE PRIORITAIRE", "PRIORITY REVIEW")}</span><strong>{submission.toolName}</strong><small>{submission.toolUrl}</small></div><strong>{planPrice}</strong></div>
            {promo && <NoticeText>{t(`-${PRIORITY_PROMO.percent}\u00a0% avec votre code ${PRIORITY_PROMO.code}, au lieu de ${price}. S’il n’apparaît pas au paiement, saisissez-le.`, `${PRIORITY_PROMO.percent}% off with your code ${PRIORITY_PROMO.code}, instead of ${price}. If it is missing at checkout, enter it there.`)}</NoticeText>}
            <ul className="sp-payment-recap"><li><Link2 size={16} /><strong>{t("Lien dofollow depuis un site DR 43", "Dofollow link from a DR 43 site")}</strong></li><li><Check size={16} />{t("En ligne sous 5 jours ouvrés", "Live within 5 business days")}</li><li><Check size={16} />{t("Vous vérifiez les faits avant publication", "You check the facts before it goes live")}</li></ul>
                        <a href={checkoutUrl.href} data-creem-checkout data-creem-url={checkoutUrl.href} className="tt-button-primary sp-payment-cta" onClick={beginCheckout}><CreditCard size={17} />{t(`Payer ${planPrice} et lancer ma fiche`, `Pay ${planPrice} and start my review`)}</a>
            {error && <p className="tt-form-error" role="alert">{error}</p>}
            <p className="sp-payment-meta">{t("Paiement unique sécurisé par Creem. Aucun abonnement. Fiche publiée sauf outil contraire à nos ", "Secure one-time payment via Creem. No subscription. Published unless the tool breaches our ")}<Link to={`${prefix}/terms`}>{t("conditions", "terms")}</Link>{t(". La note reste indépendante du paiement.", ". The score stays independent of payment.")}</p>
            <div className="sp-actions"><button type="button" className="sp-button-secondary" onClick={() => setStep(1)}>{t("← Modifier les informations", "← Edit information")}</button></div>
          </section>}

          {step === 2 && plan === "free" && <section className="sp-form">
            <div className="sp-section-heading"><span>02</span><div><h2>{t("Installer le badge ToolTrim", "Install the ToolTrim badge")}</h2><p>{t("Il débloque la revue standard sans influencer notre décision.", "It unlocks the standard review without influencing our decision.")}</p></div></div>
            <Notice name="submit-upgrade" title={t("Votre fiche, sans badge.", "Your review, no badge.")}
              actions={<Button variant="raised" arrow onClick={upgradeToPaid}>{t(`Continuer sans badge ·\u00a0${price.replace(" ", "\u00a0")}`, `Skip the badge ·\u00a0${price}`)}</Button>} offer>
              <StatusLine accent icon={<Clock />}>{t("Publication garantie sous 5\u00a0jours ouvrés", "Guaranteed live in 5\u00a0business\u00a0days")}<InfoLink label={t("Voir les conditions", "See the terms")} href={`${prefix}/terms`} newTab={t("nouvel onglet", "new tab")} /></StatusLine>
              <StatusLine accent icon={<Link2 />}>{t("Lien dofollow depuis ToolTrim (DR\u00a043)", "Dofollow link from ToolTrim (DR\u00a043)")}</StatusLine>
            </Notice>
            <ol className="sp-badge-steps">
              <li>
                <span className="sp-badge-step-title">{t("Choisissez le style du badge", "Pick the badge style")}</span>
                <div><Segmented label={t("Version du badge", "Badge version")} value={badgeTheme} onChange={setBadgeTheme} options={[{ value: "light", label: t("Clair", "Light") }, { value: "dark", label: t("Sombre", "Dark") }]} /></div>
                <div className={`sp-badge-preview sp-badge-preview--${badgeTheme}`}><img src={`/${badgeAsset}`} alt={badgeAlt} width={216} height={54} /></div>
              </li>
              <li>
                <span className="sp-badge-step-title">{t(`Collez ce code sur ${badgePlace}`, `Paste this code on ${badgePlace}`)}</span>
                <code className="sp-code">{badgeHtml}</code>
                <div><ClipboardButton value={badgeHtml} label={t("Copier le code", "Copy the code")} done={t("Copié", "Copied")} /></div>
              </li>
            </ol>
            {error && <p className="tt-form-error" id="submit-badge-error" role="alert">{error}</p>}
            <div className="sp-actions sp-actions--split"><button type="button" className="sp-button-secondary" onClick={() => setStep(1)}>{t("← Modifier", "← Edit")}</button><button type="button" className="tt-button-primary" disabled={status === "checking"} onClick={verifyBadge}>{status === "checking" ? t("Vérification…", "Checking…") : t("Vérifier le badge et continuer →", "Check the badge and continue →")}</button></div>
          </section>}

          {step === 3 && <form className="sp-form" onSubmit={submit}>
            <div className="sp-section-heading"><span>03</span><div><h2>{t("Aidez-nous à évaluer le produit", "Help us evaluate the product")}</h2><p>{t("Donnez le contexte nécessaire à la revue éditoriale.", "Give us the context needed for the editorial review.")}</p></div></div>
            <div className="sp-verified"><Check size={16} />{paid ? t("Paiement confirmé : fiche prioritaire", "Payment confirmed: priority review") : t("Badge vérifié : revue standard", "Badge verified: standard review")}</div>
            <div className="tt-form-field"><label className="tt-form-label" htmlFor="submit-role">{t("Votre lien avec l'outil", "Your relationship to the tool")}</label><select className="tt-form-input" id="submit-role" required value={submission.submitterRole} onChange={(event) => update("submitterRole", event.target.value)}><option value="" disabled>{t("Sélectionner…", "Select…")}</option><option value="founder">{t("Fondateur·rice / équipe", "Founder / team")}</option><option value="user">{t("Utilisateur·rice", "User")}</option><option value="agency">{t("Agence / partenaire", "Agency / partner")}</option><option value="other">{t("Autre", "Other")}</option></select></div>
            <div className="tt-form-field"><label className="tt-form-label" htmlFor="submit-name">{t("Votre nom", "Your name")}</label><input className="tt-form-input" id="submit-name" required autoComplete="name" maxLength={100} value={submission.name} onChange={(event) => update("name", event.target.value)} /></div>
            <div className="tt-form-field"><label className="tt-form-label" htmlFor="submit-description">{t("Ce que nous devons comprendre", "What we should understand")}</label><textarea className="tt-form-input tt-form-textarea" id="submit-description" required maxLength={2000} rows={6} value={submission.message} onChange={(event) => update("message", event.target.value)} placeholder={t("À qui s'adresse l'outil, quel problème résout-il et qu'est-ce qui le distingue ?", "Who is the tool for, what problem does it solve, and what makes it different?")} /></div>
            <p className="sp-publication-note">{paid ? t("Votre fiche est publiée, sauf outil contraire à nos conditions. ToolTrim garde le dernier mot sur la note, le verdict et le contenu éditorial.", "Your review is published, unless the tool breaches our terms. ToolTrim retains final say over the score, verdict and editorial content.") : t("ToolTrim choisit librement de publier et conserve le dernier mot sur le verdict. Les erreurs factuelles peuvent être corrigées.", "ToolTrim independently decides whether to publish and retains final say over the verdict. Factual errors can be corrected.")}</p>
            {error && <p className="tt-form-error" role="alert">{error}</p>}<div className="sp-actions"><button type="submit" className="tt-button-primary" disabled={status === "submitting"}>{status === "submitting" ? t("Envoi…", "Submitting…") : t("Envoyer pour revue →", "Submit for review →")}</button></div>
          </form>}
        </div>
      </section>}

      {!paymentRecovery && <><section className="sp-faq-section" data-reveal aria-labelledby="submit-faq-title">
        <div className="sp-section-intro"><h2 id="submit-faq-title">{t("Vos questions, nos réponses.", "Questions, answered.")}</h2></div>
        <div className="sp-faq-list">
          <details><summary>{t("Payer peut-il améliorer ma note ?", "Can paying improve my score?")}</summary><p>{t("Non. La note, le verdict, les alternatives et le classement ne dépendent jamais du paiement. C’est ce qui donne de la valeur à une bonne note.", "No. The score, verdict, alternatives and ranking never depend on payment. That’s what makes a good score worth something.")}</p></details>
          <details><summary>{t("Et si ma note est basse ?", "What if my score is low?")}</summary><p>{t("Nous publions un verdict que nous pouvons étayer par des faits, points forts compris. Vous vérifiez les faits avant publication, et vous pouvez demander une mise à jour quand votre produit évolue.", "We publish a verdict we can back with facts, strengths included. You check the facts before it goes live, and you can ask for an update when your product changes.")}</p></details>
          <details><summary>{t("Le lien est-il dofollow et permanent ?", "Is the link dofollow and permanent?")}</summary><p>{t(`Avec la fiche à ${price}, votre site officiel reçoit un lien dofollow ; les soumissions gratuites sont en nofollow. Le lien reste tant que la fiche est publiée et que l’URL demeure valide. ToolTrim peut mettre à jour ou retirer une fiche devenue obsolète ou non conforme.`, `With the ${price} review, your official site gets a dofollow link; free submissions are nofollow. It stays as long as the review is published and the URL is valid. ToolTrim may update or remove an outdated or non-compliant review.`)}</p></details>
          <details><summary>{t("Que vais-je recevoir exactement ?", "What exactly will I receive?")}</summary><p>{t("Une fiche complète rédigée par notre équipe : présentation, usages, tarifs, alternatives, note expliquée, verdict et lien vers votre site. Publiée en français et en anglais.", "A full review written by our editors: overview, use cases, pricing, alternatives, an explained score, our verdict and a link to your site. Published in French and English.")}</p></details>
          <details><summary>{t("Et si le délai de 5 jours est dépassé ?", "What if the 5-day deadline is missed?")}</summary><p>{t("Nous vous contactons directement et finalisons votre fiche en priorité. Les conditions de remboursement sont celles présentées par Creem au moment du paiement.", "We contact you directly and prioritise finishing your review. Refund terms are those shown by Creem at checkout.")}</p></details>
          {fastTrackOpen && <details><summary>{t("À quoi sert le coupe-file ?", "What does the fast track do?")}</summary><p>{t("Une fois votre demande gratuite envoyée, vous pouvez la faire passer devant les autres pour 9 $, une seule fois. Nous répondons en 10 jours ouvrés et nous remboursons si votre outil n’est pas retenu. Le badge reste demandé, le lien reste en nofollow, et ni la publication ni la note n’en dépendent.", "Once your free request is sent, you can move it ahead of the others for $9, once. We answer within 10 business days and refund you if your tool is not selected. The badge is still required, the link stays nofollow, and neither publication nor score depends on it.")}</p></details>}
          <details><summary>{t("Puis-je mettre ma fiche à jour plus tard ?", "Can I update my review later?")}</summary><p>{t("Oui. Écrivez à contact@tooltrim.com avec ce qui a changé. Nous vérifions les mises à jour factuelles avant de les appliquer.", "Yes. Email contact@tooltrim.com with what changed. We verify factual updates before applying them.")}</p></details>
        </div>
      </section>
      <section className="sp-closing" data-reveal aria-labelledby="submit-closing-title">
        <div><h2 id="submit-closing-title">{lang === "fr" ? <>{inviteName || "Votre outil"} peut être en ligne la semaine prochaine. <span className="tt-title-muted">Une note méritée, un lien dofollow, rien à écrire.</span></> : <>{inviteName || "Your tool"} could be live next week. <span className="tt-title-muted">Earned score, dofollow link, nothing to write.</span></>}</h2><p>{t(`${price}, une fois. Ni badge, ni abonnement.`, `${price}, once. No badge, no subscription.`)}</p></div>
        <button type="button" className="tt-button-primary" onClick={() => choosePlan("paid", "closing")}>{inviteName ? t(`Faire découvrir ${inviteName} · ${price}`, `Get ${inviteName} found · ${price}`) : t(`Faire découvrir mon outil · ${price}`, `Get my tool found · ${price}`)}<ArrowRight size={16} /></button>
      </section>
      <p className="sp-contact-line">{inviteName ? t("Une question ? Réponds simplement à mon email.", "Questions? Just reply to my email.") : <>{t("Une question ou un projet de partenariat ?", "A question or partnership in mind?")} <Link className="sp-text-link" to={`${prefix}/contact?subject=partnership`}>{t("Parlons-en", "Let’s talk")}<ArrowRight size={15} /></Link></>}</p>
      </>}
    </div>
  </div>;
};

/** A fast-track payment comes back to the same address as the priority review, but it is about a request already sent. */
const SubmitToolPage = () => {
  const [searchParams] = useSearchParams();
  const { t } = useLang();
  return isFastTrackReturn(searchParams) ? <FastTrackReturn priorityPrice={t("29 $", "$29")} /> : <SubmitForm />;
};

export default SubmitToolPage;
