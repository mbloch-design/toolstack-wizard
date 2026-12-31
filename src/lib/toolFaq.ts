import type { ToolSummary } from "@/lib/catalogSummaryMapper";
import type { Tool } from "../data/types";
import { formatToolPrice } from "./currencyRates";
import { formatCurrencyAmount } from "./currency";
import { localizePlanName } from "./planNames";
import { hasConfirmedFreeTier, isPriceUndisclosed } from "./pricing";
import { toolPriceFacts } from "./toolSeo";

export interface ToolFaqEntry {
  q: string;
  a: string;
}

/**
 * Single source of truth for the tool-page FAQ: same 6 questions/answers,
 * same order, used by both the rendered FAQ (ToolFAQSection) and the
 * FAQPage JSON-LD (ToolJsonLd). Previously duplicated verbatim in both
 * files — any edit to one and not the other would mismatch Google's
 * FAQPage rich-result requirement that schema match visible content.
 */
export function buildToolFaqs(
  tool: Tool,
  lang: string,
  displayPrice: number,
  verifiedOn: string | null,
  alternatives: ToolSummary[]
): ToolFaqEntry[] {
  const isFr = lang !== "en";
  const freeAlts = alternatives.filter((a) => a.defaultMonthlyPrice === 0 && hasConfirmedFreeTier(a)).slice(0, 3);
  const topAlts = alternatives.slice(0, 5).map((a) => a.name).join(", ");
  const planLabel = localizePlanName(tool.pricing_v5?.compare_plan_name, lang);
  const plan = planLabel
    ? isFr ? ` (plan ${planLabel})` : ` (${planLabel} plan)`
    : "";
  // Same rule as the titles: the compare plan's own unit counts too.
  const oneTime = toolPriceFacts(tool).oneTime;
  // Figma's advertised Professional Full rate is a monthly equivalent
  // with annual invoicing. Keep visible FAQ and FAQPage JSON-LD aligned.
  const figmaAnnual = (tool.slug || tool.id) === "figma"
    && tool.pricing_v5?.plans?.some(p => p.planKey === "professional-full-seat" &&
      p.isComparePlan && p.billingCommitment === "annual_prepaid" && p.billingPeriod === "monthly");

  const lifetimeLicense = /licence (?:à vie|perp[ée]tuelle)|lifetime|perpetual/i.test(`${tool.pricing_v5?.compare_plan_name || ""} ${tool.pricing?.paid || ""}`);
  const maxonAnnual = tool.pricing_v5?.source_domain === "maxon.net"
    ? tool.pricing_v5.plans?.find((entry) => entry.isComparePlan && entry.billingPeriod === "annual" && entry.nativeAmount != null)
    : null;
  // The plan's own currency: Maxon publishes US prices in dollars, and the
  // forced "EUR" served ZBrush at « €430.80 » for a $430.80 plan.
  const maxonCurrency = maxonAnnual?.nativeCurrency === "USD" || maxonAnnual?.nativeCurrency === "GBP" ? maxonAnnual.nativeCurrency : "EUR";
  // A zero price is only « free » when ToolTrim can confirm a free tier:
  // a bulk placeholder made Logic Pro « free » in the FAQPage JSON-LD.
  const unverifiedZero = displayPrice === 0 && !hasConfirmedFreeTier(tool);
  // Sans date de verification, la reponse s'arrete au prix. Ecrire « Prix
  // verifie le 2026-03-29 » a partir d'un repli code en dur affirmait un
  // controle qui n'avait pas eu lieu, sur 644 pages.
  // Written dates, not ISO: "25 septembre 2026", "September 25, 2026".
  // Any value that is not a valid YYYY-MM-DD date is shown as given, never thrown.
  const writtenDate = (locale: string) => {
    if (!verifiedOn) return "";
    const date = new Date(`${String(verifiedOn).slice(0, 10)}T00:00:00Z`);
    return Number.isNaN(date.getTime())
      ? String(verifiedOn)
      : new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
  };
  const verifiedSuffixFr = verifiedOn ? ` Prix vérifié le ${writtenDate("fr-FR")}.` : "";
  const verifiedSuffixEn = verifiedOn ? ` Price verified on ${writtenDate("en-US")}.` : "";
  const hasUnconvertedNativePlans = tool.pricing_v5?.compare_price_monthly_eur == null
    && tool.pricing_v5?.plans?.some((candidate) =>
      !candidate.isFree && candidate.nativeAmount != null && candidate.nativeCurrency != null && candidate.nativeCurrency !== "EUR"
    );

  const faqs: ToolFaqEntry[] = [
    {
      q: isFr ? `À quoi sert ${tool.name} ?` : `What is ${tool.name} used for?`,
      a: (lang === "en" && (tool as any).shortDescriptionEn ? (tool as any).shortDescriptionEn : tool.shortDescription) ||
        (isFr ? `${tool.name} est un outil de productivité SaaS.` : `${tool.name} is a SaaS productivity tool.`),
    },
    {
      q: isFr ? `Combien coûte ${tool.name} ?` : `How much does ${tool.name} cost?`,
      a: ["typeform", "sanity", "moosend"].includes(tool.slug || tool.id) && tool.pricing_v5?.plans?.length
        ? (isFr ? `${tool.pricing?.free || ""} ${tool.pricing?.paid || ""}${verifiedSuffixFr}` : `${tool.pricingEn?.free || ""} ${tool.pricingEn?.paid || ""}${verifiedSuffixEn}`)
        : figmaAnnual
        ? (isFr ? `${tool.name} propose Starter gratuitement. Le siège Professional Full est affiché à ${formatToolPrice(tool, displayPrice, "EUR", "fr").text}/mois, facturé à l’année. La facturation mensuelle a un tarif distinct.${verifiedSuffixFr}` : `${tool.name} offers free Starter. A Professional Full seat is ${formatToolPrice(tool, displayPrice, "USD", "en").text}/month equivalent, billed annually. Month-to-month pricing differs.${verifiedSuffixEn}`)
        : maxonAnnual
        ? (isFr ? `${tool.name} coûte ${formatCurrencyAmount(maxonAnnual.nativeAmount!, maxonCurrency, "fr")} par an, avec paiement annuel anticipé. Le montant définitif dépend du pays et des taxes affichées au panier.${verifiedSuffixFr}` : `${tool.name} costs ${formatCurrencyAmount(maxonAnnual.nativeAmount!, maxonCurrency, "en")} per year, billed annually upfront. Final pricing depends on region and taxes at checkout.${verifiedSuffixEn}`)
        : tool.pricing_v5?.compare_plan_kind === "included"
        ? (isFr ? `${tool.name} est inclus dans ${tool.pricing_v5.compare_plan_name || "une suite"}. Aucun tarif individuel n'est confirmé. Vérifiez les conditions de la licence.` : `${tool.name} is included in ${tool.pricing_v5.compare_plan_name || "a suite"}. No standalone price is confirmed. Check the licence terms.`)
        : tool.pricing_v5?.compare_plan_kind === "discontinued"
        ? (isFr ? `${tool.name} est arrêté et n'est plus vendu aux nouveaux utilisateurs.` : `${tool.name} is discontinued and is no longer sold to new users.`)
        : tool.pricing_v5?.compare_plan_kind === "beta"
        ? (isFr ? `${tool.name} est en bêta. Vérifiez ses conditions d'accès sur le site officiel.` : `${tool.name} is in beta. Check access terms on the official website.`)
        : oneTime
        ? (isFr
          ? `${tool.name} est proposé en ${lifetimeLicense ? "licence à vie" : "achat unique"}. ${tool.pricing?.paid || "Consultez le tarif officiel."}${verifiedSuffixFr}`
          : `${tool.name} is sold as ${lifetimeLicense ? "a lifetime license" : "a one-time purchase"}. ${tool.pricingEn?.paid || "See the official price."}${verifiedSuffixEn}`)
        : unverifiedZero && !isPriceUndisclosed(tool)
        ? (isFr
          ? `ToolTrim n'a pas encore vérifié la grille tarifaire de ${tool.name} : le prix se consulte sur la page officielle.`
          : `ToolTrim has not verified ${tool.name}'s pricing yet; check the official page for current prices.`)
        : displayPrice === 0 && isPriceUndisclosed(tool)
        ? (isFr
          ? `${tool.name} ne publie pas de grille tarifaire : le prix se vérifie sur la page officielle.${verifiedSuffixFr}`
          : `${tool.name} doesn't publish a price list; check the official page for current pricing.${verifiedSuffixEn}`)
        : hasUnconvertedNativePlans
        ? isFr
          ? `${tool.pricing?.free ? `${tool.pricing.free} ` : ""}${tool.pricing?.paid || "Consultez le tarif officiel."}${verifiedSuffixFr}`
          : `${tool.pricingEn?.free ? `${tool.pricingEn.free} ` : ""}${tool.pricingEn?.paid || "See the official pricing source for details."}${verifiedSuffixEn}`
        : isFr
          ? `${tool.name} coûte ${displayPrice === 0 ? "0€ (gratuit)" : `${formatToolPrice(tool, displayPrice, "EUR", "fr").text}/mois`}${plan}.${verifiedSuffixFr}`
          : `${tool.name} costs ${displayPrice === 0 ? "$0 (free)" : `${formatToolPrice(tool, displayPrice, "USD", "en").text}/month`}${plan}.${verifiedSuffixEn}`,
    },
    {
      q: isFr ? `${tool.name} est-il adapté aux débutants ?` : `Is ${tool.name} suitable for beginners?`,
      a: (() => {
        // Curated idealForFr/idealForEn (when present) is more specific
        // than the generic high/medium/low branches below - use it so
        // this answer adds nuance instead of restating "team good, solo
        // bad" a second time in different words right after the audience
        // section already said it. Falls back to the generic logic for
        // every tool without it.
        const curated = isFr ? tool.seo?.idealForFr : tool.seo?.idealForEn;
        if (curated) return curated;
        if (tool.soloRelevance === "high") {
          return isFr
            ? `${tool.name} est particulièrement adapté aux freelances et indépendants.`
            : `${tool.name} is particularly suited for freelancers and solopreneurs.`;
        }
        if (tool.teamRelevance === "high" && tool.soloRelevance !== "high") {
          return isFr
            ? `${tool.name} est avant tout pensé pour les équipes plutôt que pour un usage en solo.`
            : `${tool.name} is built mainly for teams rather than solo use.`;
        }
        return isFr
          ? `${tool.name} convient à la plupart des professionnels. Consultez la section "Pour qui" pour plus de détails.`
          : `${tool.name} suits most professionals. See the "Who is it for" section for details.`;
      })(),
    },
    {
      q: isFr ? `${tool.name} vaut-il son prix ?` : `Is ${tool.name} worth the price?`,
      // Optional per-tool override so this FAQ answer isn't a verbatim
      // repeat of the verdict text already shown higher on the page
      // (hero, "Décision rapide"). Falls back to threshold for every tool
      // without one, so this stays additive, not a behavior change.
      a: ((lang === "en" && (tool.verdictEn as any)?.faqPriceAnswer) ? (tool.verdictEn as any).faqPriceAnswer : (tool.verdict as any)?.faqPriceAnswer) ||
        ((lang === "en" && tool.verdictEn?.threshold) ? tool.verdictEn.threshold : tool.verdict?.threshold) ||
        (isFr ? "Cela dépend de votre usage. Consultez notre verdict ci-dessus." : "It depends on your usage. See our verdict above."),
    },
    {
      q: isFr ? `Quelles sont les meilleures alternatives à ${tool.name} ?` : `What are the best alternatives to ${tool.name}?`,
      a: topAlts
        ? (isFr
          ? `Les principales alternatives à ${tool.name} sont : ${topAlts}.${freeAlts.length > 0 ? ` Alternatives gratuites : ${freeAlts.map((a) => a.name).join(", ")}.` : ""}`
          : `The main alternatives to ${tool.name} are: ${topAlts}.${freeAlts.length > 0 ? ` Free alternatives: ${freeAlts.map((a) => a.name).join(", ")}.` : ""}`)
        : (isFr ? "Aucune alternative directe référencée." : "No direct alternative listed."),
    },
  ];

  if (tool.freeAlternative) {
    faqs.push({
      q: isFr ? `Existe-t-il une alternative gratuite à ${tool.name} ?` : `Is there a free alternative to ${tool.name}?`,
      a: isFr
        ? `Oui, ${tool.freeAlternative} est une alternative gratuite à ${tool.name}.`
        : `Yes, ${tool.freeAlternative} is a free alternative to ${tool.name}.`,
    });
  }

  return faqs;
}
