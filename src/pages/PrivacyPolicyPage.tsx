import { STACK_ALERTS_ENABLED } from "@/config/features";
import { useEffect } from "react";
import { useLang } from "@/hooks/useLang";
import { setSeoTags, setHreflang, setNoindex, cleanupSeo, SEO_BASE } from "@/lib/seo";
import Breadcrumb from "@/components/Breadcrumb";

const PrivacyPolicyPage = () => {
  const { t, lang } = useLang();

  useEffect(() => {
    setSeoTags({
      title: t("Politique de confidentialité — ToolTrim", "Privacy Policy — ToolTrim"),
      description: t("Comment ToolTrim collecte, utilise et protège vos données personnelles.", "How ToolTrim collects, uses, and protects your personal data."),
      url: `${SEO_BASE}/${lang}/privacy-policy`,
    });
    setNoindex();
    setHreflang(`/${lang}/privacy-policy`);
    return () => cleanupSeo([]);
  }, [lang, t]);

  return (
    <div className="py-16 md:py-24">
      <Breadcrumb items={[{ label: t("Politique de confidentialité", "Privacy Policy") as string }]} />
      <div className="container mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-accent-foreground mb-6">
          {t("Légal", "Legal")}
        </span>
        <h1 className="font-heading text-4xl font-bold tracking-tight">
          {t("Politique de confidentialité", "Privacy Policy")}
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          {t("Dernière mise à jour : 24 octobre 2026", "Last updated: October 24, 2026")}
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Données collectées", "Data Collected")}</h2>
            <p>{t("ToolTrim collecte les données suivantes :", "ToolTrim collects the following data:")}</p>
            <ul className="mt-2 space-y-1 pl-4 list-disc">
              <li>{t("Email (via le formulaire de diagnostic ou de contact)", "Email (via the diagnostic or contact form)")}</li>
              <li>{t("Prénom (optionnel)", "First name (optional)")}</li>
              <li>{t("Outils sélectionnés dans le diagnostic", "Tools selected in the diagnostic")}</li>
              <li>{t("Profil utilisateur (type d'activité, maturité tech)", "User profile (activity type, tech maturity)")}</li>
              <li>{t("Pour votre compte : adresse e-mail, nom d’affichage et, si vous utilisez Google ou GitHub, les informations d’identité de base transmises par ce fournisseur, dont votre avatar.", "For your account: email address, display name and, when signing in with Google or GitHub, the basic identity information provided by that service, including your avatar.")}</li>
              <li>{t("Pour votre stack sauvegardée : outils, abonnements et montants renseignés, choix et usages déclarés, ainsi que votre métier, votre tarif journalier et vos dates de renouvellement si vous les indiquez.", "For your saved stack: tools, recorded plans and amounts, declared choices and usage, plus your trade, daily rate and renewal dates if you provide them.")}</li>
              <li>{t("Signaux de mesure limités sans cookies via Google Analytics ; dans l’EEE, au Royaume-Uni et en Suisse, cookies et interactions détaillées uniquement après consentement", "Limited cookieless measurement signals via Google Analytics; in the EEA, the UK and Switzerland, cookies and detailed interactions only after consent")}</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Finalité du traitement", "Purpose of Processing")}</h2>
            <ul className="space-y-1 pl-4 list-disc">
              <li>{t("Générer vos résultats de diagnostic personnalisés", "Generate your personalized diagnostic results")}</li>
              <li>{t("Vous connecter à votre espace, retrouver votre stack sur vos appareils et envoyer les e-mails nécessaires à la confirmation ou à la récupération de votre compte.", "Sign you in to your space, make your stack available across devices and send the emails needed to confirm or recover your account.")}</li>
              <li>{t("Si vous soumettez un outil, vous envoyer les e-mails de suivi de votre demande. Ils peuvent présenter nos options payantes : répondez « stop » pour ne plus en recevoir.", "If you submit a tool, send you the emails that follow your request. They may present our paid options: reply “stop” to no longer receive them.")}</li>
              {STACK_ALERTS_ENABLED && <li>{t("Si vous le demandez, vous prévenir par e-mail avant un renouvellement ou quand un éditeur annonce un nouveau prix. Chaque message contient un lien pour arrêter.", "If you ask for it, tell you by email before a renewal or when a publisher announces a new price. Every message carries a link to stop.")}</li>}
              <li>{t("Améliorer la qualité de nos recommandations", "Improve the quality of our recommendations")}</li>
              <li>{t("Vous recontacter si vous avez opté pour le suivi", "Follow up if you opted in for communication")}</li>
              <li>{t("Analyser le trafic du site de manière agrégée", "Analyze site traffic in aggregate")}</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Partage des données", "Data Sharing")}</h2>
            <p>{t(
              "Vos données ne sont jamais revendues à des tiers. Elles peuvent être partagées avec :",
              "Your data is never resold to third parties. It may be shared with:"
            )}</p>
            <ul className="mt-2 space-y-1 pl-4 list-disc">
              <li><strong>Supabase</strong> — {t("hébergement de la base de données (UE)", "database hosting (EU)")}</li>
              <li><strong>Resend</strong> — {t("envoi des e-mails de compte et de service", "delivery of account and service emails")}</li>
              <li><strong>Google / GitHub</strong> — {t("authentification uniquement si vous choisissez ce mode de connexion ; aucun accès à vos dépôts GitHub, contacts ou fichiers Google n’est demandé", "authentication only when you choose that sign-in method; no access to your GitHub repositories, Google contacts or files is requested")}</li>
              <li><strong>Google Analytics</strong> — {t("Consent Mode avancé : signaux limités sans cookies avant accord ou après refus ; cookies et interactions détaillées après accord", "advanced Consent Mode: limited cookieless signals before consent or after refusal; cookies and detailed interactions after consent")}</li>
              <li><strong>Vercel Web Analytics</strong> — {t("mesure d’audience sans cookies d’identification persistants, chargée indépendamment du choix Google Analytics", "audience measurement without persistent identification cookies, loaded independently of the Google Analytics choice")}</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Conservation des données", "Data Retention")}</h2>
            <p>{t(
              "Les données de diagnostic sont conservées 24 mois maximum. Les données de contact sont conservées le temps nécessaire au traitement de votre demande.",
              "Diagnostic data is retained for a maximum of 24 months. Contact data is retained for the time necessary to process your request."
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">{t("Vos droits (RGPD)", "Your Rights (GDPR)")}</h2>
            <p>{t(
              "Conformément au RGPD, vous disposez des droits suivants :",
              "In accordance with GDPR, you have the following rights:"
            )}</p>
            <ul className="mt-2 space-y-1 pl-4 list-disc">
              <li>{t("Droit d'accès à vos données", "Right to access your data")}</li>
              <li>{t("Droit de rectification", "Right to rectification")}</li>
              <li>{t("Droit à l'effacement", "Right to erasure")}</li>
              <li>{t("Droit à la portabilité", "Right to data portability")}</li>
              <li>{t("Droit d'opposition au traitement", "Right to object to processing")}</li>
            </ul>
            <p className="mt-3">{t(
              "Pour exercer ces droits, contactez-nous à : contact@tooltrim.com",
              "To exercise these rights, contact us at: contact@tooltrim.com"
            )}</p>
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">Cookies</h2>
            <p>{t(
              "Google Analytics est chargé dès la visite avec le stockage analytique et publicitaire refusé par défaut. Des signaux limités sont transmis à Google sans cookies analytiques, avant votre choix et même après un refus. Les cookies analytiques et les interactions détaillées ne sont activés qu’après votre accord. Ce fonctionnement ne constitue pas une mesure d’audience exemptée de consentement validée par la CNIL. Accepter et refuser sont proposés au même niveau. Le bandeau est géré par la bibliothèque open source CookieConsent, hébergée sur notre site. Votre choix est conservé six mois dans un cookie strictement nécessaire (tooltrim_consent). Vous pouvez le modifier ou retirer votre accord à tout moment via « Préférences cookies » en pied de page. Le retrait supprime les cookies Google Analytics accessibles et recharge la page pour revenir à la mesure limitée sans cookies. La mesure Vercel reste indépendante de ce choix et n’utilise pas de cookie d’identification persistant.",
              "Google Analytics loads on arrival with analytics and advertising storage denied by default. Limited signals are sent to Google without analytics cookies, before your choice and even after refusal. Analytics cookies and detailed interactions are enabled only after you agree. This does not constitute a CNIL-validated consent-exempt audience measurement solution. Accept and refuse are offered at the same level. The banner runs on the open source CookieConsent library, hosted on our site. Your choice is stored for six months in a strictly necessary cookie (tooltrim_consent). You can change it or withdraw consent at any time using “Cookie preferences” in the footer. Withdrawal deletes accessible Google Analytics cookies and reloads the page to return to limited cookieless measurement. Vercel measurement remains independent of this choice and does not use persistent identification cookies."
            )}</p>
            <p className="mt-3">{t(
              "Ce consentement préalable s’applique aux visiteurs de l’Espace économique européen, du Royaume-Uni et de la Suisse. Ailleurs, le bandeau ne s’affiche pas : Google Analytics fonctionne avec ses cookies dès l’arrivée, et vous pouvez le refuser à tout moment via « Préférences cookies » en pied de page. Le pays est déduit de votre adresse IP par notre hébergeur Vercel, au moment de la visite ; ni l’adresse ni le pays ne sont conservés. Si le pays ne peut pas être déterminé, le bandeau s’affiche.",
              "This prior consent applies to visitors from the European Economic Area, the United Kingdom and Switzerland. Elsewhere, the banner is not shown: Google Analytics runs with its cookies from arrival, and you can refuse it at any time using “Cookie preferences” in the footer. Your country is inferred from your IP address by our host Vercel during the visit; neither the address nor the country is stored. If the country cannot be determined, the banner is shown."
            )}</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
