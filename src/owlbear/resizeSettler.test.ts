/** Checks that a resize only counts once the window has stopped changing. */
import { describe, expect, it } from 'vitest';
import { createResizeSettler } from './resizeSettler';

const WIDE = { width: 1200, height: 800 };
const NARROW = { width: 900, height: 800 };
const NARROWER = { width: 700, height: 800 };

describe('createResizeSettler', () => {
  it('does not count the first size as a change', () => {
    const hasSettled = createResizeSettler();
    expect(hasSettled(WIDE)).toBe(false);
    expect(hasSettled(WIDE)).toBe(false);
  });

  it('counts a change once the new size has stayed for one more check', () => {
    const hasSettled = createResizeSettler();
    hasSettled(WIDE);
    expect(hasSettled(NARROW)).toBe(false);
    expect(hasSettled(NARROW)).toBe(true);
    expect(hasSettled(NARROW)).toBe(false);
  });

  it('waits while the window is still being dragged', () => {
    const hasSettled = createResizeSettler();
    hasSettled(WIDE);
    expect(hasSettled(NARROW)).toBe(false);
    expect(hasSettled(NARROWER)).toBe(false);
    expect(hasSettled(NARROWER)).toBe(true);
  });

  it('ignores a size that went away and came back before settling', () => {
    const hasSettled = createResizeSettler();
    hasSettled(WIDE);
    expect(hasSettled(NARROW)).toBe(false);
    expect(hasSettled(WIDE)).toBe(false);
    expect(hasSettled(WIDE)).toBe(false);
  });

  it('counts a change in height as well as in width', () => {
    const hasSettled = createResizeSettler();
    hasSettled(WIDE);
    hasSettled({ width: 1200, height: 500 });
    expect(hasSettled({ width: 1200, height: 500 })).toBe(true);
  });
});
