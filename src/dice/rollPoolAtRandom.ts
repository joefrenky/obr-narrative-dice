/**
 * Rolls a pool without the 3D tray: every die simply lands on a random face. This is used when
 * the browser cannot draw the 3D dice. Every face is equally likely, which is also what the
 * physics gives, so the odds are the same.
 */
import { DIE_FACES, DIE_KINDS_IN_ORDER } from './dieFaces';
import type { DicePool, RandomNumberGenerator, SingleDieRoll } from './dieTypes';

/** Rolls every die in the pool once, in the same order the dice bar shows them. */
export function rollPoolAtRandom(
  pool: DicePool,
  randomNumberGenerator: RandomNumberGenerator = Math.random,
): SingleDieRoll[] {
  const rolls: SingleDieRoll[] = [];

  for (const dieKind of DIE_KINDS_IN_ORDER) {
    const faces = DIE_FACES[dieKind];
    for (let dieNumber = 0; dieNumber < pool[dieKind]; dieNumber++) {
      const faceIndex = Math.floor(randomNumberGenerator() * faces.length);
      const face = faces[faceIndex];
      if (face === undefined) {
        throw new Error(`The random number ${faceIndex} is not a face of the ${dieKind} die`);
      }
      rolls.push({ dieKind, faceIndex, face });
    }
  }
  return rolls;
}
