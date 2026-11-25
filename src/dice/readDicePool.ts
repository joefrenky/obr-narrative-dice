/** Checks a pool that came from somewhere else (another page), so only a real pool gets rolled. */
import { createEmptyPool, DIE_KINDS_IN_ORDER } from './dieFaces';
import type { DicePool } from './dieTypes';

/** No pool is bigger than this, the same limit a roll message has. */
const MOST_DICE_IN_A_POOL = 60;

/**
 * Turns the value into a pool, or returns null when it is not one: it must have a whole
 * number of zero or more for every kind of die, and no more than the limit altogether.
 * Kinds of dice we do not know are ignored.
 */
export function readDicePool(received: unknown): DicePool | null {
  if (typeof received !== 'object' || received === null || Array.isArray(received)) return null;
  const receivedCounts = received as Record<string, unknown>;

  const pool = createEmptyPool();
  let totalDice = 0;
  for (const dieKind of DIE_KINDS_IN_ORDER) {
    const count = receivedCounts[dieKind];
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 0) return null;
    pool[dieKind] = count;
    totalDice += count;
  }
  return totalDice > 0 && totalDice <= MOST_DICE_IN_A_POOL ? pool : null;
}
