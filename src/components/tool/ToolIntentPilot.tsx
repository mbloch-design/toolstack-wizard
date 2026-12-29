import { Link } from "react-router-dom";
import type { Tool } from "@/data/types";

type Lang = "fr" | "en";
type Copy = { title: string; detail: string; sources: { label: string; url: string }[] };
type PilotTool = Pick<Tool, "slug" | "id" | "pricing_v5" | "pricing_v5En">;

// Only the pricing and verdict tabs of these two tools receive the pilot.
export const hasIntentPilot = (tool: Pick<Tool, "slug" | "id">) =>
  ["figma", "localdms"].includes(tool.slug || tool.id);

function priceFor(tool: PilotTool, lang: Lang, key: string, unit: string): number | undefined {
  const grid = (lang === "en" && tool.pricing_v5En?.plans?.length ? tool.pricing_v5En : tool.pricing_v5);
  const plan = grid?.plans?.find(p => p.planKey === key && p.nativeCurrency === "USD" && p.pricingUnit === unit);
  if (!plan || plan.comingSoon || (unit === "seat" && (!["monthly", "month"].includes(plan.billingPeriod || "") || plan.billingCommitment !== "annual_prepaid")) ||
      (unit === "one_time" && plan.billingPeriod != null && !["one_time", "one-time"].includes(plan.billingPeriod))) return undefined;
  return typeof plan.nativeAmount === "number" && Number.isFinite(plan.nativeAmount) && plan.nativeAmount >= 0
    ? plan.nativeAmount : undefined;
}

const figmaPricing = "https://www.figma.com/pricing/";
const figmaStarter = "https://help.figma.com/hc/en-us/articles/13838684089751-Starter-plan-overview";
const figmaDev = "https://help.figma.com/hc/en-us/articles/19813618057623-Dev-Mode-for-admins";
const figmaBilling = "https://help.figma.com/hc/en-us/articles/360041061034-Manage-billing-on-the-Professional-plan";
const figmaLibrary = "https://help.figma.com/hc/en-us/articles/360025508373-Publish-a-library";
const figmaPrototype = "https://help.figma.com/hc/en-us/articles/14506587589399-Use-variables-in-prototypes";
const figmaColors = "https://help.figma.com/hc/en-us/articles/360039825114-Manage-color-profiles-in-design-files";
const figmaOffline = "https://help.figma.com/hc/en-us/articles/360040328553-What-can-I-do-offline-in-Figma";
const localPricing = "https://localdms.com/pricing";
const localSaas = "https://localdms.com/pricing-saas";
const localContracts = "https://localdms.com/usecase-contracts";
const localVersions = "https://localdms.com/usecase-version-control";
const localWhy = "https://localdms.com/why-localdms";

