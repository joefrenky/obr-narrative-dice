/** Checks sorting the dice of a roll into the order they are shown in. */
import { describe, expect, it } from 'vitest';
import { DIE_FACES } from './dieFaces';
import type { DieKind, SingleDieRoll } from './dieTypes';
import { sortByDieKind } from './sortByDieKind';

/** A roll of the given die kind and face number. */
function rollOf(dieKind: DieKind, faceIndex = 0): SingleDieRoll {
  const face = DIE_FACES[dieKind][faceIndex];
  if (!face) throw new Error(`The ${dieKind} die has no face ${faceIndex}`);
  return { dieKind, faceIndex, face };
}

describe('sortByDieKind', () => {
  it('puts yellow, green, blue, red, purple and black in that order', () => {
    const sorted = sortByDieKind([
      rollOf('setback'),
      rollOf('difficulty'),
      rollOf('challenge'),
      rollOf('boost'),
      rollOf('ability'),
      rollOf('proficiency'),
    ]);
    expect(sorted.map((roll) => roll.dieKind)).toEqual([
      'proficiency',
      'ability',
      'boost',
      'challenge',
      'difficulty',
      'setback',
    ]);
  });

  it('keeps dice of the same kind in the order they were thrown', () => {
    const sorted = sortByDieKind([rollOf('ability', 2), rollOf('boost'), rollOf('ability', 1)]);
    expect(sorted.map((roll) => roll.faceIndex)).toEqual([2, 1, 0]);
  });

  it('leaves the original list alone', () => {
    const original = [rollOf('setback'), rollOf('boost')];
    sortByDieKind(original);
    expect(original.map((roll) => roll.dieKind)).toEqual(['setback', 'boost']);
  });
});
