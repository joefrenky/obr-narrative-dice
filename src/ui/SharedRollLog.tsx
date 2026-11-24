/**
 * The shared roll log: who rolled what, newest first. Everyone in the room
 * sees the same list (hidden rolls are never sent, so they are not in it).
 *
 * Not shown on the page yet: where the log goes is still to be decided.
 */
import { describePool } from '../dice/formatPool';
import { createEmptyPool } from '../dice/dieFaces';
import type { SharedRoll } from '../owlbear/rollMessage';

/** Counts the dice in a roll by kind, so the log can say what the pool was. */
function countDice(roll: SharedRoll) {
  const pool = createEmptyPool();
  for (const dieRoll of roll.rolls) pool[dieRoll.dieKind] += 1;
  return pool;
}

/** A short outcome such as "Success ✓2 ▲1", using the same symbols as the result display. */
function describeOutcome(roll: SharedRoll): string {
  const { summary } = roll;
  const parts = [summary.isSuccessful ? 'Success' : 'Failure'];
  if (summary.netSuccessCount > 0) parts.push(`✓${summary.netSuccessCount}`);
  if (summary.netSuccessCount < 0) parts.push(`✕${-summary.netSuccessCount}`);
  if (summary.netAdvantageCount > 0) parts.push(`▲${summary.netAdvantageCount}`);
  if (summary.netAdvantageCount < 0) parts.push(`△${-summary.netAdvantageCount}`);
  if (summary.triumphCount > 0) parts.push(`★${summary.triumphCount}`);
  if (summary.despairCount > 0) parts.push(`☆${summary.despairCount}`);
  return parts.join(' ');
}

export function SharedRollLog({ log }: { log: SharedRoll[] }) {
  if (log.length === 0) return null;

  return (
    <section className="roll-log" aria-label="Roll log">
      <h2>Roll log</h2>
      <ul>
        {log.map((roll) => (
          <li key={roll.rollId}>
            <span className="roll-log-player" style={{ color: roll.playerColor }}>
              {roll.playerName}
            </span>
            <span className="roll-log-outcome">{describeOutcome(roll)}</span>
            <span className="roll-log-pool">{describePool(countDice(roll))}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
