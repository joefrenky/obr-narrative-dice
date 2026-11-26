/**
 * Checks what the reroll button on a log card hands over: a pool of dice and the symbols that
 * were added by hand to that roll. It comes from another page, so nothing in it is trusted.
 */
import type { DicePool, DieFace } from './dieTypes';
import { readFixedSymbols } from './fixedSymbols';
import { readDicePool } from './readDicePool';

/** A roll to put back in the tray, ready to be changed and thrown. */
export interface PoolToLoad {
  pool: DicePool;
  fixedSymbols: DieFace;
}

/** Turns the value into something to load, or returns null when it is not valid. */
export function readPoolToLoad(received: unknown): PoolToLoad | null {
  if (typeof received !== 'object' || received === null || Array.isArray(received)) return null;
  const { pool, fixedSymbols } = received as Record<string, unknown>;

  const readPool = readDicePool(pool);
  const readSymbols = readFixedSymbols(fixedSymbols);
  return readPool && readSymbols ? { pool: readPool, fixedSymbols: readSymbols } : null;
}
