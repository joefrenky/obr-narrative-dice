/** Checks how a held press turns into a charge amount and a throw speed (see charge.ts). */
import { describe, expect, it } from 'vitest';
import { calculateChargeAmount, calculateThrowSpeedMultiplier } from './charge';

describe('calculateThrowSpeedMultiplier', () => {
  it('throws at normal speed after a quick tap', () => {
    expect(calculateThrowSpeedMultiplier(0)).toBe(1);
    expect(calculateThrowSpeedMultiplier(0.3)).toBe(1);
  });

  it('throws faster the longer you hold', () => {
    expect(calculateThrowSpeedMultiplier(1)).toBe(2);
    expect(calculateThrowSpeedMultiplier(2)).toBe(4);
  });

  it('never goes above ten times normal speed', () => {
    expect(calculateThrowSpeedMultiplier(30)).toBe(10);
  });
});

describe('calculateChargeAmount', () => {
  it('goes from 0 to 1 over five seconds and stays there', () => {
    expect(calculateChargeAmount(0)).toBe(0);
    expect(calculateChargeAmount(2.5)).toBe(0.5);
    expect(calculateChargeAmount(5)).toBe(1);
    expect(calculateChargeAmount(60)).toBe(1);
  });
});
