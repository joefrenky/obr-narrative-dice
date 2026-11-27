/** Checks "a" and "an" in front of the symbol names the tooltips use. */
import { describe, expect, it } from 'vitest';
import { withIndefiniteArticle } from './withIndefiniteArticle';

describe('withIndefiniteArticle', () => {
  it('uses "an" before a vowel', () => {
    expect(withIndefiniteArticle('advantage')).toBe('an advantage');
  });

  it('uses "a" before a consonant', () => {
    for (const word of [
      'success',
      'failure',
      'threat',
      'triumph',
      'despair',
      'light pip',
      'dark pip',
    ]) {
      expect(withIndefiniteArticle(word)).toBe(`a ${word}`);
    }
  });
});
