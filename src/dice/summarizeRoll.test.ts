/**
 * Checks the cancelling rules by building small rolls by hand and
 * summarizing them. No randomness is involved here.
 */
import { describe, expect, it } from 'vitest';
import { createNoFixedSymbols } from './fixedSymbols';
import { summarizeRoll } from './summarizeRoll';
import type { DieFace, SingleDieRoll } from './dieTypes';

/** Builds a fake die result showing just the symbols you give it. */
function fakeRoll(symbols: Partial<DieFace>): SingleDieRoll {
  return {
    dieKind: 'ability',
    faceIndex: 0,
    face: {
      success: 0,
      failure: 0,
      advantage: 0,
      threat: 0,
      triumph: 0,
      despair: 0,
      lightSide: 0,
      darkSide: 0,
      ...symbols,
    },
  };
}

describe('summarizeRoll', () => {
  it('an empty roll is a failure with nothing left over', () => {
    expect(summarizeRoll([])).toEqual({
      netSuccessCount: 0,
      netAdvantageCount: 0,
      triumphCount: 0,
      despairCount: 0,
      lightSideCount: 0,
      darkSideCount: 0,
      hasOutcome: true,
      isSuccessful: false,
    });
  });

  it('failures cancel successes', () => {
    const summary = summarizeRoll([fakeRoll({ success: 3 }), fakeRoll({ failure: 1 })]);
    expect(summary.netSuccessCount).toBe(2);
    expect(summary.isSuccessful).toBe(true);
  });

  it('threats cancel advantages', () => {
    const summary = summarizeRoll([fakeRoll({ advantage: 2 }), fakeRoll({ threat: 1 })]);
    expect(summary.netAdvantageCount).toBe(1);
  });

  it('more failures than successes leaves a negative net, and the roll fails', () => {
    const summary = summarizeRoll([fakeRoll({ success: 1 }), fakeRoll({ failure: 3 })]);
    expect(summary.netSuccessCount).toBe(-2);
    expect(summary.isSuccessful).toBe(false);
  });

  it('more threats than advantages leaves a negative net advantage', () => {
    const summary = summarizeRoll([fakeRoll({ advantage: 1 }), fakeRoll({ threat: 3 })]);
    expect(summary.netAdvantageCount).toBe(-2);
  });

  it('a tie in successes and failures counts as a failure', () => {
    const summary = summarizeRoll([fakeRoll({ success: 2 }), fakeRoll({ failure: 2 })]);
    expect(summary.netSuccessCount).toBe(0);
    expect(summary.isSuccessful).toBe(false);
  });

  it('a triumph counts as a success', () => {
    const summary = summarizeRoll([fakeRoll({ triumph: 1 })]);
    expect(summary.netSuccessCount).toBe(1);
    expect(summary.triumphCount).toBe(1);
    expect(summary.isSuccessful).toBe(true);
  });

  it('a despair counts as a failure', () => {
    const summary = summarizeRoll([fakeRoll({ success: 1 }), fakeRoll({ despair: 1 })]);
    expect(summary.netSuccessCount).toBe(0);
    expect(summary.despairCount).toBe(1);
    expect(summary.isSuccessful).toBe(false);
  });

  it('a triumph and a despair do not cancel each other as symbols', () => {
    const summary = summarizeRoll([fakeRoll({ triumph: 1 }), fakeRoll({ despair: 1 })]);
    expect(summary.triumphCount).toBe(1);
    expect(summary.despairCount).toBe(1);
    // As a success and a failure they do cancel in the net count.
    expect(summary.netSuccessCount).toBe(0);
  });

  it('adds up several dice with mixed symbols', () => {
    const summary = summarizeRoll([
      fakeRoll({ success: 1, advantage: 1 }),
      fakeRoll({ success: 2 }),
      fakeRoll({ failure: 1, threat: 1 }),
      fakeRoll({ threat: 2 }),
    ]);
    expect(summary.netSuccessCount).toBe(2);
    expect(summary.netAdvantageCount).toBe(-2);
  });

  it('counts fixed symbols like symbols on the dice', () => {
    const fixedSymbols = { ...createNoFixedSymbols(), success: 2, advantage: 1, triumph: 1 };
    const summary = summarizeRoll([fakeRoll({ failure: 1, threat: 3 })], fixedSymbols);
    // 2 successes and a triumph (also a success) against 1 failure.
    expect(summary.netSuccessCount).toBe(2);
    expect(summary.netAdvantageCount).toBe(-2);
    expect(summary.triumphCount).toBe(1);
  });

  describe('light and dark dice', () => {
    function forceRoll(symbols: Partial<DieFace>): SingleDieRoll {
      return { ...fakeRoll(symbols), dieKind: 'force' };
    }

    it('counts light and dark pips without cancelling them', () => {
      const summary = summarizeRoll([forceRoll({ lightSide: 2 }), forceRoll({ darkSide: 1 })]);
      expect(summary.lightSideCount).toBe(2);
      expect(summary.darkSideCount).toBe(1);
    });

    it('does not change success when mixed with narrative dice', () => {
      const summary = summarizeRoll([fakeRoll({ success: 1 }), forceRoll({ darkSide: 2 })]);
      expect(summary.netSuccessCount).toBe(1);
      expect(summary.isSuccessful).toBe(true);
      expect(summary.hasOutcome).toBe(true);
    });

    it('has no outcome when only light and dark dice are rolled', () => {
      expect(summarizeRoll([forceRoll({ lightSide: 1 })]).hasOutcome).toBe(false);
    });

    it('has an outcome again when symbols are added by hand', () => {
      const fixedSymbols = { ...createNoFixedSymbols(), success: 1 };
      expect(summarizeRoll([forceRoll({ lightSide: 1 })], fixedSymbols).hasOutcome).toBe(true);
    });
  });
});
