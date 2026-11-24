/**
 * Rolling dice: picks a random face for each die in a pool.
 *
 * This file only decides which face lands up. Adding up the symbols is done in
 * summarizeRoll.ts. Later, the 3D physics dice will decide the face themselves,
 * and the same summary code will read their results.
 */
import { DIE_FACES, DIE_KINDS_IN_ORDER } from './dieFaces';
import type { DicePool, DieKind, RandomNumberGenerator, SingleDieRoll } from './dieTypes';

/** Rolls one die of the given kind and reports which face landed up. */
export function rollSingleDie(
  dieKind: DieKind,
  randomNumberGenerator: RandomNumberGenerator = Math.random,
): SingleDieRoll {
  const faces = DIE_FACES[dieKind];

  // Turn a random number in [0, 1) into a face position from 0 to (faces - 1).
  const faceIndex = Math.floor(randomNumberGenerator() * faces.length);
  const face = faces[faceIndex];

  if (face === undefined) {
    // Only happens if the random number generator returns a number outside [0, 1).
    throw new Error(`Random number generator returned an out-of-range value for a ${dieKind} die`);
  }

  return { dieKind, faceIndex, face };
}

/** Rolls every die in the pool and returns one result per die, in the standard die order. */
export function rollPool(
  pool: DicePool,
  randomNumberGenerator: RandomNumberGenerator = Math.random,
): SingleDieRoll[] {
  const rolls: SingleDieRoll[] = [];

  for (const dieKind of DIE_KINDS_IN_ORDER) {
    for (let dieNumber = 0; dieNumber < pool[dieKind]; dieNumber++) {
      rolls.push(rollSingleDie(dieKind, randomNumberGenerator));
    }
  }

  return rolls;
}
