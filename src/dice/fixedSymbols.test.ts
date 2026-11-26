/** Checks adding and removing fixed symbols. */
import { describe, expect, it } from 'vitest';
import {
  changeFixedSymbol,
  createNoFixedSymbols,
  hasFixedSymbols,
  MOST_FIXED_SYMBOLS,
} from './fixedSymbols';

describe('changeFixedSymbol', () => {
  it('adds and removes one kind of symbol', () => {
    const withTwo = changeFixedSymbol(
      changeFixedSymbol(createNoFixedSymbols(), 'advantage', 1),
      'advantage',
      1,
    );
    expect(withTwo.advantage).toBe(2);
    expect(changeFixedSymbol(withTwo, 'advantage', -1).advantage).toBe(1);
  });

  it('never goes below none or above the most allowed', () => {
    expect(changeFixedSymbol(createNoFixedSymbols(), 'threat', -1).threat).toBe(0);
    const full = { ...createNoFixedSymbols(), success: MOST_FIXED_SYMBOLS };
    expect(changeFixedSymbol(full, 'success', 1).success).toBe(MOST_FIXED_SYMBOLS);
  });

  it('leaves the other symbols alone', () => {
    const changed = changeFixedSymbol({ ...createNoFixedSymbols(), failure: 2 }, 'success', 1);
    expect(changed.failure).toBe(2);
  });
});

describe('hasFixedSymbols', () => {
  it('is false for none and true for any', () => {
    expect(hasFixedSymbols(createNoFixedSymbols())).toBe(false);
    expect(hasFixedSymbols({ ...createNoFixedSymbols(), despair: 1 })).toBe(true);
  });
});
