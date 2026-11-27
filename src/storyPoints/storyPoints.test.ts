/** Checks reading, spending and changing the story point pool. */
import { describe, expect, it } from 'vitest';
import {
  changePoints,
  createEmptyStoryPointPool,
  MOST_POINTS_PER_SIDE,
  readStoryPointPool,
  spendPoint,
} from './storyPoints';

describe('readStoryPointPool', () => {
  it('reads a good pool', () => {
    expect(readStoryPointPool({ lightPoints: 3, darkPoints: 1 })).toEqual({
      lightPoints: 3,
      darkPoints: 1,
    });
  });

  it('gives an empty pool for a missing or broken value', () => {
    expect(readStoryPointPool(undefined)).toEqual(createEmptyStoryPointPool());
    expect(readStoryPointPool(null)).toEqual(createEmptyStoryPointPool());
    expect(readStoryPointPool('3 and 1')).toEqual(createEmptyStoryPointPool());
  });

  it('turns every count that makes no sense into 0', () => {
    const badCounts = [-1, 1.5, MOST_POINTS_PER_SIDE + 1, NaN, '2', null];
    for (const badCount of badCounts) {
      expect(readStoryPointPool({ lightPoints: badCount, darkPoints: 4 })).toEqual({
        lightPoints: 0,
        darkPoints: 4,
      });
    }
  });
});

describe('spendPoint', () => {
  it('flips a light token to the dark side', () => {
    expect(spendPoint({ lightPoints: 3, darkPoints: 1 }, 'light')).toEqual({
      lightPoints: 2,
      darkPoints: 2,
    });
  });

  it('flips a dark token to the light side', () => {
    expect(spendPoint({ lightPoints: 3, darkPoints: 1 }, 'dark')).toEqual({
      lightPoints: 4,
      darkPoints: 0,
    });
  });

  it('changes nothing when that side has no tokens', () => {
    const pool = { lightPoints: 0, darkPoints: 2 };
    expect(spendPoint(pool, 'light')).toBe(pool);
  });

  it('changes nothing when the other side is full', () => {
    const pool = { lightPoints: 1, darkPoints: MOST_POINTS_PER_SIDE };
    expect(spendPoint(pool, 'light')).toBe(pool);
  });

  it('can be undone by spending from the other side', () => {
    const pool = { lightPoints: 3, darkPoints: 1 };
    expect(spendPoint(spendPoint(pool, 'light'), 'dark')).toEqual(pool);
  });
});

describe('changePoints', () => {
  it('adds and removes tokens on one side only', () => {
    const pool = { lightPoints: 3, darkPoints: 1 };
    expect(changePoints(pool, 'light', 1)).toEqual({ lightPoints: 4, darkPoints: 1 });
    expect(changePoints(pool, 'dark', -1)).toEqual({ lightPoints: 3, darkPoints: 0 });
  });

  it('never goes below zero or above the most', () => {
    const pool = { lightPoints: 0, darkPoints: MOST_POINTS_PER_SIDE };
    expect(changePoints(pool, 'light', -1).lightPoints).toBe(0);
    expect(changePoints(pool, 'dark', 1).darkPoints).toBe(MOST_POINTS_PER_SIDE);
  });
});
