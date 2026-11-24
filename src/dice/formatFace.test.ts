/** Checks that faces are described in readable words. */
import { describe, expect, it } from 'vitest';
import { formatFace } from './formatFace';
import type { DieFace } from './dieTypes';

/** Builds a face showing just the symbols given. */
function faceWith(symbols: Partial<DieFace>): DieFace {
  return { success: 0, failure: 0, advantage: 0, threat: 0, triumph: 0, despair: 0, ...symbols };
}

describe('formatFace', () => {
  it('calls a face with no symbols blank', () => {
    expect(formatFace(faceWith({}))).toBe('blank');
  });

  it('uses the singular for one symbol and the plural for more', () => {
    expect(formatFace(faceWith({ success: 1 }))).toBe('1 success');
    expect(formatFace(faceWith({ success: 2 }))).toBe('2 successes');
  });

  it('joins different symbols with a plus sign', () => {
    expect(formatFace(faceWith({ success: 1, advantage: 1 }))).toBe('1 success + 1 advantage');
    expect(formatFace(faceWith({ failure: 1, threat: 1 }))).toBe('1 failure + 1 threat');
  });

  it('describes triumph and despair', () => {
    expect(formatFace(faceWith({ triumph: 1 }))).toBe('1 triumph');
    expect(formatFace(faceWith({ despair: 1 }))).toBe('1 despair');
  });
});
