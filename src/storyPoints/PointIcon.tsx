/**
 * The two sides of a story point token, drawn like the two faces of a real token: a pale disc
 * for the light side and a near-black disc for the dark side. The colors are fixed and do not
 * follow the text color, so the light side looks light and the dark side looks dark on every
 * background (a ring and a disc drawn in the text color swapped places between Owlbear's dark
 * and light themes). Each has a thin edge in the opposite shade, so it stays visible against
 * a background of its own color.
 */
import { PIP_COLORS } from '../dice3d/dieAppearance';
import type { PoolSide } from './storyPoints';

export function PointIcon({ side }: { side: PoolSide }) {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r="6.4"
        fill={PIP_COLORS[side].fill}
        stroke={PIP_COLORS[side].edge}
        strokeWidth="1.2"
      />
    </svg>
  );
}
