/**
 * One roll in the roll log, drawn as a card.
 *
 * A large card (used for the latest roll) shows who rolled and when, the dice as
 * they landed, and the result in words below them. A small card (the older rolls) is the same
 * with smaller dice and smaller text. Tapping a card shows what
 * each die rolled. The arrow icon puts the same pool back in your tray, ready to roll (or change first).
 */
import { useState, type CSSProperties } from 'react';
import { countDiceByKind } from '../dice/countDice';
import { describeResult, listFaceSymbols, listResultTextParts } from '../dice/describeResult';
import type { PoolToLoad } from '../dice/readPoolToLoad';
import { hasFixedSymbols } from '../dice/fixedSymbols';
import { sortByDieKind } from '../dice/sortByDieKind';
import type { SharedRoll } from '../owlbear/rollMessage';
import { EyeClosedIcon, RerollIcon } from '../ui/icons';
import { RolledDie } from '../ui/RolledDie';
import { RollBreakdown } from '../ui/RollBreakdown';
import { SymbolIcon } from '../ui/SymbolIcon';
import { formatExactTime, formatTimeAgo } from './formatTimeAgo';
import './rollCard.css';

interface RollCardProps {
  roll: SharedRoll;
  /** The current time in milliseconds, so the card can say how long ago the roll was. */
  now: number;
  /** True for the big card at the bottom, false for the small ones above it. */
  isLarge: boolean;
  /**
   * Plays an entrance animation: "new" for a roll that just came in (slides up and glows),
   * "pushed" for the roll it pushed up into the list (slides up).
   */
  entrance?: 'new' | 'pushed';
  /** Called when the glow of a "new" card has finished. */
  onEntranceEnd?: () => void;
  /** Called with the roll's pool and added symbols when the reroll icon is pressed. */
  onLoadPool: (toLoad: PoolToLoad) => void;
}

export function RollCard({
  roll,
  now,
  isLarge,
  entrance,
  onEntranceEnd,
  onLoadPool,
}: RollCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const pool = countDiceByKind(roll.rolls);

  return (
    <article
      className={[
        'roll-card',
        isLarge && 'roll-card-large',
        entrance === 'new' && 'roll-card-entering',
        entrance === 'pushed' && 'roll-card-pushed',
        roll.isGameMasterOnly && 'roll-card-private',
      ]
        .filter(Boolean)
        .join(' ')}
      // The bar on the left of the card, and the glow of a new card, are in the roller's color.
      style={
        {
          borderLeftColor: roll.playerColor,
          '--roll-card-accent': roll.playerColor,
        } as CSSProperties
      }
      onAnimationEnd={(event) => {
        if (event.animationName === 'roll-card-glow') onEntranceEnd?.();
      }}
    >
      <button
        type="button"
        className="roll-card-toggle"
        onClick={() => setIsExpanded((wasExpanded) => !wasExpanded)}
        aria-expanded={isExpanded}
        aria-label={`${roll.playerName}${roll.isFromGameMaster ? ' (GM)' : ''}, ${formatTimeAgo(roll.rolledAt, now)}. ${roll.isGameMasterOnly ? 'Hidden roll, only you can see it. ' : ''}${describeResult(roll.summary)}`}
      >
        <span className="roll-card-header">
          <span className="roll-card-name">{roll.playerName}</span>
          {/* A GM's hidden roll only shows in that GM's log, so say that nobody else sees it. */}
          {roll.isGameMasterOnly ? (
            <span className="roll-card-tag roll-card-tag-private">
              <EyeClosedIcon />
              GM
            </span>
          ) : (
            roll.isFromGameMaster && <span className="roll-card-tag">GM</span>
          )}
          {/* The time sits at the right end, so it stays put whatever the name looks like. */}
          <span className="roll-card-time" title={formatExactTime(roll.rolledAt, now)}>
            {formatTimeAgo(roll.rolledAt, now)}
          </span>
        </span>

        {/* The dice that were rolled, as they landed: yellow, green, blue, red, purple, black. Small cards draw them without symbols. */}
        <span className="roll-card-dice" aria-hidden="true">
          {sortByDieKind(roll.rolls).map((dieRoll, dieNumber) => (
            <RolledDie
              key={dieNumber}
              roll={dieRoll}
              size={isLarge ? 40 : 20}
              showSymbols={isLarge}
            />
          ))}
          {/* Symbols the roller added by hand, after the dice: "+ ✓2 ▲1". */}
          {hasFixedSymbols(roll.fixedSymbols) && (
            <span className="roll-card-added" title="Symbols added by hand">
              +
              {listFaceSymbols(roll.fixedSymbols).map(({ symbol, count }) => (
                <span key={symbol} className="roll-card-added-symbol">
                  <SymbolIcon symbol={symbol} size={isLarge ? 18 : 14} />
                  {count}
                </span>
              ))}
            </span>
          )}
        </span>

        {/* The result in words. Only the successes or failures are colored, green or red. */}
        <span className="roll-card-outcome">
          {listResultTextParts(roll.summary).map(({ text, isOutcome }, partNumber) => (
            <span key={text}>
              {partNumber > 0 && ', '}
              <span
                className={
                  isOutcome
                    ? roll.summary.isSuccessful
                      ? 'roll-card-success'
                      : 'roll-card-failure'
                    : undefined
                }
              >
                {text}
              </span>
            </span>
          ))}
        </span>
      </button>

      <button
        type="button"
        className="roll-card-reroll"
        onClick={() => onLoadPool({ pool, fixedSymbols: roll.fixedSymbols })}
        aria-label="Load this pool in the dice tray"
        title="Load this pool in the dice tray"
      >
        <RerollIcon />
      </button>

      {isExpanded && (
        <RollBreakdown
          rolls={roll.rolls}
          fixedSymbols={roll.fixedSymbols}
          className="roll-card-breakdown"
        />
      )}
    </article>
  );
}
