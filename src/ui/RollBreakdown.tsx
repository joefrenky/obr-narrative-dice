/**
 * A list of what each die in a roll showed: the die's color and name, and the symbols on the
 * face that landed up. Used by the result over the tray and by the cards in the roll log.
 */
import { describeSymbolCount, listFaceSymbols } from '../dice/describeResult';
import type { DieFace, SingleDieRoll } from '../dice/dieTypes';
import { hasFixedSymbols } from '../dice/fixedSymbols';
import { DIE_APPEARANCE } from '../dice3d/dieAppearance';
import { SymbolIcon } from './SymbolIcon';
import './rollBreakdown.css';

interface RollBreakdownProps {
  /** What each die showed, in the order the dice were thrown. */
  rolls: readonly SingleDieRoll[];
  /** Symbols added by hand, shown as one more line after the dice. */
  fixedSymbols?: DieFace;
  /** Extra class names, so the place that uses the list can give it a background and spacing. */
  className?: string;
}

export function RollBreakdown({ rolls, fixedSymbols, className = '' }: RollBreakdownProps) {
  return (
    <ul className={`roll-breakdown ${className}`} aria-label="What each die rolled">
      {rolls.map((roll, rollNumber) => {
        const faceSymbols = listFaceSymbols(roll.face);
        return (
          <li key={rollNumber}>
            <span
              className="roll-breakdown-dot"
              style={{ background: DIE_APPEARANCE[roll.dieKind].bodyColor }}
            />
            <span className="roll-breakdown-name">{DIE_APPEARANCE[roll.dieKind].label}</span>
            <span className="roll-breakdown-symbols">
              {faceSymbols.length === 0 ? (
                <span className="roll-breakdown-blank">blank</span>
              ) : (
                faceSymbols.map(({ symbol, count }) => (
                  <span key={symbol} title={describeSymbolCount({ symbol, count })}>
                    {Array.from({ length: count }, (_unused, copy) => (
                      <SymbolIcon key={copy} symbol={symbol} size={16} />
                    ))}
                  </span>
                ))
              )}
            </span>
          </li>
        );
      })}
      {fixedSymbols && hasFixedSymbols(fixedSymbols) && (
        <li>
          <span className="roll-breakdown-dot roll-breakdown-dot-added" />
          <span className="roll-breakdown-name">Added</span>
          <span className="roll-breakdown-symbols">
            {listFaceSymbols(fixedSymbols).map(({ symbol, count }) => (
              <span key={symbol} title={describeSymbolCount({ symbol, count })}>
                {Array.from({ length: count }, (_unused, copy) => (
                  <SymbolIcon key={copy} symbol={symbol} size={16} />
                ))}
              </span>
            ))}
          </span>
        </li>
      )}
    </ul>
  );
}
