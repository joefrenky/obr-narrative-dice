/**
 * The two sides of a story point token, drawn as two coins: a pale coin with a sun for the
 * light side and a near-black coin with a crescent moon for the dark side. The marks make the
 * sides readable without relying on color, and make the tokens look different from the round
 * pips on the light and dark die. The colors are fixed and do not follow the text color, so
 * the light side looks light and the dark side looks dark on every background (a ring and a
 * disc drawn in the text color swapped places between Owlbear's dark and light themes). Each
 * coin has an edge in the opposite shade, so it stays visible against a background of its own
 * color. The marks are kept bold so they still read at the size of the pill.
 */
import { PIP_COLORS } from '../dice3d/dieAppearance';
import type { PoolSide } from './storyPoints';

/** The coin is drawn in a 40 by 40 box and shown this many pixels wide. */
const COIN_SIZE_IN_PIXELS = 22;

/** Eight short, thick rays around the sun, starting just outside the sun's dot. */
const SUN_RAYS_PATH =
  'M29.40 20.00L33.40 20.00M26.65 26.65L29.48 29.48M20.00 29.40L20.00 33.40M13.35 26.65L10.52 29.48M10.60 20.00L6.60 20.00M13.35 13.35L10.52 10.52M20.00 10.60L20.00 6.60M26.65 13.35L29.48 10.52';

/** A crescent moon, opening to the right. */
const MOON_PATH = 'M23.5 8.5A11.5 11.5 0 1 0 23.5 31.5A9 9 0 1 1 23.5 8.5Z';

export function PointIcon({ side }: { side: PoolSide }) {
  const { fill, edge } = PIP_COLORS[side];

  return (
    <svg
      viewBox="0 0 40 40"
      width={COIN_SIZE_IN_PIXELS}
      height={COIN_SIZE_IN_PIXELS}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="18" fill={fill} stroke={edge} strokeWidth="2" />
      {side === 'light' ? (
        <>
          <circle cx="20" cy="20" r="5.6" fill={edge} />
          <path d={SUN_RAYS_PATH} stroke={edge} strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <path d={MOON_PATH} fill={edge} />
      )}
    </svg>
  );
}
