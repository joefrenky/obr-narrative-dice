/**
 * Checks the preview layout: one preview die per die in the pool, all inside
 * the tray, none on top of another, and the same die keeps its turn.
 */
import { describe, expect, it } from 'vitest';
import { createEmptyPool } from '../dice/dieFaces';
import { createPreviewDice } from './previewLayout';
import { TRAY_INNER_HALF_DEPTH, TRAY_INNER_HALF_WIDTH } from './trayLayout';

describe('createPreviewDice', () => {
  it('makes nothing for an empty pool', () => {
    expect(createPreviewDice(createEmptyPool())).toEqual([]);
  });

  it('makes one die for each die in the pool, in the usual order', () => {
    const pool = { ...createEmptyPool(), ability: 2, boost: 1, difficulty: 1 };
    expect(createPreviewDice(pool).map((previewDie) => previewDie.dieKind)).toEqual([
      'ability',
      'ability',
      'boost',
      'difficulty',
    ]);
  });

  it('keeps every die inside the tray, even for a big pool', () => {
    const pool = { ...createEmptyPool(), ability: 8, difficulty: 6, boost: 4, setback: 4 };
    for (const previewDie of createPreviewDice(pool)) {
      expect(Math.abs(previewDie.position[0])).toBeLessThan(TRAY_INNER_HALF_WIDTH);
      expect(Math.abs(previewDie.position[2])).toBeLessThan(TRAY_INNER_HALF_DEPTH);
    }
  });

  it('never puts two dice in the same spot', () => {
    const pool = { ...createEmptyPool(), ability: 5, proficiency: 3, setback: 2 };
    const spots = createPreviewDice(pool).map(
      (previewDie) => `${previewDie.position[0].toFixed(3)},${previewDie.position[2].toFixed(3)}`,
    );
    expect(new Set(spots).size).toBe(spots.length);
  });

  it('gives a die the same id and turn when another die is added after it', () => {
    const smallPool = { ...createEmptyPool(), ability: 2 };
    const biggerPool = { ...smallPool, boost: 1 };
    const [firstBefore] = createPreviewDice(smallPool);
    const [firstAfter] = createPreviewDice(biggerPool);
    expect(firstAfter?.id).toBe(firstBefore?.id);
    expect(firstAfter?.rotation).toEqual(firstBefore?.rotation);
  });
});
