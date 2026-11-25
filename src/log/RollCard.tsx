/**
 * One roll in the roll log, drawn as a card.
 *
 * A large card (used for the latest roll) shows who rolled and when, the verdict and the
 * symbols left after cancelling, and the pool as small colored dice. A small card (the
 * older rolls) fits the verdict and symbols on one line. Tapping a card shows what each die
 * rolled. The arrow icon puts the same pool back in your tray and rolls it again.
 */
import { useState } from 'react';
import { countDiceByKind } from '../dice/countDice';
import { describeResult, describeSymbolCount, listResultSymbols } from '../dice/describeResult';
import { DIE_KINDS_IN_ORDER } from '../dice/dieFaces';
import type { DicePool } from '../dice/dieTypes';
import { DIE_APPEARANCE } from '../dice3d/dieAppearance';
import type { SharedRoll } from '../owlbear/rollMessage';
import { RerollIcon } from '../ui/icons';
import { RollBreakdown } from '../ui/RollBreakdown';
import { SymbolIcon } from '../ui/SymbolIcon';
import { formatTimeAgo } from './formatTimeAgo';
import './rollCard.css';

interface RollCardProps {
  roll: SharedRoll;
  /** The current time in milliseconds, so the card can say how long ago the roll was. */
  now: number;
  /** True for the big card at the bottom, false for the small ones above it. */
  isLarge: boolean;
  /** Called with the roll's pool when the roll-again icon is pressed. */
  onRollAgain: (pool: DicePool) => void;
}

export function RollCard({ roll, now, isLarge, onRollAgain }: RollCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const pool = countDiceByKind(roll.rolls);
  const verdict = roll.summary.isSuccessful ? 'Success' : 'Failure';
  const symbolsLeft = listResultSymbols(roll.summary);

  return (
    <article
      className={isLarge ? 'roll-card roll-card-large' : 'roll-card'}
      // The bar on the left of the card is in the roller's Owlbear color.
      style={{ borderLeftColor: roll.playerColor }}
    >
      <button
        type="button"
        className="roll-card-toggle"
        onClick={() => setIsExpanded((wasExpanded) => !wasExpanded)}
        aria-expanded={isExpanded}
        aria-label={`${roll.playerName}, ${formatTimeAgo(roll.rolledAt, now)}. ${describeResult(roll.summary)}`}
      >
        <span className="roll-card-header">
          {roll.playerName} · {formatTimeAgo(roll.rolledAt, now)}
        </span>

        <span className="roll-card-result">
          <span
            className={
              roll.summary.isSuccessful
                ? 'roll-card-verdict roll-card-success'
                : 'roll-card-verdict roll-card-failure'
            }
          >
            {verdict}
          </span>
          <span className="roll-card-symbols">
            {symbolsLeft.map(({ symbol, count }) => (
              <span
                key={symbol}
                className="roll-card-symbol"
                title={describeSymbolCount({ symbol, count })}
              >
                <SymbolIcon symbol={symbol} size={isLarge ? 20 : 16} />
                {count}
              </span>
            ))}
          </span>
        </span>

        {isLarge && (
          <span className="roll-card-pool" aria-hidden="true">
            {DIE_KINDS_IN_ORDER.filter((dieKind) => pool[dieKind] > 0).map((dieKind) => (
              <span
                key={dieKind}
                className="roll-card-die"
                title={DIE_APPEARANCE[dieKind].label}
                style={{
                  background: DIE_APPEARANCE[dieKind].bodyColor,
                  color: DIE_APPEARANCE[dieKind].symbolColor,
                }}
              >
                {pool[dieKind]}
              </span>
            ))}
          </span>
        )}
      </button>

      <button
        type="button"
        className="roll-card-reroll"
        onClick={() => onRollAgain(pool)}
        aria-label="Roll this pool again"
        title="Roll this pool again"
      >
        <RerollIcon />
      </button>

      {isExpanded && <RollBreakdown rolls={roll.rolls} className="roll-card-breakdown" />}
    </article>
  );
}
