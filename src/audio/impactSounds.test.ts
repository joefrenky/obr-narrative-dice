/**
 * Checks the parts of the dice sounds that do not need a speaker: how loud a
 * hit is, which surface a tag means, and that every surface has a recipe.
 */
import { describe, expect, it } from 'vitest';
import { calculateImpactVolume, getImpactSoundRecipe, readSoundSurface } from './impactSounds';

describe('calculateImpactVolume', () => {
  it('is silent for a very soft hit', () => {
    expect(calculateImpactVolume(0)).toBe(0);
    expect(calculateImpactVolume(0.05)).toBe(0);
  });

  it('gets louder the faster the die was moving', () => {
    expect(calculateImpactVolume(0.5)).toBeLessThan(calculateImpactVolume(1));
    expect(calculateImpactVolume(1)).toBeLessThan(calculateImpactVolume(1.5));
  });

  it('never goes above full volume', () => {
    expect(calculateImpactVolume(50)).toBe(1);
  });
});

describe('readSoundSurface', () => {
  it('reads the surface from a body tag', () => {
    expect(readSoundSurface({ material: 'wood' })).toBe('wood');
    expect(readSoundSurface({ material: 'dice' })).toBe('dice');
    expect(readSoundSurface({ material: 'leather' })).toBe('leather');
  });

  it('treats anything unknown as the soft floor', () => {
    expect(readSoundSurface(undefined)).toBe('leather');
    expect(readSoundSurface({})).toBe('leather');
    expect(readSoundSurface({ material: 'glass' })).toBe('leather');
    expect(readSoundSurface('wood')).toBe('leather');
  });
});

describe('getImpactSoundRecipe', () => {
  it('has a recipe with a pitch and a fade time for every surface', () => {
    for (const surface of ['dice', 'wood', 'leather'] as const) {
      const recipe = getImpactSoundRecipe(surface);
      expect(recipe.filterHertz).toBeGreaterThan(0);
      expect(recipe.fadeSeconds).toBeGreaterThan(0);
    }
  });
});
