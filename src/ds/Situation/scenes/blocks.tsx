import { bubble, fine, hide, ink, line, lines, shoe, touch, type Scene } from "./kit";

/**
 * Scenes that a block of the sheet draws itself, not chosen by a situation's data (27/11/2026). Same pencil, same
 * scale; drawn bolder than a situation's scene (fewer, larger pieces) because the block shows it at about 72 px.
 */
export const BLOCKS = {
  /** « L'avis d'un free » (skill and MCP sheets): advice between peers. */
  "peer-advice": { box: [20, 6, 200, 129], touch: "butter", gag: "Conseil entre pairs : l'un parle, café à la main et clin d'œil ; l'autre note tout comme parole d'évangile.", draw: (t) => (
    <>
      {/* The one who has been there: coffee in hand, a wink, a finger up. */}
      <path d="M50 62H90L95 112H45Z" {...hide} />
      <path d="M60 112V128M80 112V128" {...line} />
      {shoe(52, 129, true)}{shoe(79, 129)}
      <circle cx="70" cy="40" r="19" {...hide} />
      <path d="M51 36C53 16 87 15 89 34C80 27 62 27 51 36Z" {...ink} {...line} />
      <path d="M59 42q4 -5 9 0" {...line} />
      <circle cx="79" cy="41" r="3.2" {...ink} />
      <path d="M61 50q9 9 18 0" {...line} />
      <path d="M90 72C102 64 106 54 106 44M106 44v-9" {...line} />
      <path d="M50 72C40 80 38 90 44 96" {...line} />
      <path d="M28 86H46V102C46 110 28 110 28 102Z" {...touch(t)} />
      <path d="M28 90q-8 0 -8 6q0 6 8 6" {...line} />
      <path d="M34 80q-4 -5 0 -10M41 80q-4 -5 0 -10" {...fine} />
      {/* The advice, as a bright idea. */}
      {bubble(112, 6, 44, 32)}
      <circle cx="134" cy="18" r="6" {...line} />
      <path d="M131 26h6M134 12v2" {...fine} />
      {/* The one who listens: eyes wide, taking it all down. */}
      <path d="M148 66H188L193 114H143Z" {...hide} />
      <path d="M158 114V128M178 114V128" {...line} />
      {shoe(150, 129, true)}{shoe(177, 129)}
      <circle cx="168" cy="46" r="19" {...hide} />
      <path d="M152 36l4 -9l4 7l4 -9l4 7l4 -9l4 7l4 -7" {...line} />
      <circle cx="162" cy="46" r="3.2" {...ink} /><circle cx="175" cy="46" r="3.2" {...ink} />
      <circle cx="168" cy="57" r="3" {...line} />
      <path d="M150 80H186V106H150Z" {...hide} />
      {lines(156, 88, 22, 3, 6)}
      <path d="M186 84L200 68" {...line} />
    </>
  ) },
} satisfies Record<string, Scene>;
