/** Checks counting the dice of a roll back into a pool. */
import { describe, expect, it } from 'vitest';
import { countDiceByKind } from './countDice';
import { DIE_FACES } from './dieFaces';
import type { DieKind, SingleDieRoll } from './dieTypes';

/** A roll of the first face of the given die kind. */
function rollOf(dieKind: DieKind): SingleDieRoll {
  const face = DIE_FACES[dieKind][0];
  if (!face) throw new Error(`The ${dieKind} die has no faces`);
  return { dieKind, faceIndex: 0, face };
}

describe('countDiceByKind', () => {
  it('counts each kind of die', () => {
    const pool = countDiceByKind([rollOf('ability'), rollOf('ability'), rollOf('boost')]);
    expect(pool.ability).toBe(2);
    expect(pool.boost).toBe(1);
    expect(pool.difficulty).toBe(0);
  });

  it('gives an empty pool for no rolls', () => {
    expect(Object.values(countDiceByKind([])).every((count) => count === 0)).toBe(true);
  });
});
