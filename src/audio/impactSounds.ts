/**
 * What the dice sound like, as plain numbers and rules: what a die can hit, how each surface
 * sounds, and how loud a hit is. The browser's audio code (diceSounds.ts) turns these into
 * sound, and this part can be tested without any audio.
 */

/** What a die can hit. */
export type SoundSurface = 'dice' | 'wood' | 'leather';

/** How one kind of hit sounds. */
export interface ImpactSoundRecipe {
  /** The kind of filter shaping the noise. */
  filterType: BiquadFilterType;
  /** The filter's middle pitch in hertz: higher sounds sharper. */
  filterHertz: number;
  /** How narrow the filter is: higher rings more. */
  filterSharpness: number;
  /** How quickly the sound fades away, in seconds. */
  fadeSeconds: number;
  /** How loud this surface is compared with the others. */
  loudness: number;
}

const IMPACT_SOUND_RECIPES: Record<SoundSurface, ImpactSoundRecipe> = {
  // The leather floor: a dull, short thump.
  leather: {
    filterType: 'lowpass',
    filterHertz: 700,
    filterSharpness: 0.8,
    fadeSeconds: 0.07,
    loudness: 0.7,
  },
  // The wooden wall: a sharper, ringing knock.
  wood: {
    filterType: 'bandpass',
    filterHertz: 1500,
    filterSharpness: 4,
    fadeSeconds: 0.09,
    loudness: 0.9,
  },
  // Another die: a light click.
  dice: {
    filterType: 'bandpass',
    filterHertz: 3200,
    filterSharpness: 3,
    fadeSeconds: 0.05,
    loudness: 0.6,
  },
};

/** Hits slower than this are too soft to bother making a sound for. */
const QUIETEST_IMPACT_SPEED = 0.12;

/** Hits this fast or faster play at full volume. */
const LOUDEST_IMPACT_SPEED = 2;

/** How loud a hit is, from 0 (silent) to 1 (full), for how fast the die was moving when it hit. */
export function calculateImpactVolume(impactSpeed: number): number {
  if (impactSpeed < QUIETEST_IMPACT_SPEED) return 0;
  return Math.min(impactSpeed / LOUDEST_IMPACT_SPEED, 1);
}

/** Gets the recipe for a surface. */
export function getImpactSoundRecipe(surface: SoundSurface): ImpactSoundRecipe {
  return IMPACT_SOUND_RECIPES[surface];
}

/**
 * Works out what a die hit from the tag its body carries.
 * Anything unknown counts as the soft floor.
 */
export function readSoundSurface(bodyTag: unknown): SoundSurface {
  if (typeof bodyTag === 'object' && bodyTag !== null && 'material' in bodyTag) {
    const material = bodyTag.material;
    if (material === 'dice' || material === 'wood' || material === 'leather') return material;
  }
  return 'leather';
}