export function buildIntentPricing(tool: PilotTool, lang: Lang): Copy[] | null {
  const fr = lang === "fr";
  const slug = tool.slug || tool.id;
  if (slug === "figma") {
    // Fail closed on changed prices or annual commitment: scenarios must be reverified.
    if (priceFor(tool, lang, "professional-full-seat", "seat") !== 16 || priceFor(tool, lang, "professional-dev-seat", "seat") !== 12) return null;
    return fr ? [
      {title: "Faut-il payer Figma pour toute son équipe ?", detail: "Non. Un client peut commenter gratuitement. Un développeur peut consulter les dimensions, copier du code et exporter les éléments graphiques avec un accès View, sans licence Dev. Réserve cette dernière aux développeurs qui utilisent réellement les fonctions avancées de Dev Mode, comme la comparaison des versions et le suivi des maquettes prêtes à développer.", sources: [{label: "Accès Dev et View", url: figmaDev}]},
      {title: "Deux designers, trois développeurs : combien ça coûte ?", detail: "Deux licences Full reviennent à 384 $ par an. Avec trois licences Dev en plus, la facture passe à 816 $. Soit 432 $ de différence par an. Si les trois développeurs n'ont besoin que de consulter les maquettes, cette dépense supplémentaire n'est pas nécessaire. Calcul sur la base de licences Professional toutes facturées à l'année : Full 16 $/mois, Dev 12 $/mois.", sources: [{label: "Tarifs Figma", url: figmaPricing}]},
      {title: "Dans quels cas rester sur le gratuit ?", detail: "Un indépendant peut préparer autant de brouillons qu'il le souhaite et les partager en lecture seule. Le plan Starter limite en revanche l'espace d'équipe à trois fichiers Figma Design et Sites au total, sans bibliothèque de composants partagée. C'est cette limite qui peut justifier le passage à Professional.", sources: [{label: "Limites de Starter", url: figmaStarter}]},
      {title: "Attention aux licences ajoutées en cours d'année", detail: "Sur un abonnement annuel Professional, lorsqu'aucune licence payante déjà achetée n'est disponible, une licence supplémentaire est facturée séparément au mois. Il est possible de l'intégrer à l'abonnement annuel au prorata.", sources: [{label: "Règles de facturation", url: figmaBilling}]}
    ] : [
      {title: "Does everyone on your team need a paid Figma seat?", detail: "No. Clients can review designs and leave comments for free. Developers can inspect measurements, copy code snippets and export assets with a free View seat. Save Dev seats for developers who actually use advanced Dev Mode features, such as comparing design revisions or tracking designs that are ready for development.", sources: [{label: "Dev and View access", url: figmaDev}]},
      {title: "What does Figma cost for two designers and three developers?", detail: "On the Professional plan, two Full seats cost $384 a year. Add three Dev seats and the total rises to $816. That's an extra $432 a year. If those developers only need basic inspection and asset exports, free View seats can cover their needs. Based on annual billing for all paid seats: $16/month per Full seat and $12/month per Dev seat.", sources: [{label: "Figma pricing", url: figmaPricing}]},
      {title: "When is the free plan enough?", detail: "A freelancer can create unlimited drafts and share them for viewing. The Starter plan limits the team folder to three Figma Design and Sites files combined, and doesn't include shared component libraries. The need to collaborate across more files or maintain a shared library is a better reason to upgrade than the sheer number of designs you create.", sources: [{label: "Starter limits", url: figmaStarter}]},
      {title: "Watch out for seats added mid-year", detail: "On an annual Professional subscription, additional paid seats are billed separately each month when no previously purchased seat is available. You can move them onto your annual subscription by paying a prorated amount.", sources: [{label: "Billing rules", url: figmaBilling}]}
    ];
  }
  if (slug === "localdms") {
    // Refuse mismatched amounts pending a fresh review of the capacity/maintenance assumptions.
    if (priceFor(tool, lang, "community", "one_time") !== 0 || priceFor(tool, lang, "professional", "one_time") !== 750 || priceFor(tool, lang, "business", "one_time") !== 3000) return null;
    return fr ? [
      {title: "Gratuit, même dans une entreprise de 25 personnes ?", detail: "Oui, si dix personnes au maximum utilisent LocalDMS simultanément. La licence Community ne limite pas le nombre de comptes créés, mais celui des connexions actives. Elle inclut les mêmes fonctions documentaires que les éditions payantes. Inutile d'acheter une licence pour chaque salarié.", sources: [{label: "Licences locales", url: localPricing}]},
      {title: "Quel budget prévoir sur cinq ans ?", detail: "Pour vingt utilisateurs simultanés, la licence Professional coûte 750 $. Avec la maintenance facultative de 75 $ par an dès la deuxième année, le coût des licences et mises à jour atteint 1 050 $ sur cinq ans. Pour cinquante utilisateurs simultanés, le même calcul donne 4 200 $ : 3 000 $ à l'achat, puis 300 $ par an. Tarifs de la version installée sur ses propres équipements, hors infrastructure.", sources: [{label: "Maintenance et licences", url: localPricing}]},
      {title: "Le coût d'installation à ne pas oublier", detail: "LocalDMS s'installe sur Windows et ne nécessite pas de licence SQL séparée. Le logiciel intègre les sauvegardes programmables, mais l'équipe reste responsable de son serveur, des accès et de la bonne exécution des sauvegardes. Une équipe qui ne souhaite pas s'en charger peut choisir la version cloud gérée par LocalDMS, disponible sur devis.", sources: [{label: "Installation et sauvegardes", url: localWhy}, {label: "Devis SaaS", url: localSaas}]}
    ] : [
      {title: "Can a company with 25 employees use LocalDMS for free?", detail: "Yes, as long as no more than ten people use it at the same time. The Community Edition limits concurrent users rather than the number of registered accounts. It includes the same document management features as the paid on-premises editions. You don't need to buy a licence for every employee.", sources: [{label: "On-premises licences", url: localPricing}]},
      {title: "What should you budget over five years?", detail: "The Professional licence costs $750 for up to 20 concurrent users, with no mandatory subscription. Add the optional $75 annual maintenance plan from year two and the five-year cost of licensing and updates comes to $1,050. For 50 concurrent users, that figure rises to $4,200: $3,000 upfront, followed by $300 a year from year two. Figures cover self-hosted software licensing and maintenance only, excluding infrastructure costs.", sources: [{label: "Maintenance and licences", url: localPricing}]},
      {title: "Don't overlook the cost of running it yourself", detail: "LocalDMS runs on Windows and doesn't require a separate SQL licence. Scheduled backups are built in, but your team remains responsible for its server, access management and making sure backups complete successfully. If you'd rather not manage the infrastructure, LocalDMS offers a managed cloud version on a quote basis.", sources: [{label: "Installation and backups", url: localWhy}, {label: "SaaS quote", url: localSaas}]}
    ];
  }
  return null;
}

