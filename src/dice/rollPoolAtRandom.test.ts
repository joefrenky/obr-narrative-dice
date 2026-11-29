/**
 * Checks rolling without the 3D tray: how many dice, which faces, and that all faces can come up.
 */
import { describe, expect, it } from 'vitest';
import { createEmptyPool, DIE_FACES } from './dieFaces';
import { createSeededRandomNumberGenerator } from './seededRandom';
import { rollPoolAtRandom } from './rollPoolAtRandom';

describe('rollPoolAtRandom', () => {
  it('rolls one result for every die, in the order of the dice bar', () => {
    const pool = { ...createEmptyPool(), boost: 1, proficiency: 2, force: 1 };
    const rolls = rollPoolAtRandom(pool, createSeededRandomNumberGenerator(7));
    expect(rolls.map((roll) => roll.dieKind)).toEqual([
      'proficiency',
      'proficiency',
      'boost',
      'force',
    ]);
  });

  it('gives each roll the face that belongs to its face number', () => {
    const rolls = rollPoolAtRandom(
      { ...createEmptyPool(), ability: 5 },
      createSeededRandomNumberGenerator(3),
    );
    for (const roll of rolls) expect(roll.face).toBe(DIE_FACES.ability[roll.faceIndex]);
  });

  it('can land on the first and the last face', () => {
    const pool = { ...createEmptyPool(), challenge: 1 };
    expect(rollPoolAtRandom(pool, () => 0)[0]?.faceIndex).toBe(0);
    expect(rollPoolAtRandom(pool, () => 0.999999)[0]?.faceIndex).toBe(11);
  });

  it('rolls nothing for an empty pool', () => {
    expect(rollPoolAtRandom(createEmptyPool())).toEqual([]);
  });

  it('lands on every face of a die in a long run', () => {
    const rolls = rollPoolAtRandom(
      { ...createEmptyPool(), setback: 600 },
      createSeededRandomNumberGenerator(11),
    );
    const facesSeen = new Set(rolls.map((roll) => roll.faceIndex));
    expect(facesSeen.size).toBe(6);
  });
});
