/**
 * One narrative symbol drawn as a small picture, in the same shapes as on the dice
 * (see faceTexture.ts):
 *   success = a check mark in a ring       failure = a cross in a ring
 *   advantage = a solid triangle pointing up     threat = a hollow triangle pointing down
 *   triumph = a solid star                 despair = a solid skull
 *   light = a pale disc                    dark = a near-black disc
 *
 * It is drawn in the current text color and scales with its `size`.
 */
import type { ResultSymbol } from '../dice/describeResult';
import { SKULL_PATH_DATA } from '../dice/skullShape';
import { PIP_COLORS } from '../dice3d/dieAppearance';

/** The picture is drawn in a 100 by 100 box. The middle is at 50, 50. */
const MIDDLE = 50;
const RADIUS = 46;
const LINE_WIDTH = 7;

/** Corner points of a five pointed star, as text for an SVG polygon. */
function buildStarPoints(): string {
  const innerRadius = RADIUS * 0.45;
  const points: string[] = [];
  // A star has ten corners, alternating between outer tips and inner dips.
  for (let corner = 0; corner < 10; corner++) {
    const cornerRadius = corner % 2 === 0 ? RADIUS : innerRadius;
    const angle = -Math.PI / 2 + (corner * Math.PI) / 5;
    points.push(
      `${(MIDDLE + Math.cos(angle) * cornerRadius).toFixed(1)},${(MIDDLE + Math.sin(angle) * cornerRadius).toFixed(1)}`,
    );
  }
  return points.join(' ');
}

const STAR_POINTS = buildStarPoints();

/** The three corners of the triangle pointing up (advantage). */
const UP_TRIANGLE_POINTS = `${MIDDLE},${MIDDLE - RADIUS * 0.9} ${MIDDLE + RADIUS * 0.9},${MIDDLE + RADIUS * 0.7} ${MIDDLE - RADIUS * 0.9},${MIDDLE + RADIUS * 0.7}`;

/**
 * The three corners of the triangle pointing down (threat). It is the up triangle turned upside
 * down.
 */
const DOWN_TRIANGLE_POINTS = `${MIDDLE},${MIDDLE + RADIUS * 0.9} ${MIDDLE + RADIUS * 0.9},${MIDDLE - RADIUS * 0.7} ${MIDDLE - RADIUS * 0.9},${MIDDLE - RADIUS * 0.7}`;

interface SymbolIconProps {
  symbol: ResultSymbol;
  /** Width and height in pixels. */
  size?: number;
}

export function SymbolIcon({ symbol, size = 22 }: SymbolIconProps) {
  const isSolid = symbol === 'advantage' || symbol === 'triumph';

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill={isSolid ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={LINE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {(symbol === 'success' || symbol === 'failure') && (
        <circle cx={MIDDLE} cy={MIDDLE} r={RADIUS * 0.95} fill="none" />
      )}
      {symbol === 'success' && (
        <path
          d={`M${MIDDLE - RADIUS * 0.45},${MIDDLE} L${MIDDLE - RADIUS * 0.1},${MIDDLE + RADIUS * 0.35} L${MIDDLE + RADIUS * 0.5},${MIDDLE - RADIUS * 0.35}`}
          fill="none"
        />
      )}
      {symbol === 'failure' && (
        <path
          d={`M${MIDDLE - RADIUS * 0.4},${MIDDLE - RADIUS * 0.4} L${MIDDLE + RADIUS * 0.4},${MIDDLE + RADIUS * 0.4} M${MIDDLE + RADIUS * 0.4},${MIDDLE - RADIUS * 0.4} L${MIDDLE - RADIUS * 0.4},${MIDDLE + RADIUS * 0.4}`}
          fill="none"
        />
      )}
      {symbol === 'advantage' && <polygon points={UP_TRIANGLE_POINTS} />}
      {symbol === 'threat' && <polygon points={DOWN_TRIANGLE_POINTS} />}
      {symbol === 'triumph' && <polygon points={STAR_POINTS} />}
      {/* The light and dark pips keep their own colors, so they look right on any background. */}
      {(symbol === 'lightSide' || symbol === 'darkSide') && (
        <circle
          cx={MIDDLE}
          cy={MIDDLE}
          r={RADIUS * 0.88}
          fill={PIP_COLORS[symbol === 'lightSide' ? 'light' : 'dark'].fill}
          stroke={PIP_COLORS[symbol === 'lightSide' ? 'light' : 'dark'].edge}
        />
      )}
      {/* The skull is filled, with holes for the eyes and nose, and has no outline. */}
      {symbol === 'despair' && (
        <path d={SKULL_PATH_DATA} fill="currentColor" fillRule="evenodd" stroke="none" />
      )}
    </svg>
  );
}