const reviewCopy: Record<string, Record<Lang, Copy[]>> = {
  figma: {
    fr: [
      {title: "Quand Figma fait vraiment la différence", detail: "Figma est particulièrement pertinent pour les équipes qui conçoivent plusieurs interfaces avec les mêmes composants. Un designer modifie le bouton principal de son application dans un composant partagé ; ses collègues peuvent ensuite appliquer la modification à leurs propres fichiers. Le gain tient moins au dessin du bouton qu'au fait de ne plus devoir le refaire dans chaque maquette.", sources: [{label: "Bibliothèques", url: figmaLibrary}]},
      {title: "Tester un parcours sans développer l'application", detail: "Un prototype peut simuler un panier dont le total évolue à chaque ajout de produit. Les variables et conditions du plan Professional permettent de reproduire ces interactions sans créer un écran pour chaque scénario. C'est utile pour valider un parcours avant d'investir dans son développement. Un prototype ne valide toutefois pas le fonctionnement technique de l'application finale.", sources: [{label: "Variables et prototypes", url: figmaPrototype}]},
      {title: "Quand lui préférer un autre logiciel", detail: "Pour créer un catalogue destiné à l'imprimerie, mieux vaut conserver un logiciel de PAO. Figma Design gère les profils colorimétriques sRGB et Display P3, mais pas le CMJN natif. Son usage hors connexion est aussi limité : on peut travailler sur des pages déjà chargées, mais pas accéder librement à tous ses fichiers et bibliothèques.", sources: [{label: "Profils colorimétriques", url: figmaColors}, {label: "Travail hors ligne", url: figmaOffline}]}
    ],
    en: [
      {title: "Where Figma makes the biggest difference", detail: "Figma is particularly useful when a team designs multiple interfaces using the same components. A designer can update the main button in a shared library, and colleagues can apply that update to their own files. The real benefit isn't drawing the button faster. It's avoiding the need to redesign it in every mockup.", sources: [{label: "Libraries", url: figmaLibrary}]},
      {title: "Test a user journey before building the application", detail: "A Figma prototype can simulate a shopping cart whose total changes as items are added. Variables and conditional interactions on the Professional plan make this possible without designing a separate screen for every scenario. It's a useful way to evaluate a user journey before investing in development. It doesn't, however, validate the technical implementation of the finished application.", sources: [{label: "Prototype variables", url: figmaPrototype}]},
      {title: "When to choose another tool", detail: "For a catalogue destined for print, keep a dedicated desktop publishing tool. Figma Design supports sRGB and Display P3 colour profiles, but not native CMYK. Offline access is also limited: you can work on pages you've already loaded, but you won't have full access to your libraries and files.", sources: [{label: "Colour profiles", url: figmaColors}, {label: "Working offline", url: figmaOffline}]}
    ]
  },
  localdms: {
    fr: [
      {title: "Quand un simple dossier partagé ne suffit plus", detail: "Un contrat modifié par plusieurs personnes pose vite deux questions : quelle version est la bonne, et qui l'a validée ? LocalDMS conserve les versions précédentes et associe les décisions de validation au document. Il permet aussi de verrouiller un fichier pendant sa modification, pour éviter deux versions concurrentes.", sources: [{label: "Gestion des versions", url: localVersions}]},
      {title: "Relier un document à une donnée métier", detail: "LocalDMS permet de créer un registre de fournisseurs avec des champs personnalisés, puis de rattacher à chaque fournisseur ses contrats et ses pièces justificatives. Les listes peuvent être importées ou exportées en CSV. C'est intéressant si l'équipe gère déjà un tableau Excel et un dossier de fichiers en parallèle. Si elle doit simplement partager quelques documents, cette organisation risque d'être superflue.", sources: [{label: "Registres et listes", url: localWhy}, {label: "Fonctions incluses", url: localPricing}]},
      {title: "Ce n'est pas un outil de signature de contrats", detail: "LocalDMS enregistre les validations internes, mais l'éditeur précise qu'elles ne constituent pas une signature contractuelle engageant une partie externe. Il n'automatise pas non plus le suivi des échéances, des obligations ou l'analyse des clauses. Pour faire signer un contrat à un client ou gérer son renouvellement, il faut conserver un outil dédié. LocalDMS peut ensuite conserver le document signé et son historique.", sources: [{label: "Limites des signatures internes", url: localContracts}]}
    ],
    en: [
      {title: "When a shared folder is no longer enough", detail: "A contract edited by several people can quickly raise two questions: which is the current version, and who approved it? LocalDMS keeps earlier revisions and attaches approval records to the document. It can also lock a file while someone edits it to prevent conflicting changes.", sources: [{label: "Version control", url: localVersions}]},
      {title: "Connect documents with business records", detail: "LocalDMS lets you create a supplier register with custom fields and link each supplier to its contracts and supporting documents. You can import and export these lists as CSV files. This is worth considering if you're already maintaining a spreadsheet alongside a separate set of document folders. If all you need is to share a handful of files, the additional structure may be unnecessary.", sources: [{label: "Registers and lists", url: localWhy}, {label: "Included features", url: localPricing}]},
      {title: "It's not a contract-signing platform", detail: "LocalDMS records internal approvals, but the vendor explicitly distinguishes them from binding signatures by external contracting parties. It also lacks automated contract renewal reminders, obligation tracking and clause analysis. You'll need a separate solution for getting a client to sign an agreement or managing its renewal. LocalDMS can then serve as the repository for the signed document and its revision history.", sources: [{label: "Internal signature limitations", url: localContracts}]}
    ]
  }
};

