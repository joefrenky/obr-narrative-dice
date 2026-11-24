/** Checks the difficulty presets and the pool description. */
import { describe, expect, it } from 'vitest';
import { DIFFICULTY_PRESETS } from './difficultyPresets';
import { createEmptyPool } from './dieFaces';
import { describePool } from './formatPool';

describe('DIFFICULTY_PRESETS', () => {
  it('goes from Simple with no dice up to Formidable with five', () => {
    expect(DIFFICULTY_PRESETS.map((preset) => preset.label)).toEqual([
      'Simple',
      'Easy',
      'Average',
      'Hard',
      'Daunting',
      'Formidable',
    ]);
    expect(DIFFICULTY_PRESETS.map((preset) => preset.difficultyDiceCount)).toEqual([
      0, 1, 2, 3, 4, 5,
    ]);
  });
});

describe('describePool', () => {
  it('says when there are no dice', () => {
    expect(describePool(createEmptyPool())).toBe('No dice');
  });

  it('lists only the helpful dice when there are no opposing dice', () => {
    expect(describePool({ ...createEmptyPool(), ability: 2, boost: 1 })).toBe('2 ability, 1 boost');
  });

  it('lists only the opposing dice when there are no helpful dice', () => {
    expect(describePool({ ...createEmptyPool(), difficulty: 3 })).toBe('3 difficulty');
  });

  it('puts helpful dice first, then vs, then opposing dice, each in standard order', () => {
    const pool = { ...createEmptyPool(), ability: 2, proficiency: 1, difficulty: 2, challenge: 1 };
    expect(describePool(pool)).toBe('1 proficiency, 2 ability  vs  1 challenge, 2 difficulty');
  });
});
