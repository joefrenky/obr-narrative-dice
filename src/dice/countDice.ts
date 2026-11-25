/** Counts the dice in a roll by kind, which gives back the pool the roll was made from. */
import { createEmptyPool } from './dieFaces';
import type { DicePool, SingleDieRoll } from './dieTypes';

export function countDiceByKind(rolls: readonly SingleDieRoll[]): DicePool {
  const pool = createEmptyPool();
  for (const roll of rolls) pool[roll.dieKind] += 1;
  return pool;
}
