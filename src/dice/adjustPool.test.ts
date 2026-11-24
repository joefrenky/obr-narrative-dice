/**
 * Checks upgrading and downgrading dice, including the edge cases when
 * there is no die to swap.
 */
import { describe, expect, it } from 'vitest';
import { createEmptyPool } from './dieFaces';
import {
  downgradeAbility,
  downgradeDifficulty,
  upgradeAbility,
  upgradeDifficulty,
} from './adjustPool';

describe('upgradeAbility', () => {
  it('swaps an ability die for a proficiency die', () => {
    const pool = { ...createEmptyPool(), ability: 2 };
    expect(upgradeAbility(pool)).toMatchObject({ ability: 1, proficiency: 1 });
  });

  it('adds an ability die when there is none to swap', () => {
    expect(upgradeAbility(createEmptyPool())).toMatchObject({ ability: 1, proficiency: 0 });
  });

  it('can upgrade several steps at once', () => {
    const pool = { ...createEmptyPool(), ability: 1 };
    // Step 1 swaps the ability die. Step 2 adds a new ability die. Step 3 swaps that one.
    expect(upgradeAbility(pool, 3)).toMatchObject({ ability: 0, proficiency: 2 });
  });

  it('does not change the pool that was passed in', () => {
    const pool = { ...createEmptyPool(), ability: 1 };
    upgradeAbility(pool);
    expect(pool.ability).toBe(1);
    expect(pool.proficiency).toBe(0);
  });
});

describe('downgradeAbility', () => {
  it('swaps a proficiency die for an ability die', () => {
    const pool = { ...createEmptyPool(), proficiency: 1, ability: 1 };
    expect(downgradeAbility(pool)).toMatchObject({ proficiency: 0, ability: 2 });
  });

  it('does nothing when there is no proficiency die, and never removes an ability die', () => {
    const pool = { ...createEmptyPool(), ability: 2 };
    expect(downgradeAbility(pool)).toEqual(pool);
  });

  it('ignores extra downgrades once every proficiency die has been swapped back', () => {
    const pool = { ...createEmptyPool(), proficiency: 1, ability: 1 };
    // Step 1 swaps the proficiency die. Steps 2 and 3 do nothing.
    expect(downgradeAbility(pool, 3)).toMatchObject({ proficiency: 0, ability: 2 });
  });

  it('does nothing when there are no ability or proficiency dice', () => {
    expect(downgradeAbility(createEmptyPool())).toEqual(createEmptyPool());
  });
});

describe('upgradeDifficulty', () => {
  it('swaps a difficulty die for a challenge die', () => {
    const pool = { ...createEmptyPool(), difficulty: 3 };
    expect(upgradeDifficulty(pool)).toMatchObject({ difficulty: 2, challenge: 1 });
  });

  it('adds a difficulty die when there is none to swap', () => {
    expect(upgradeDifficulty(createEmptyPool())).toMatchObject({ difficulty: 1, challenge: 0 });
  });
});

describe('downgradeDifficulty', () => {
  it('swaps a challenge die for a difficulty die', () => {
    const pool = { ...createEmptyPool(), challenge: 1 };
    expect(downgradeDifficulty(pool)).toMatchObject({ challenge: 0, difficulty: 1 });
  });

  it('does nothing when there is no challenge die, and never removes a difficulty die', () => {
    const pool = { ...createEmptyPool(), difficulty: 2 };
    expect(downgradeDifficulty(pool)).toEqual(pool);
  });
});

describe('adjusting one kind of die leaves the other kinds alone', () => {
  it('upgrading ability does not touch boost, setback, difficulty or challenge dice', () => {
    const pool = {
      ...createEmptyPool(),
      ability: 1,
      boost: 2,
      setback: 1,
      difficulty: 2,
      challenge: 1,
    };
    expect(upgradeAbility(pool)).toMatchObject({
      boost: 2,
      setback: 1,
      difficulty: 2,
      challenge: 1,
    });
  });
});
