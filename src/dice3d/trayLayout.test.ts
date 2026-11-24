/** Checks the maths that sizes the Owlbear window from its height. */
import { describe, expect, it } from 'vitest';
import {
  calculatePopoverWidth,
  calculateTrayWidthStretch,
  TRAY_OUTER_HALF_DEPTH,
  TRAY_OUTER_HALF_WIDTH,
} from './trayLayout';

describe('calculatePopoverWidth', () => {
  it('is half the height plus room for the dice bar', () => {
    expect(calculatePopoverWidth(700)).toBe(410);
  });

  it('does not round, so odd heights give half pixels', () => {
    expect(calculatePopoverWidth(575)).toBe(347.5);
  });

  it('gets wider as the window gets taller', () => {
    expect(calculatePopoverWidth(800)).toBeGreaterThan(calculatePopoverWidth(600));
  });
});

describe('calculateTrayWidthStretch', () => {
  const normalShape = TRAY_OUTER_HALF_WIDTH / TRAY_OUTER_HALF_DEPTH;

  it('is 1 when the area already has the normal tray shape', () => {
    expect(calculateTrayWidthStretch(normalShape * 500, 500)).toBeCloseTo(1);
  });

  it('makes the tray wider for a wider area', () => {
    expect(calculateTrayWidthStretch(normalShape * 1.2 * 500, 500)).toBeCloseTo(1.2);
  });

  it('stops at a limit, however wide the area is', () => {
    expect(calculateTrayWidthStretch(5000, 500)).toBe(1.5);
    expect(calculateTrayWidthStretch(10, 500)).toBe(0.9);
  });

  it('copes with an area that has no size yet', () => {
    expect(calculateTrayWidthStretch(0, 0)).toBe(1);
  });
});
