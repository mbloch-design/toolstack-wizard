/** Awin LinkBuilder publisher 2901291, verified 2026-12-29.
 * Only enabled rows copied verbatim from returned URLs (not reconstructed).
 * Held rows remain in the private registry and cannot appear as new CTA URLs.
 */
export const awinPlacementStatus = {
  'pdf-agile': 'enabled', flexclip: 'hold-terms', piktochart: 'hold-terms',
  b12: 'hold-contract', 'magix-video-deluxe': 'hold-prospective',
  'movavi-video-editor': 'hold-prospective', videoscribe: 'hold-prospective',
} as const;

const enabledLinks: Readonly<Record<string, string>> = Object.freeze({
  "tt-pdf-agile-fr-fiche": "https://www.awin1.com/cread.php?awinmid=123770&awinaffid=2901291&campaign=&clickref=tt-pdf-agile-fr-fiche&clickref2=&clickref3=&clickref4=&clickref5=&clickref6=&ued=https%3A%2F%2Fwww.pdfagile.com%2F&platform=pl",
  "tt-pdf-agile-fr-pricing": "https://www.awin1.com/cread.php?awinmid=123770&awinaffid=2901291&campaign=&clickref=tt-pdf-agile-fr-pricing&clickref2=&clickref3=&clickref4=&clickref5=&clickref6=&ued=https%3A%2F%2Fwww.pdfagile.com%2Fpricing&platform=pl",
  "tt-pdf-agile-en-fiche": "https://www.awin1.com/cread.php?awinmid=123770&awinaffid=2901291&campaign=&clickref=tt-pdf-agile-en-fiche&clickref2=&clickref3=&clickref4=&clickref5=&clickref6=&ued=https%3A%2F%2Fwww.pdfagile.com%2F&platform=pl",
  "tt-pdf-agile-en-compare": "https://www.awin1.com/cread.php?awinmid=123770&awinaffid=2901291&campaign=&clickref=tt-pdf-agile-en-compare&clickref2=&clickref3=&clickref4=&clickref5=&clickref6=&ued=https%3A%2F%2Fwww.pdfagile.com%2F&platform=pl"
});
const expectedLegacy = 'https://tidd.ly/4iWjapP';

export function resolveAwinPlacement(input: {
  slug?: string; lang?: string; context: 'fiche' | 'pricing' | 'compare';
  fallback?: string; comparisonPair?: string;
}): string | undefined {
  // A changed/missing catalogue affiliate URL is not permission to override it.
  if (input.slug !== 'pdf-agile' || input.fallback !== expectedLegacy ||
      (input.lang !== 'en' && input.lang !== 'fr') ||
      (input.context === 'compare' && input.comparisonPair !== 'pdf-agile-vs-adobe-acrobat')) {
    return input.fallback;
  }
  return enabledLinks['tt-' + input.slug + '-' + input.lang + '-' + input.context] || input.fallback;
}
