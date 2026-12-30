import { fastTrackOpen } from "@/lib/fastTrackSite";
import { useEffect } from "react";
import { useLang } from "@/hooks/useLang";
import { setSeoTags, setHreflang, cleanupSeo } from "@/lib/seo";
import Breadcrumb from "@/components/Breadcrumb";

const TermsPage = () => {
  const { t, lang } = useLang();

  useEffect(() => {
    setSeoTags({
      title: t("Conditions générales — ToolTrim", "Terms of Service — ToolTrim"),
      description: t("Conditions générales d'utilisation du site ToolTrim.io", "Terms of service for ToolTrim.io"),
      url: `https://tooltrim.com/${lang}/terms`,
    });
    setHreflang(`/${lang}/terms`);
    return () => cleanupSeo([]);
  }, [lang, t]);

  return (
    <div className="py-16 md:py-24">
      <Breadcrumb items={[{ label: t("Conditions générales d'utilisation", "Terms of Service") as string }]} />
      <div className="container mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-accent-foreground mb-6">
          {t("Légal", "Legal")}
        </span>
        <h1 className="font-heading text-4xl font-bold tracking-tight">
          {t("Conditions générales d'utilisation", "Terms of Service")}
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          {t("Dernière mise à jour : 29 décembre 2026", "Last updated: December 29, 2026")}
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Objet", "Purpose")}</h2>
            <p>{t(
              "Les présentes conditions régissent l'utilisation du site tooltrim.com et de ses services, notamment le comparateur, le diagnostic de stack et les soumissions d'outils.",
              "These terms govern the use of tooltrim.com and its services, including the comparator, stack diagnostic, and tool submissions."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Accès au service", "Access to Service")}</h2>
            <p>{t(
              "L'accès au site et au diagnostic est gratuit. Certains services destinés aux éditeurs, dont la publication prioritaire, sont payants. ToolTrim se réserve le droit de modifier, suspendre ou interrompre tout ou partie du service sans préavis.",
              "Access to the site and diagnostic is free. Some vendor services, including priority publication, are paid. ToolTrim reserves the right to modify, suspend, or discontinue all or part of the service without notice."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Publication prioritaire d'un outil", "Priority Tool Publication")}</h2>
            <p>{t(
              "Les frais de publication prioritaire couvrent le travail éditorial, l'absence de badge et, pour les outils éligibles, une mise en ligne sous cinq jours ouvrés. Ils ne garantissent ni un verdict favorable ni une position particulière dans ToolTrim. ToolTrim conserve le contrôle éditorial du contenu publié. Le paiement, les taxes applicables et les conditions de remboursement sont présentés par Creem lors du checkout.",
              "The priority-publication fee covers editorial work, the badge-free option, and, for eligible tools, publication within five business days. It does not guarantee a favorable verdict or any particular position on ToolTrim. ToolTrim retains editorial control over published content. Payment, applicable taxes, and refund terms are presented by Creem at checkout."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Éligibilité et indépendance éditoriale", "Eligibility and Editorial Independence")}</h2>
            <div className="space-y-3">
              <p>{t(
                "ToolTrim référence les logiciels et services numériques destinés à améliorer le travail des indépendants, des entrepreneurs et des équipes.",
                "ToolTrim lists software and digital services designed to improve the way freelancers, entrepreneurs and teams work."
              )}</p>
              <p>{t(
                "Toute demande de référencement, gratuite ou payante, est soumise à une validation éditoriale préalable. Sont notamment exclus les contenus pour adultes, les services liés au cannabis ou au CBD, les jeux d'argent, les activités illicites, les services frauduleux ou trompeurs, ainsi que tout produit sans rapport avec le périmètre éditorial de ToolTrim.",
                "All listing submissions, whether free or paid, are subject to prior editorial approval. Excluded categories include adult content, cannabis- or CBD-related services, gambling, unlawful activities, fraudulent or misleading services, and any product outside ToolTrim's editorial scope."
              )}</p>
              <p>{t(
                "Le paiement de la fiche prioritaire couvre les frais de traitement du dossier. L'outil est publié sous cinq jours ouvrés, sauf s'il relève des exclusions ci-dessus. Toute soumission reposant sur des informations fausses, incomplètes ou dissimulant la nature réelle du produit pourra être refusée ou retirée. Le paiement n'influence ni la note, ni le verdict, ni le classement. Les frais correspondant au travail d'examen effectivement réalisé pourront être conservés dans les limites du droit applicable et des conditions de Creem.",
                "The priority review fee covers the cost of processing the submission. The tool is published within five business days, unless it falls under the exclusions above. Submissions based on false or incomplete information, or that conceal the true nature of the product, may be rejected or removed. Payment never influences the score, verdict or ranking. Fees corresponding to review work actually performed may be retained to the extent permitted by applicable law and Creem's terms."
              )}</p>
              {fastTrackOpen && <p>{t(
                "Le coupe-file accélère l'examen d'une soumission gratuite déjà envoyée : ToolTrim répond en dix jours ouvrés après le paiement. Il ne garantit ni la publication, ni un verdict favorable. Si l'outil n'est pas retenu, le coupe-file est intégralement remboursé, par exception au paragraphe précédent.",
                "The fast track speeds up the review of a free submission already sent: ToolTrim answers within ten business days of payment. It guarantees neither publication nor a favorable verdict. If the tool is not selected, the fast track is fully refunded, as an exception to the previous paragraph."
              )}</p>}
              <p>{t(
                "Ces dispositions s'appliquent aux nouvelles commandes à compter de leur entrée en vigueur, sans préjudice des droits impératifs de l'acheteur.",
                "These provisions apply to new orders from their effective date, without prejudice to the buyer's mandatory legal rights."
              )}</p>
            </div>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Nature des recommandations", "Nature of Recommendations")}</h2>
            <p>{t(
              "Les recommandations fournies par ToolTrim sont à titre informatif et ne constituent pas un conseil professionnel. Les décisions d'achat, de résiliation ou de changement d'outil restent de la responsabilité de l'utilisateur.",
              "Recommendations provided by ToolTrim are informational and do not constitute professional advice. Purchase, cancellation, or tool change decisions remain the user's responsibility."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Liens affiliés", "Affiliate Links")}</h2>
            <p>{t(
              "Le site peut contenir des liens affiliés vers des services tiers. En cliquant sur ces liens et en effectuant un achat, ToolTrim peut percevoir une commission. Cela n'affecte ni le prix payé par l'utilisateur ni l'objectivité de nos recommandations.",
              "The site may contain affiliate links to third-party services. By clicking these links and making a purchase, ToolTrim may receive a commission. This affects neither the price paid by the user nor the objectivity of our recommendations."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Propriété intellectuelle", "Intellectual Property")}</h2>
            <p>{t(
              "Tous les contenus du site (textes, analyses, verdicts, design, code) sont la propriété de ToolTrim et protégés par les lois sur la propriété intellectuelle. Toute reproduction non autorisée est interdite.",
              "All site content (texts, analyses, verdicts, design, code) is the property of ToolTrim and protected by intellectual property laws. Unauthorized reproduction is prohibited."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Limitation de responsabilité", "Limitation of Liability")}</h2>
            <p>{t(
              "ToolTrim ne saurait être tenu responsable des dommages directs ou indirects résultant de l'utilisation du site ou des recommandations fournies. Les prix, fonctionnalités et disponibilités des outils référencés peuvent évoluer sans que ToolTrim en soit informé.",
              "ToolTrim shall not be held liable for direct or indirect damages resulting from the use of the site or recommendations provided. Prices, features, and availability of referenced tools may change without ToolTrim being notified."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Droit applicable", "Applicable Law")}</h2>
            <p>{t(
              "Les présentes conditions sont régies par le droit français. Tout litige relatif à l'utilisation du site sera soumis aux tribunaux compétents de France.",
              "These terms are governed by French law. Any dispute related to the use of the site will be submitted to the competent courts of France."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">Contact</h2>
            <p>{t(
              "Pour toute question relative aux présentes conditions, contactez-nous à : contact@tooltrim.com",
              "For any questions regarding these terms, contact us at: contact@tooltrim.com"
            )}</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;
