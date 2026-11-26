/**
 * The result of a roll, shown at the top of the tray once every die has settled.
 *
 *   [roll again]      Success      [close]
 *              ✓ 2   ▲ 1   ★ 1
 *
 * The headline says success or failure, and the row under it shows the symbols that are
 * left after cancelling, drawn like the symbols on the dice. Tapping the headline opens a
 * breakdown of what each die showed. Everything except the three buttons and the headline
 * lets presses through to the tray underneath.
 */
import { useState } from 'react';
import { describeResult, describeSymbolCount, listResultSymbols } from '../dice/describeResult';
import type { DieFace, RollSummary, SingleDieRoll } from '../dice/dieTypes';
import { CloseIcon, EyeClosedIcon, RerollIcon } from './icons';
import { RollBreakdown } from './RollBreakdown';
import { SymbolIcon } from './SymbolIcon';

interface ResultDisplayProps {
  summary: RollSummary;
  /** What each die showed, in the order the dice were thrown. */
  rolls: readonly SingleDieRoll[];
  /** Symbols that were added by hand to this roll. */
  fixedSymbols: DieFace;
  /** True when this roll is hidden from the other players. */
  isHidden: boolean;
  onRollAgain: () => void;
  /** Takes the result away and clears the tray back to its empty state. */
  onClose: () => void;
}

export function ResultDisplay({
  summary,
  rolls,
  fixedSymbols,
  isHidden,
  onRollAgain,
  onClose,
}: ResultDisplayProps) {
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);
  const symbolsLeft = listResultSymbols(summary);

  return (
    <div className="result-display">
      <div className="result-top-row">
        <button
          type="button"
          className="result-icon-button"
          onClick={onRollAgain}
          aria-label="Roll again"
          title="Roll again"
        >
          <RerollIcon />
        </button>

        <button
          type="button"
          className={
            summary.isSuccessful
              ? 'result-headline result-success'
              : 'result-headline result-failure'
          }
          onClick={() => setIsBreakdownOpen((wasOpen) => !wasOpen)}
          aria-expanded={isBreakdownOpen}
          title="Show what each die rolled"
        >
          {summary.isSuccessful ? 'Success' : 'Failure'}
          {isHidden && (
            <span className="result-hidden-icon" title="Only you can see this roll">
              <EyeClosedIcon />
            </span>
          )}
        </button>

        <button
          type="button"
          className="result-icon-button"
          onClick={onClose}
          aria-label="Close result"
          title="Close"
        >
          <CloseIcon />
        </button>
      </div>

      {/* Read out by screen readers whenever a new result appears. */}
      <div className="result-symbols" role="status" aria-label={describeResult(summary)}>
        {symbolsLeft.map(({ symbol, count }) => (
          <span
            key={symbol}
            className="result-symbol"
            title={describeSymbolCount({ symbol, count })}
          >
            <SymbolIcon symbol={symbol} size={24} />
            <span className="result-symbol-count">{count}</span>
          </span>
        ))}
        {symbolsLeft.length === 0 && (
          <span className="result-nothing">Everything cancelled out</span>
        )}
      </div>

      {isBreakdownOpen && (
        <RollBreakdown rolls={rolls} fixedSymbols={fixedSymbols} className="result-breakdown" />
      )}
    </div>
  );
}
