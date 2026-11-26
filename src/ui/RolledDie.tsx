/**
 * A die that has been rolled, drawn small: the shape and color of the die, with the symbols
 * of the face that landed up in the middle. A blank face shows no symbols.
 *
 * The shapes are the same flat outlines the dice bar uses (see dieOutlines.ts).
 */
import type { CSSProperties } from 'react';
import { classifyDieFace, describeSymbolCount, listFaceSymbols } from '../dice/describeResult';
import type { SingleDieRoll } from '../dice/dieTypes';
import { DIE_APPEARANCE, HIGHLIGHT_GLOW_COLORS } from '../dice3d/dieAppearance';
import { DIE_OUTLINES } from './dieOutlines';
import { SymbolIcon } from './SymbolIcon';
import './rolledDie.css';

/**
 * How big the symbols are compared with the die: one alone is large, several share the face.
 * The eight-sided dice (ability and difficulty) are drawn as diamonds, which leave less room
 * in the middle than the other shapes, so their symbols are smaller.
 */
const SYMBOL_SIZE_RATIOS = {
  diamond: { one: 0.42, several: 0.3 },
  other: { one: 0.55, several: 0.38 },
} as const;

interface RolledDieProps {
  roll: SingleDieRoll;
  /** Width and height in pixels. */
  size: number;
  /**
   * False draws a plain shape without symbols, for small spaces. A blank die is dimmed then,
   * since its empty face is the only thing that tells it apart. The symbols are still in the
   * tooltip, and triumph and despair dice still glow.
   */
  showSymbols?: boolean;
}

export function RolledDie({ roll, size, showSymbols = true }: RolledDieProps) {
  const appearance = DIE_APPEARANCE[roll.dieKind];
  // One entry per symbol, so a face with two successes draws two.
  const symbolsOnFace = listFaceSymbols(roll.face).flatMap(({ symbol, count }) =>
    Array.from({ length: count }, () => symbol),
  );
  const isDiamond = roll.dieKind === 'ability' || roll.dieKind === 'difficulty';
  const sizeRatios = SYMBOL_SIZE_RATIOS[isDiamond ? 'diamond' : 'other'];
  const symbolSize = size * (symbolsOnFace.length === 1 ? sizeRatios.one : sizeRatios.several);
  const description =
    listFaceSymbols(roll.face)
      .map((symbolCount) => describeSymbolCount(symbolCount))
      .join(', ') || 'blank';

  // Triumph and despair dice glow softly, like they do in the tray.
  const highlight = classifyDieFace(roll.face);
  const glowColor =
    highlight === 'triumph' || highlight === 'despair' ? HIGHLIGHT_GLOW_COLORS[highlight] : null;

  return (
    <span
      className={[
        'rolled-die',
        glowColor && 'rolled-die-glowing',
        !showSymbols && highlight === 'blank' && 'rolled-die-dimmed',
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          width: size,
          height: size,
          color: appearance.symbolColor,
          '--rolled-die-glow': glowColor ?? undefined,
        } as CSSProperties
      }
      title={`${appearance.label}: ${description}`}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {/* A faint light edge, so the black die does not disappear into a dark card. */}
        <path
          d={DIE_OUTLINES[roll.dieKind]}
          fill={appearance.bodyColor}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth="1.5"
        />
      </svg>
      {showSymbols && (
        <span className="rolled-die-symbols">
          {symbolsOnFace.map((symbol, symbolNumber) => (
            <SymbolIcon key={symbolNumber} symbol={symbol} size={symbolSize} />
          ))}
        </span>
      )}
    </span>
  );
}
