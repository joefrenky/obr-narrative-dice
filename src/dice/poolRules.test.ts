/**
 * Checks applying upgrades and downgrades in the right order, the cycling
 * counter buttons, the difficulty presets and the pool description.
 */
import { describe, expect, it } from 'vitest';
import {
  applyPoolAdjustments,
  createNoAdjustments,
  cycleAdjustmentCount,
  MAX_ADJUSTMENT_STEPS,
} from './adjustPool';
import { DIFFICULTY_PRESETS } from './difficultyPresets';
import { createEmptyPool } from './dieFaces';
import { describePool } from './formatPool';

describe('applyPoolAdjustments', () => {
  it('changes nothing when there are no adjustments', () => {
    const pool = { ...createEmptyPool(), ability: 2, difficulty: 3, boost: 1 };
    expect(applyPoolAdjustments(pool, createNoAdjustments())).toEqual(pool);
  });

  it('applies upgrades to both sides', () => {
    const pool = { ...createEmptyPool(), ability: 2, difficulty: 2 };
    const adjustments = { ...createNoAdjustments(), upgradeAbility: 1, upgradeDifficulty: 1 };
    expect(applyPoolAdjustments(pool, adjustments)).toMatchObject({
      ability: 1,
      proficiency: 1,
      difficulty: 1,
      challenge: 1,
    });
  });

  it('applies upgrades before downgrades', () => {
    // With no ability dice, one upgrade adds an ability die. The downgrade then finds no
    // proficiency die and does nothing. If downgrades went first, the result would be different.
    const adjustments = { ...createNoAdjustments(), upgradeAbility: 1, downgradeAbility: 1 };
    expect(applyPoolAdjustments(createEmptyPool(), adjustments)).toMatchObject({
      ability: 1,
      proficiency: 0,
    });
  });

  it('an upgrade and a downgrade on a pool with a proficiency die cancel out', () => {
    const pool = { ...createEmptyPool(), proficiency: 1, ability: 1 };
    const adjustments = { ...createNoAdjustments(), upgradeAbility: 1, downgradeAbility: 1 };
    // Upgrade: ability to proficiency (2 proficiency). Downgrade: one back to ability.
    expect(applyPoolAdjustments(pool, adjustments)).toMatchObject({ proficiency: 1, ability: 1 });
  });

  it('never changes boost and setback dice', () => {
    const pool = { ...createEmptyPool(), boost: 2, setback: 1 };
    const adjustments = { ...createNoAdjustments(), upgradeAbility: 2, downgradeDifficulty: 2 };
    expect(applyPoolAdjustments(pool, adjustments)).toMatchObject({ boost: 2, setback: 1 });
  });

  it('does not change the pool that was passed in', () => {
    const pool = { ...createEmptyPool(), ability: 1 };
    applyPoolAdjustments(pool, { ...createNoAdjustments(), upgradeAbility: 1 });
    expect(pool).toEqual({ ...createEmptyPool(), ability: 1 });
  });
});

describe('cycleAdjustmentCount', () => {
  it('goes up by one each time', () => {
    expect(cycleAdjustmentCount(0)).toBe(1);
    expect(cycleAdjustmentCount(3)).toBe(4);
  });

  it('wraps back to zero after the maximum', () => {
    expect(cycleAdjustmentCount(MAX_ADJUSTMENT_STEPS)).toBe(0);
  });
});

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
