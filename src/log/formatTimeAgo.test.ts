/** Checks the "time ago" wording. */
import { describe, expect, it } from 'vitest';
import { formatTimeAgo } from './formatTimeAgo';

const NOW = 1_000_000_000_000;

describe('formatTimeAgo', () => {
  it('says "just now" for the first minute', () => {
    expect(formatTimeAgo(NOW - 59_000, NOW)).toBe('just now');
  });

  it('counts whole minutes, hours and days', () => {
    expect(formatTimeAgo(NOW - 60_000, NOW)).toBe('1m ago');
    expect(formatTimeAgo(NOW - 59 * 60_000, NOW)).toBe('59m ago');
    expect(formatTimeAgo(NOW - 3 * 3_600_000 - 1000, NOW)).toBe('3h ago');
    expect(formatTimeAgo(NOW - 2 * 86_400_000, NOW)).toBe('2d ago');
  });

  it('treats a time in the future as "just now"', () => {
    expect(formatTimeAgo(NOW + 5000, NOW)).toBe('just now');
  });
});