export function ToolIntentPilot({tool, lang, kind, basePath}: {tool: PilotTool; lang: Lang; kind: "pricing" | "review"; basePath: string}) {
  const fr = lang === "fr";
  const rows = kind === "pricing" ? buildIntentPricing(tool, lang) : reviewCopy[tool.slug || tool.id]?.[lang];
  if (!rows?.length) return null;
  const sourceRelationship = "noopener noreferrer nofollow";
  return (
    <section className={kind === "pricing" ? "td-pricing-faq" : "td-section"} data-intent-pilot={kind} aria-labelledby="td-intent-pilot-title">
      {rows.map((row, index) => (
        <div className="td-pricing-faq" key={row.title}>
          {index === 0 ? <h2 className="td-title" id="td-intent-pilot-title">{row.title}</h2> : <h3 className="td-subtitle">{row.title}</h3>}
          <p className="td-analysis-paragraph">{row.detail}</p>
          <div className="td-chips" aria-label="Sources">
            {row.sources.map(source => <a key={source.url} className="td-chip" href={source.url} target="_blank" rel={sourceRelationship}>{source.label}</a>)}
          </div>
        </div>
      ))}
      {kind === "review" && <p className="td-analysis-paragraph">{fr ? "Analyse documentaire de ToolTrim, distincte des avis des membres." : "ToolTrim’s documentation-based analysis, separate from member reviews."}</p>}
      <div className="td-chips">
        <Link className="td-chip" to={basePath}>{fr ? "Fiche complète" : "Full overview"}</Link>
        {kind === "review" && <Link className="td-chip" to={basePath + (fr ? "/prix" : "/pricing")}>{fr ? "Calculer le budget" : "Work out the budget"}</Link>}
      </div>
    </section>
  );
}
