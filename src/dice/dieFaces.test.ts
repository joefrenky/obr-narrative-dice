/**
 * Checks that every die has the right number of faces and the right symbols
 * in total. If someone edits dieFaces.ts by mistake, these tests will notice.
 */
import { describe, expect, it } from 'vitest';
import { DIE_FACES } from './dieFaces';
import type { DieFace, DieKind } from './dieTypes';

/** Adds up one kind of symbol across all the faces of a die. */
function totalSymbolsOnDie(dieKind: DieKind, symbol: keyof DieFace): number {
  return DIE_FACES[dieKind].reduce((runningTotal, face) => runningTotal + face[symbol], 0);
}

describe('number of faces on each die', () => {
  it.each([
    ['boost', 6],
    ['setback', 6],
    ['ability', 8],
    ['difficulty', 8],
    ['proficiency', 12],
    ['challenge', 12],
  ] as const)('%s die has %i faces', (dieKind, expectedFaceCount) => {
    expect(DIE_FACES[dieKind]).toHaveLength(expectedFaceCount);
  });
});

describe('symbols on each die, added up across all faces', () => {
  it('boost die: 2 successes and 4 advantages', () => {
    expect(totalSymbolsOnDie('boost', 'success')).toBe(2);
    expect(totalSymbolsOnDie('boost', 'advantage')).toBe(4);
  });

  it('setback die: 2 failures and 2 threats', () => {
    expect(totalSymbolsOnDie('setback', 'failure')).toBe(2);
    expect(totalSymbolsOnDie('setback', 'threat')).toBe(2);
  });

  it('ability die: 5 successes and 5 advantages', () => {
    expect(totalSymbolsOnDie('ability', 'success')).toBe(5);
    expect(totalSymbolsOnDie('ability', 'advantage')).toBe(5);
  });

  it('difficulty die: 4 failures and 6 threats', () => {
    expect(totalSymbolsOnDie('difficulty', 'failure')).toBe(4);
    expect(totalSymbolsOnDie('difficulty', 'threat')).toBe(6);
  });

  it('proficiency die: 9 successes, 8 advantages and 1 triumph', () => {
    expect(totalSymbolsOnDie('proficiency', 'success')).toBe(9);
    expect(totalSymbolsOnDie('proficiency', 'advantage')).toBe(8);
    expect(totalSymbolsOnDie('proficiency', 'triumph')).toBe(1);
  });

  it('challenge die: 8 failures, 8 threats and 1 despair', () => {
    expect(totalSymbolsOnDie('challenge', 'failure')).toBe(8);
    expect(totalSymbolsOnDie('challenge', 'threat')).toBe(8);
    expect(totalSymbolsOnDie('challenge', 'despair')).toBe(1);
  });

  it('positive dice never show failures, threats or despair', () => {
    for (const dieKind of ['boost', 'ability', 'proficiency'] as const) {
      expect(totalSymbolsOnDie(dieKind, 'failure')).toBe(0);
      expect(totalSymbolsOnDie(dieKind, 'threat')).toBe(0);
      expect(totalSymbolsOnDie(dieKind, 'despair')).toBe(0);
    }
  });

  it('negative dice never show successes, advantages or triumph', () => {
    for (const dieKind of ['setback', 'difficulty', 'challenge'] as const) {
      expect(totalSymbolsOnDie(dieKind, 'success')).toBe(0);
      expect(totalSymbolsOnDie(dieKind, 'advantage')).toBe(0);
      expect(totalSymbolsOnDie(dieKind, 'triumph')).toBe(0);
    }
  });
});
