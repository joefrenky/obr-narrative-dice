/** Checks that only a real pool with real added symbols is accepted from another page. */
import { describe, expect, it } from 'vitest';
import { createEmptyPool } from './dieFaces';
import { createNoFixedSymbols } from './fixedSymbols';
import { readPoolToLoad } from './readPoolToLoad';

const POOL = { ...createEmptyPool(), ability: 2 };

describe('readPoolToLoad', () => {
  it('accepts a pool with added symbols', () => {
    const fixedSymbols = { ...createNoFixedSymbols(), advantage: 1 };
    expect(readPoolToLoad({ pool: POOL, fixedSymbols })).toEqual({ pool: POOL, fixedSymbols });
  });

  it('counts missing added symbols as none', () => {
    expect(readPoolToLoad({ pool: POOL })).toEqual({
      pool: POOL,
      fixedSymbols: createNoFixedSymbols(),
    });
  });

  it('rejects a bad pool or bad added symbols', () => {
    expect(readPoolToLoad(null)).toBeNull();
    expect(readPoolToLoad(POOL)).toBeNull();
    expect(readPoolToLoad({ pool: POOL, fixedSymbols: { success: 99 } })).toBeNull();
  });
});
