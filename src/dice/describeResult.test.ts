/**
 * Checks the helpers that describe a roll: what is left after cancelling, and what each die showed.
 */
import { describe, expect, it } from 'vitest';
import {
  classifyDieFace,
  describeResult,
  describeSymbolCount,
  listResultTextParts,
  listFaceSymbols,
  listResultSymbols,
} from './describeResult';
import type { DieFace, RollSummary } from './dieTypes';

const BLANK_FACE: DieFace = {
  success: 0,
  failure: 0,
  advantage: 0,
  threat: 0,
  triumph: 0,
  despair: 0,
  lightSide: 0,
  darkSide: 0,
};

function makeSummary(changes: Partial<RollSummary>): RollSummary {
  return {
    netSuccessCount: 0,
    netAdvantageCount: 0,
    triumphCount: 0,
    despairCount: 0,
    lightSideCount: 0,
    darkSideCount: 0,
    hasOutcome: true,
    isSuccessful: false,
    ...changes,
  };
}

describe('listResultSymbols', () => {
  it('lists nothing when everything cancelled out', () => {
    expect(listResultSymbols(makeSummary({}))).toEqual([]);
  });

  it('turns negative nets into failures and threats', () => {
    const symbols = listResultSymbols(makeSummary({ netSuccessCount: -2, netAdvantageCount: -1 }));
    expect(symbols).toEqual([
      { symbol: 'failure', count: 2 },
      { symbol: 'threat', count: 1 },
    ]);
  });

  it('lists successes, advantages, triumphs and despairs in that order', () => {
    const symbols = listResultSymbols(
      makeSummary({ netSuccessCount: 3, netAdvantageCount: 1, triumphCount: 1, despairCount: 2 }),
    );
    expect(symbols.map((symbolCount) => symbolCount.symbol)).toEqual([
      'success',
      'advantage',
      'triumph',
      'despair',
    ]);
  });
});

describe('listFaceSymbols', () => {
  it('lists the symbols on a face and skips the ones it does not have', () => {
    const face = { ...BLANK_FACE, success: 1, advantage: 2 };
    expect(listFaceSymbols(face)).toEqual([
      { symbol: 'success', count: 1 },
      { symbol: 'advantage', count: 2 },
    ]);
  });

  it('gives an empty list for a blank face', () => {
    expect(listFaceSymbols(BLANK_FACE)).toEqual([]);
  });
});

describe('classifyDieFace', () => {
  it('marks blank faces', () => {
    expect(classifyDieFace(BLANK_FACE)).toBe('blank');
  });

  it('marks triumph and despair faces', () => {
    expect(classifyDieFace({ ...BLANK_FACE, triumph: 1 })).toBe('triumph');
    expect(classifyDieFace({ ...BLANK_FACE, despair: 1 })).toBe('despair');
  });

  it('leaves ordinary faces alone', () => {
    expect(classifyDieFace({ ...BLANK_FACE, success: 1 })).toBeNull();
    expect(classifyDieFace({ ...BLANK_FACE, threat: 2 })).toBeNull();
  });
});

describe('describeSymbolCount', () => {
  it('uses the singular for one and the plural otherwise', () => {
    expect(describeSymbolCount({ symbol: 'success', count: 1 })).toBe('1 success');
    expect(describeSymbolCount({ symbol: 'success', count: 2 })).toBe('2 successes');
  });
});

describe('describeResult', () => {
  it('says success or failure with the symbols left', () => {
    const summary = makeSummary({ netSuccessCount: -2, netAdvantageCount: 1, isSuccessful: false });
    expect(describeResult(summary)).toBe('Failure. 2 net failures, 1 net advantage.');
  });

  it('does not call triumphs and despairs "net"', () => {
    const summary = makeSummary({ netSuccessCount: 1, triumphCount: 1, isSuccessful: true });
    expect(describeResult(summary)).toBe('Success. 1 net success, 1 triumph.');
  });

  it('says so when everything cancelled out', () => {
    expect(describeResult(makeSummary({}))).toBe('Failure. Everything cancelled out.');
  });
});

describe('listResultTextParts', () => {
  it('lists what is left with capital letters, the failures first', () => {
    const summary = makeSummary({ netSuccessCount: -1, netAdvantageCount: 3 });
    expect(listResultTextParts(summary)).toEqual([
      { text: '1 Failure', isOutcome: true },
      { text: '3 Advantages', isOutcome: false },
    ]);
  });

  it('still counts the successes when they cancelled out', () => {
    const summary = makeSummary({ netAdvantageCount: -2 });
    expect(listResultTextParts(summary)).toEqual([
      { text: '0 Successes', isOutcome: true },
      { text: '2 Threats', isOutcome: false },
    ]);
  });
});

describe('light and dark pips', () => {
  it('lists them after the other symbols, as counts', () => {
    const symbols = listResultSymbols(
      makeSummary({ netSuccessCount: 1, lightSideCount: 2, darkSideCount: 3 }),
    );
    expect(symbols).toEqual([
      { symbol: 'success', count: 1 },
      { symbol: 'lightSide', count: 2 },
      { symbol: 'darkSide', count: 3 },
    ]);
  });

  it('describes a roll of only light and dark dice without success or failure', () => {
    const summary = makeSummary({ hasOutcome: false, lightSideCount: 1, darkSideCount: 2 });
    expect(describeResult(summary)).toBe('1 light, 2 dark.');
    expect(listResultTextParts(summary).some((part) => part.isOutcome)).toBe(false);
  });

  it('keeps the outcome headline when narrative dice are in the roll', () => {
    const summary = makeSummary({ isSuccessful: true, netSuccessCount: 1, darkSideCount: 1 });
    expect(describeResult(summary)).toBe('Success. 1 net success, 1 dark.');
  });
});
