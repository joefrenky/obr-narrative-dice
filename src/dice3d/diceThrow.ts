/**
 * Decides how a pool of dice is thrown into the tray: where each die starts,
 * which way it is turned, and how fast it flies and spins.
 *
 * This only makes up the starting conditions. The physics engine then moves
 * the dice, and the die that lands face up is the result of the roll.
 */
import { DIE_KINDS_IN_ORDER } from '../dice/dieFaces';
import type { DicePool, DieKind, RandomNumberGenerator } from '../dice/dieTypes';
import { TRAY_INNER_HALF_DEPTH } from './trayLayout';

/** A list of three numbers: left-right (x), up-down (y) and front-back (z). */
export type ThreeNumbers = [number, number, number];

/** The starting conditions for one thrown die. */
export interface ThrownDieSpec {
  /** A name that is different for every die in every throw. */
  id: string;
  dieKind: DieKind;
  /** Where the die starts. */
  position: ThreeNumbers;
  /** How the die is turned at the start, as three turn angles in radians. */
  rotation: ThreeNumbers;
  /** How fast the die flies at the start. */
  linearVelocity: ThreeNumbers;
  /** How fast the die spins at the start. */
  angularVelocity: ThreeNumbers;
}

/** Dice start in rows of this many, across the bottom of the tray. */
const DICE_PER_ROW = 4;

/** The gap between the centers of neighboring dice at the start. */
const STARTING_DICE_SPACING = 0.2;

/**
 * How the dice are thrown. These numbers match Owlbear's dice roller,
 * so the dice fall, fly and tumble at the same pace.
 */

/** How high above the floor each die starts. */
const STARTING_HEIGHT_RANGE = [1, 1.2] as const;

/** How fast each die flies up the tray at the start. */
const THROW_SPEED_RANGE = [1, 2] as const;

/** How fast each die spins around each direction at the start, in radians per second. */
const SPIN_SPEED_RANGE = [2, 6] as const;

/** A random number between the two values given. */
function randomBetween(
  lowest: number,
  highest: number,
  randomNumberGenerator: RandomNumberGenerator,
): number {
  return lowest + randomNumberGenerator() * (highest - lowest);
}

/**
 * Makes up a throw for every die in the pool.
 *
 * @param throwNumber Counts up with every throw, so that dice from different throws have different
 *   ids.
 * @param speedMultiplier How many times faster than normal the dice fly (1 is normal; holding the
 *   Roll button raises it).
 */
export function createDiceThrow(
  pool: DicePool,
  throwNumber: number,
  randomNumberGenerator: RandomNumberGenerator = Math.random,
  speedMultiplier = 1,
): ThrownDieSpec[] {
  const thrownDice: ThrownDieSpec[] = [];
  let diceSoFar = 0;

  for (const dieKind of DIE_KINDS_IN_ORDER) {
    for (let dieNumber = 0; dieNumber < pool[dieKind]; dieNumber++) {
      const rowNumber = Math.floor(diceSoFar / DICE_PER_ROW);
      const positionInRow = diceSoFar % DICE_PER_ROW;

      thrownDice.push({
        id: `throw${throwNumber}-${dieKind}-${dieNumber}`,
        dieKind,
        // Dice start in a grid near the bottom of the tray (the bottom of the screen),
        // a little above the floor, so they do not overlap.
        position: [
          (positionInRow - (DICE_PER_ROW - 1) / 2) * STARTING_DICE_SPACING,
          randomBetween(STARTING_HEIGHT_RANGE[0], STARTING_HEIGHT_RANGE[1], randomNumberGenerator),
          TRAY_INNER_HALF_DEPTH - 0.25 - rowNumber * STARTING_DICE_SPACING,
        ],
        rotation: [
          randomBetween(0, Math.PI * 2, randomNumberGenerator),
          randomBetween(0, Math.PI * 2, randomNumberGenerator),
          randomBetween(0, Math.PI * 2, randomNumberGenerator),
        ],
        // Thrown up the tray (towards the top of the screen), with a little sideways wobble.
        linearVelocity: [
          randomBetween(-0.3, 0.3, randomNumberGenerator) * speedMultiplier,
          0,
          -randomBetween(THROW_SPEED_RANGE[0], THROW_SPEED_RANGE[1], randomNumberGenerator) *
            speedMultiplier,
        ],
        angularVelocity: [
          randomBetween(SPIN_SPEED_RANGE[0], SPIN_SPEED_RANGE[1], randomNumberGenerator),
          randomBetween(SPIN_SPEED_RANGE[0], SPIN_SPEED_RANGE[1], randomNumberGenerator),
          randomBetween(SPIN_SPEED_RANGE[0], SPIN_SPEED_RANGE[1], randomNumberGenerator),
        ],
      });

      diceSoFar += 1;
    }
  }

  return thrownDice;
}
