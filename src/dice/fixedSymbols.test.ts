/** Checks adding and removing fixed symbols. */
import { describe, expect, it } from 'vitest';
import {
  changeFixedSymbol,
  createNoFixedSymbols,
  hasFixedSymbols,
  MOST_FIXED_SYMBOLS,
  readFixedSymbols,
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

  it('counts light and dark pips', () => {
    expect(hasFixedSymbols({ ...createNoFixedSymbols(), lightSide: 1 })).toBe(true);
    expect(hasFixedSymbols({ ...createNoFixedSymbols(), darkSide: 2 })).toBe(true);
  });
});

describe('readFixedSymbols with light and dark pips', () => {
  it('reads pips that were added by hand', () => {
    const sent = { ...createNoFixedSymbols(), lightSide: 2, darkSide: 1 };
    expect(readFixedSymbols(JSON.parse(JSON.stringify(sent)))).toEqual(sent);
  });

  it('reads symbols sent before light and dark existed, which have six kinds', () => {
    const sentBefore = { success: 1, failure: 0, advantage: 2, threat: 0, triumph: 0, despair: 0 };
    expect(readFixedSymbols(sentBefore)).toEqual({
      ...createNoFixedSymbols(),
      success: 1,
      advantage: 2,
    });
  });

  it('rejects pip counts that are negative, too big or not whole numbers', () => {
    for (const badCount of [-1, MOST_FIXED_SYMBOLS + 1, 1.5, '2']) {
      expect(readFixedSymbols({ ...createNoFixedSymbols(), lightSide: badCount })).toBeNull();
    }
  });
});
