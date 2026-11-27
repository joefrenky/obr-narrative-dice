/** Checks that only a real pool is accepted from another page. */
import { describe, expect, it } from 'vitest';
import { createEmptyPool } from './dieFaces';
import { readDicePool } from './readDicePool';

describe('readDicePool', () => {
  it('accepts a real pool', () => {
    const pool = { ...createEmptyPool(), ability: 2, difficulty: 1 };
    expect(readDicePool(pool)).toEqual(pool);
  });

  it('ignores kinds of dice it does not know', () => {
    const pool = { ...createEmptyPool(), boost: 1, mystery: 3 };
    expect(readDicePool(pool)).toEqual({ ...createEmptyPool(), boost: 1 });
  });

  it('rejects things that are not pools', () => {
    expect(readDicePool(null)).toBeNull();
    expect(readDicePool('ability')).toBeNull();
    expect(readDicePool([1, 2])).toBeNull();
  });

  it('rejects counts that are missing, negative or not whole numbers', () => {
    const missingAbility: Record<string, number> = { ...createEmptyPool(), boost: 1 };
    delete missingAbility.ability;
    expect(readDicePool(missingAbility)).toBeNull();
    expect(readDicePool({ ...createEmptyPool(), boost: -1 })).toBeNull();
    expect(readDicePool({ ...createEmptyPool(), boost: 1.5 })).toBeNull();
  });

  it('rejects an empty pool and a pool that is too big', () => {
    expect(readDicePool(createEmptyPool())).toBeNull();
    expect(readDicePool({ ...createEmptyPool(), ability: 61 })).toBeNull();
  });
});
