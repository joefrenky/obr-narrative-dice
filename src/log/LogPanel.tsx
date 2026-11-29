/**
 * The roll log as it is drawn: the older rolls as small cards in a list that scrolls, the
 * latest roll as a large card under them, and a row of buttons at the bottom.
 *
 * When the log is closed only the buttons are left, and a badge on the round button counts
 * the rolls made since you closed it. Nothing is drawn when there are no rolls.
 *
 * While the log is open, a new roll slides up into place and glows briefly, and the roll it
 * pushes up into the list slides up with it. Rolls that come in while the log is closed, and
 * the rolls already there when the page loads, appear without animation.
 *
 * This only draws. LogApp decides what is in it and what the buttons do.
 */
import { useEffect, useRef, useState } from 'react';
import type { PoolToLoad } from '../dice/readPoolToLoad';
import type { SharedRoll } from '../owlbear/rollMessage';
import { ChevronIcon, SolidCloseIcon } from '../ui/icons';
import { RollCard } from './RollCard';
import './logPanel.css';

interface LogPanelProps {
  /** The log, newest first. */
  rolls: readonly SharedRoll[];
  /** The current time in milliseconds. */
  now: number;
  isOpen: boolean;
  /**
   * The tallest the log may be, in pixels. When the cards need more room (a card is expanded),
   * the list of older rolls gets shorter and scrolls, so the log never grows past its corner.
   */
  maxHeight?: number;
  /** How many rolls came in since the log was closed. Only shown while it is closed. */
  unseenCount: number;
  /** True when the person may empty the log (only a GM may). */
  canClear: boolean;
  onToggleOpen: () => void;
  onClear: () => void;
  onLoadPool: (toLoad: PoolToLoad) => void;
}

export function LogPanel({
  rolls,
  now,
  isOpen,
  maxHeight,
  unseenCount,
  canClear,
  onToggleOpen,
  onClear,
  onLoadPool,
}: LogPanelProps) {
  const [latestRoll, ...olderRolls] = rolls;
  const latestRollId = latestRoll?.rollId;

  // Which cards should play their entrance. This is worked out while drawing (not in an effect)
  // by noticing that the latest roll is not the one we saw last time.
  const [seenLatestRollId, setSeenLatestRollId] = useState(latestRollId);
  const [entrance, setEntrance] = useState<{ newRollId: string; pushedRollId?: string } | null>(
    null,
  );
  if (latestRollId !== seenLatestRollId) {
    setSeenLatestRollId(latestRollId);
    setEntrance(
      isOpen && latestRollId !== undefined
        ? { newRollId: latestRollId, pushedRollId: seenLatestRollId }
        : null,
    );
  }
  const olderRollsList = useRef<HTMLDivElement>(null);

  // The list starts at its bottom, next to the latest roll, and stays there as rolls come in.
  useEffect(() => {
    const list = olderRollsList.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [olderRolls.length, isOpen]);

  if (!latestRoll) return null;

  return (
    <div className="log-panel" style={{ maxHeight }}>
      {isOpen && (
        <>
          {olderRolls.length > 0 && (
            // The newest of the older rolls is at the bottom, next to the latest roll.
            <div className="log-older-rolls" ref={olderRollsList}>
              {[...olderRolls].reverse().map((roll) => (
                <RollCard
                  key={roll.rollId}
                  roll={roll}
                  now={now}
                  isLarge={false}
                  entrance={roll.rollId === entrance?.pushedRollId ? 'pushed' : undefined}
                  onLoadPool={onLoadPool}
                />
              ))}
            </div>
          )}
          <RollCard
            roll={latestRoll}
            now={now}
            isLarge
            entrance={latestRollId === entrance?.newRollId ? 'new' : undefined}
            onEntranceEnd={() => setEntrance(null)}
            onLoadPool={onLoadPool}
          />
        </>
      )}

      <div className="log-buttons">
        <button
          type="button"
          className="log-toggle-button"
          onClick={onToggleOpen}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close the roll log' : 'Open the roll log'}
          title={isOpen ? 'Close the roll log' : 'Open the roll log'}
        >
          <ChevronIcon direction={isOpen ? 'down' : 'up'} />
          {!isOpen && unseenCount > 0 && (
            <span className="log-unseen-badge" aria-label={`${unseenCount} new rolls`}>
              {unseenCount}
            </span>
          )}
        </button>

        {canClear && (
          <button type="button" className="log-clear-button" onClick={onClear}>
            <span className="log-clear-label">Clear all</span>
            <SolidCloseIcon />
          </button>
        )}
      </div>
    </div>
  );
}
