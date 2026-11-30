/**
 * Checks that a throw makes one die per die in the pool, and that the dice
 * start inside the tray and are all different from each other.
 */
import { describe, expect, it } from 'vitest';
import { createEmptyPool } from '../dice/dieFaces';
import { createSeededRandomNumberGenerator } from '../dice/seededRandom';
import { createDiceThrow } from './diceThrow';
import { TRAY_INNER_HALF_DEPTH, TRAY_INNER_HALF_WIDTH } from './trayLayout';

describe('createDiceThrow', () => {
  it('makes nothing for an empty pool', () => {
    expect(createDiceThrow(createEmptyPool(), 1)).toEqual([]);
  });

  it('makes one die for each die in the pool, labeled with its kind', () => {
    const pool = { ...createEmptyPool(), ability: 2, difficulty: 1, boost: 1 };
    const kinds = createDiceThrow(pool, 1).map((thrownDie) => thrownDie.dieKind);
    expect(kinds).toEqual(['ability', 'ability', 'boost', 'difficulty']);
  });

  it('gives every die its own id, and different ids in different throws', () => {
    const pool = { ...createEmptyPool(), ability: 3, proficiency: 2 };
    const firstThrowIds = createDiceThrow(pool, 1).map((thrownDie) => thrownDie.id);
    const secondThrowIds = createDiceThrow(pool, 2).map((thrownDie) => thrownDie.id);

    expect(new Set(firstThrowIds).size).toBe(5);
    for (const id of secondThrowIds) {
      expect(firstThrowIds).not.toContain(id);
    }
  });

  it('starts every die inside the tray and above the floor, even for a big pool', () => {
    const pool = { ...createEmptyPool(), ability: 8, difficulty: 6, boost: 4, setback: 4 };
    for (const thrownDie of createDiceThrow(pool, 1, createSeededRandomNumberGenerator(7))) {
      const [positionX, positionY, positionZ] = thrownDie.position;
      expect(Math.abs(positionX)).toBeLessThan(TRAY_INNER_HALF_WIDTH);
      expect(Math.abs(positionZ)).toBeLessThan(TRAY_INNER_HALF_DEPTH);
      expect(positionY).toBeGreaterThan(0.5);
    }
  });

  it('throws every die up the tray, away from where the dice start', () => {
    const pool = { ...createEmptyPool(), ability: 5, difficulty: 3 };
    for (const thrownDie of createDiceThrow(pool, 1, createSeededRandomNumberGenerator(3))) {
      const [, , forwardSpeed] = thrownDie.linearVelocity;
      expect(forwardSpeed).toBeLessThan(0);
    }
  });

  it('gives the same throw for the same seed', () => {
    const pool = { ...createEmptyPool(), ability: 2, difficulty: 2 };
    const firstThrow = createDiceThrow(pool, 1, createSeededRandomNumberGenerator(99));
    const secondThrow = createDiceThrow(pool, 1, createSeededRandomNumberGenerator(99));
    expect(firstThrow).toEqual(secondThrow);
  });

  it('throws faster by the speed multiplier given', () => {
    const pool = { ...createEmptyPool(), ability: 3 };
    const normalThrow = createDiceThrow(pool, 1, createSeededRandomNumberGenerator(5));
    const fastThrow = createDiceThrow(pool, 1, createSeededRandomNumberGenerator(5), 3);
    normalThrow.forEach((normalDie, dieNumber) => {
      const fastDie = fastThrow[dieNumber];
      expect(fastDie?.linearVelocity[2]).toBeCloseTo(normalDie.linearVelocity[2] * 3);
      expect(fastDie?.linearVelocity[0]).toBeCloseTo(normalDie.linearVelocity[0] * 3);
      // Where the dice start does not change.
      expect(fastDie?.position).toEqual(normalDie.position);
    });
  });

  it('does not start the same dice in the same places every throw', () => {
    const pool = { ...createEmptyPool(), ability: 3, difficulty: 3 };
    const startsOfThrow = (seed: number) =>
      createDiceThrow(pool, 1, createSeededRandomNumberGenerator(seed)).map(
        (thrownDie) => thrownDie.position,
      );
    expect(startsOfThrow(1)).not.toEqual(startsOfThrow(2));
  });

  it('keeps neighboring dice from starting inside each other', () => {
    const pool = { ...createEmptyPool(), ability: 8, difficulty: 6, boost: 4, setback: 4 };
    for (let seed = 1; seed <= 20; seed++) {
      const starts = createDiceThrow(pool, 1, createSeededRandomNumberGenerator(seed)).map(
        (thrownDie) => thrownDie.position,
      );
      starts.forEach((start, dieNumber) => {
        for (const other of starts.slice(dieNumber + 1)) {
          const distance = Math.hypot(start[0] - other[0], start[2] - other[2]);
          // The dice start at different heights, so this is only a rough check on the grid.
          expect(distance).toBeGreaterThan(0.1);
        }
      });
    }
  });
});
