/**
 * Checks that rolling picks the right faces, handles pools correctly, and
 * that every die lands on each of its faces equally often.
 */
import { describe, expect, it } from 'vitest';
import { DIE_FACES } from './dieFaces';
import { createEmptyPool } from './dieFaces';
import { rollPool, rollSingleDie } from './rollDice';
import { createSeededRandomNumberGenerator } from './seededRandom';
import type { DieKind } from './dieTypes';

describe('rollSingleDie', () => {
  it('a low random number picks the first face', () => {
    expect(rollSingleDie('ability', () => 0).faceIndex).toBe(0);
  });

  it('a random number just below 1 picks the last face', () => {
    expect(rollSingleDie('ability', () => 0.999999).faceIndex).toBe(DIE_FACES.ability.length - 1);
  });

  it('returns the symbols printed on the face that was picked', () => {
    // Face 3 of the ability die is "two successes".
    const roll = rollSingleDie('ability', () => 3.5 / DIE_FACES.ability.length);
    expect(roll.faceIndex).toBe(3);
    expect(roll.face.success).toBe(2);
  });

  it('refuses a random number outside the range 0 up to 1', () => {
    expect(() => rollSingleDie('ability', () => 1)).toThrow();
  });
});

describe('rollPool', () => {
  it('rolls one result per die in the pool', () => {
    const pool = { ...createEmptyPool(), ability: 2, proficiency: 1, difficulty: 3 };
    expect(rollPool(pool)).toHaveLength(6);
  });

  it('an empty pool rolls nothing', () => {
    expect(rollPool(createEmptyPool())).toEqual([]);
  });

  it('labels each result with the kind of die it came from', () => {
    const pool = { ...createEmptyPool(), boost: 1, setback: 2 };
    const kinds = rollPool(pool).map((roll) => roll.dieKind);
    expect(kinds).toEqual(['boost', 'setback', 'setback']);
  });

  it('gives the same results for the same seed', () => {
    const pool = { ...createEmptyPool(), ability: 3, difficulty: 2 };
    const firstRoll = rollPool(pool, createSeededRandomNumberGenerator(42));
    const secondRoll = rollPool(pool, createSeededRandomNumberGenerator(42));
    expect(firstRoll).toEqual(secondRoll);
  });
});

describe('fairness: every face comes up equally often', () => {
  const numberOfRolls = 120_000;
  // Allowed difference from a perfectly even spread. With this many rolls the
  // natural wobble is well under this, so a real bug would still be caught.
  const allowedDifferenceShare = 0.08;

  const allDieKinds = Object.keys(DIE_FACES) as DieKind[];

  it.each(allDieKinds)('%s die lands on each face about equally often', (dieKind) => {
    const randomNumberGenerator = createSeededRandomNumberGenerator(2026);
    const faceCount = DIE_FACES[dieKind].length;
    const timesEachFaceLanded = new Array<number>(faceCount).fill(0);

    for (let rollNumber = 0; rollNumber < numberOfRolls; rollNumber++) {
      const { faceIndex } = rollSingleDie(dieKind, randomNumberGenerator);
      timesEachFaceLanded[faceIndex] = (timesEachFaceLanded[faceIndex] ?? 0) + 1;
    }

    const expectedTimesPerFace = numberOfRolls / faceCount;
    for (const timesLanded of timesEachFaceLanded) {
      const differenceShare = Math.abs(timesLanded - expectedTimesPerFace) / expectedTimesPerFace;
      expect(differenceShare).toBeLessThan(allowedDifferenceShare);
    }
  });
});
