import type { ComparisonDecisionGuide } from './comparisonDecisionGuides';

// Independent editorial comparison; no new offer links or ranking changes.
export const unbounceLeadpagesGuide: Record<'fr' | 'en', ComparisonDecisionGuide> = {
  "fr": {
    "checkedAt": "2026-12-29",
    "scope": "Tarifs publics USD, facturation mensuelle régulière ; indépendants et petites équipes.",
    "intro": "Comparer seulement les prix d’entrée masque le vrai choix : publier, mener des tests A/B, ou automatiser la répartition des visiteurs. Si ton éditeur actuel suffit, ne finance pas un second outil.",
    "scenarios": [
      {
        "situation": "Trois personnes modifient les pages",
        "choice": "Comparer Unbounce Experiment",
        "reason": "149 $/mois, trois utilisateurs, deux domaines racines, tests A/B et 30 000 visiteurs uniques au compte.",
        "limit": "Le trafic de toutes les pages consomme le même quota. Un mois fort peut entraîner des frais."
      },
      {
        "situation": "Tests A/B en solo",
        "choice": "Comparer Leadpages Grow",
        "reason": "99 $/mois pour tester jusqu’à six variantes, quatre domaines, un siège d’édition, une carte de chaleur sur une page.",
        "limit": "Les crédits IA et connexions sont limités. Aucun gain de conversion garanti."
      }
    ],
    "criteria": [
      {
        "title": "Publier sans tester",
        "a": "Starter : 5 pages, 500 visiteurs uniques/mois, 1 utilisateur et 1 domaine racine.",
        "b": "Pro : 25 pages, 1 domaine personnalisé ; trafic non plafonné annoncé.",
        "takeaway": "Pour une page occasionnelle, privilégie la solution la plus simple que tu as déjà.",
        "source": 1
      },
      {
        "title": "Tester deux variantes",
        "a": "Experiment : A/B, 2 domaines racines et 3 utilisateurs.",
        "b": "Grow : A/B manuel, 6 variantes par page, 4 domaines et 1 siège.",
        "takeaway": "Compare le forfait qui inclut le test et les accès nécessaires, pas le forfait de publication.",
        "source": 3
      },
      {
        "title": "Trafic variable",
        "a": "Quota au compte ; 80 $ par tranche entamée de 10 000 visites supplémentaires, selon conditions.",
        "b": "Pas de plafond de trafic ni frais au visiteur annoncés ; limites de domaines, crédits, sièges et connexions.",
        "takeaway": "Chiffre un mois fort et vérifie aussi le coût de tes autres outils.",
        "source": 2
      },
      {
        "title": "Optimiser plusieurs pages",
        "a": "Optimize : Smart Traffic, 50 000 visiteurs et 5 utilisateurs.",
        "b": "Optimize : Smart Traffic, cartes de chaleur partout, 3 sièges. Grow inclut une carte de chaleur sur une page.",
        "takeaway": "Ne confonds pas les offres homonymes : compare les fonctions et la taille de l’équipe.",
        "source": 3
      }
    ],
    "prices": [
      {
        "label": "Publication, sans A/B",
        "a": "Starter · 29 $/mois",
        "b": "Pro · 29 $/mois",
        "note": "Unbounce 500 visiteurs, Leadpages trafic non plafonné annoncé. Limites de pages et domaines différentes."
      },
      {
        "label": "Tests A/B, mensuel",
        "a": "Experiment · 149 $/mois",
        "b": "Grow · 99 $/mois",
        "note": "50 $ d’écart mensuel ; 3 utilisateurs côté Unbounce, 1 siège d’édition côté Leadpages."
      },
      {
        "label": "Orientation automatique, mensuel",
        "a": "Optimize · 249 $/mois",
        "b": "Optimize · 199 $/mois",
        "note": "Les offres ne sont pas équivalentes. Vérifie les utilisateurs, domaines et limites."
      },
      {
        "label": "Un mois avec pic de trafic",
        "a": "Build · 99 $/mois ; 20 001 visiteurs peuvent porter la facture à 179 $ si les frais s’appliquent et le plan reste identique.",
        "b": "Grow · 99 $/mois ; pas de frais au visiteur annoncés.",
        "note": "Exemple de facturation, pas une prévision. Prix USD réguliers et taxes à confirmer."
      }
    ],
    "priceNote": "Prix mensuels USD réguliers sur pages officielles, hors promotions et taxes non confirmées. Unbounce et Leadpages offrent aussi une facturation annuelle distincte. Aucune conversion monétaire ni gain de conversion déduit.",
    "switching": [
      {
        "title": "Garder",
        "text": "Ton CMS ou ton outil actuel publie les pages et transmet les prospects correctement ? Garde-le tant qu’aucun besoin de test ne justifie le changement."
      },
      {
        "title": "Changer",
        "text": "Si les plafonds de trafic, le nombre de domaines ou les accès freinent des campagnes récurrentes, vérifie le nouveau forfait sur une campagne sans toucher à la production."
      }
    ],
    "trial": [
      "Définis le même objectif de conversion et prépare une variante de titre.",
      "Contrôle la transmission d’un prospect test autorisé vers le CRM, sans importer une base entière.",
      "Chiffre le tarif mensuel pour le volume actuel et un mois fort ; compare l’accès de l’équipe et les conditions du renouvellement."
    ],
    "faq": [
      {
        "question": "Lequel coûte moins cher pour les tests A/B ?",
        "answer": "Au tarif mensuel USD régulier, Leadpages Grow (99 $) coûte 50 $ de moins qu’Unbounce Experiment (149 $). Mais Grow inclut un siège d’édition et Experiment trois utilisateurs. Compare les accès et domaines nécessaires."
      },
      {
        "question": "Que coûte un dépassement de trafic ?",
        "answer": "Unbounce documente 80 $ par tranche entamée de 10 000 visites supplémentaires au compte si tu conserves le forfait. Leadpages annonce un trafic non plafonné sans frais de dépassement visiteurs. Ses autres limites restent applicables."
      },
      {
        "question": "Faut-il un outil séparé pour publier une seule page ?",
        "answer": "Pas forcément. Si ton site actuel peut publier et capter les demandes, garde-le. La valeur des forfaits de test dépend du trafic et d’un objectif de conversion mesurable."
      }
    ],
    "alternatives": [
      {
        "slug": "instapage",
        "name": "Instapage",
        "reason": "Comparer Optimize pour les tests A/B côté serveur, en vérifiant le quota de visiteurs."
      },
      {
        "slug": "framer",
        "name": "Framer",
        "reason": "Comparer avec ton site existant ; Convert pour les tests A/B est une option Pro/Enterprise."
      }
    ],
    "sources": [
      {
        "label": "Unbounce · Plans",
        "url": "https://unbounce.com/compare-plan-features/"
      },
      {
        "label": "Unbounce · Traffic overages",
        "url": "https://documentation.unbounce.com/hc/en-us/articles/360044911872-What-Happens-if-I-Exceed-The-Traffic-Limit-on-My-Plan"
      },
      {
        "label": "Leadpages · Pricing",
        "url": "https://leadpages.com/pricing"
      },
      {
        "label": "Leadpages · Plans and credits",
        "url": "https://support.leadpages.com/hc/en-us/articles/44792610977677--Leadpages-Plans-Pricing-AI-Credits"
      },
      {
        "label": "Instapage · Plans",
        "url": "https://instapage.com/plans"
      },
      {
        "label": "Framer · A/B testing",
        "url": "https://www.framer.com/help/articles/how-to-run-an-a-b-test-on-your-framer-site/"
      }
    ]
  },
  "en": {
    "checkedAt": "2026-12-29",
    "scope": "Public regular monthly USD prices; freelancers and small teams.",
    "intro": "Entry prices hide the real choice: publishing, manual A/B testing, or automated traffic routing. If your existing website builder does the job, skip a new subscription.",
    "scenarios": [
      {
        "situation": "Three people edit pages",
        "choice": "Evaluate Unbounce Experiment",
        "reason": "$149/month, three users, two root domains, native A/B testing and 30,000 monthly unique visitors across the account.",
        "limit": "All pages share the visitor allowance. A busy month can incur extra fees."
      },
      {
        "situation": "Solo A/B testing",
        "choice": "Evaluate Leadpages Grow",
        "reason": "At $99/month it includes up to six variants per page, four domains, one editing seat and a heatmap on one page.",
        "limit": "AI credits and connections have limits. Higher conversion is not guaranteed."
      }
    ],
    "criteria": [
      {
        "title": "Publish without tests",
        "a": "Starter: five pages, 500 unique visitors/month, one user and one root domain.",
        "b": "Pro: 25 pages, one custom domain, advertised no traffic cap.",
        "takeaway": "For an occasional page, use the simplest existing solution first.",
        "source": 1
      },
      {
        "title": "Test two variants",
        "a": "Experiment: native A/B testing, two root domains and three users.",
        "b": "Grow: manual A/B testing, six variants per page, four domains and one editing seat.",
        "takeaway": "Compare the plan with testing and the access you need, not a publishing-only plan.",
        "source": 3
      },
      {
        "title": "Fluctuating traffic",
        "a": "Account-wide allowance; $80 per additional block of 10,000 visits, rounded up, subject to terms.",
        "b": "No advertised visitor cap or per-visitor overages; domain, credit, seat and connection limits still apply.",
        "takeaway": "Price a busy month and check the cost of your other tools.",
        "source": 2
      },
      {
        "title": "Optimize multiple pages",
        "a": "Optimize: Smart Traffic, 50,000 visitors and five users.",
        "b": "Optimize: Smart Traffic, all-page heatmaps, three editing seats. Grow includes a heatmap on one page.",
        "takeaway": "Identical plan names do not imply identical capabilities or access.",
        "source": 3
      }
    ],
    "prices": [
      {
        "label": "Publish without A/B",
        "a": "Starter · $29/month",
        "b": "Pro · $29/month",
        "note": "Unbounce 500 visitors; Leadpages advertises uncapped traffic. Page and domain allowances differ."
      },
      {
        "label": "A/B testing, monthly",
        "a": "Experiment · $149/month",
        "b": "Grow · $99/month",
        "note": "$50 monthly difference; three Unbounce users versus one Leadpages editing seat."
      },
      {
        "label": "Automatic routing, monthly",
        "a": "Optimize · $249/month",
        "b": "Optimize · $199/month",
        "note": "Not equivalent plans. Check seats, domains and limits."
      },
      {
        "label": "A busy traffic month",
        "a": "Build · $99/month; 20,001 visitors could increase the bill to $179 if the fee applies and the plan remains unchanged.",
        "b": "Grow · $99/month; no advertised visitor overage charges.",
        "note": "Illustrative billing example, not a forecast. Regular public USD rates, taxes unconfirmed."
      }
    ],
    "priceNote": "Regular monthly USD prices from official sources, excluding promotions and unconfirmed taxes. Both also offer separate annual billing. No currency conversion or conversion lift is assumed.",
    "switching": [
      {
        "title": "Keep",
        "text": "Does your current CMS publish pages and pass leads correctly? Keep it unless a testing requirement justifies changing."
      },
      {
        "title": "Switch",
        "text": "If visitor limits, domains or access repeatedly block campaigns, evaluate the new plan on one campaign without changing production."
      }
    ],
    "trial": [
      "Define the same conversion goal and prepare one headline variation.",
      "Check that a permitted test lead reaches your CRM without importing your whole list.",
      "Price your current traffic and a busy month; compare team access and renewal conditions."
    ],
    "faq": [
      {
        "question": "Which is cheaper for A/B testing?",
        "answer": "At regular monthly USD rates, Leadpages Grow ($99) costs $50 less than Unbounce Experiment ($149). Grow includes one editing seat and Experiment three users. Check the access and domains you need."
      },
      {
        "question": "What happens when traffic exceeds the allowance?",
        "answer": "Unbounce documents $80 per extra block of 10,000 visits across the account, rounded up if the plan remains unchanged. Leadpages advertises no visitor limit or visitor overage fees. Other limits still apply."
      },
      {
        "question": "Do I need separate software for one landing page?",
        "answer": "Not necessarily. If your existing site can publish a page and capture enquiries, keep it. Testing plans have value only if traffic and a measurable conversion goal support decisions."
      }
    ],
    "alternatives": [
      {
        "slug": "instapage",
        "name": "Instapage",
        "reason": "Compare Optimize for server-side A/B testing; check visitor allowances."
      },
      {
        "slug": "framer",
        "name": "Framer",
        "reason": "Compare with your existing site; Convert is an A/B testing add-on for Pro/Enterprise."
      }
    ],
    "sources": [
      {
        "label": "Unbounce · Plans",
        "url": "https://unbounce.com/compare-plan-features/"
      },
      {
        "label": "Unbounce · Traffic overages",
        "url": "https://documentation.unbounce.com/hc/en-us/articles/360044911872-What-Happens-if-I-Exceed-The-Traffic-Limit-on-My-Plan"
      },
      {
        "label": "Leadpages · Pricing",
        "url": "https://leadpages.com/pricing"
      },
      {
        "label": "Leadpages · Plans and credits",
        "url": "https://support.leadpages.com/hc/en-us/articles/44792610977677--Leadpages-Plans-Pricing-AI-Credits"
      },
      {
        "label": "Instapage · Plans",
        "url": "https://instapage.com/plans"
      },
      {
        "label": "Framer · A/B testing",
        "url": "https://www.framer.com/help/articles/how-to-run-an-a-b-test-on-your-framer-site/"
      }
    ]
  }
};
