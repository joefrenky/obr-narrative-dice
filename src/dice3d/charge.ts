/**
 * Hold-to-charge: the longer you hold the Roll button, the harder the dice
 * are thrown. These numbers match the Savage Worlds Dice roller.
 */

/** Holding for this long (in seconds) throws the dice at the slowest speed multiplier. */
const SECONDS_PER_EXTRA_SPEED = 0.5;

/** A quick tap throws at normal speed (1). Holding never goes above this. */
const SLOWEST_THROW_MULTIPLIER = 1;
const FASTEST_THROW_MULTIPLIER = 10;

/** After this many seconds of holding, the dice shake as hard as they ever will. */
export const SECONDS_TO_FULL_CHARGE = 5;

/** The shake sound only starts after holding this long, so a quick tap stays quiet. */
export const SHAKE_SOUND_DELAY_SECONDS = 0.3;

/** How many times faster than normal the dice are thrown, after holding for the given seconds. */
export function calculateThrowSpeedMultiplier(heldSeconds: number): number {
  const wantedMultiplier = heldSeconds / SECONDS_PER_EXTRA_SPEED;
  return Math.max(SLOWEST_THROW_MULTIPLIER, Math.min(FASTEST_THROW_MULTIPLIER, wantedMultiplier));
}

/** How charged the throw is: 0 when you just pressed, 1 when fully charged. Used for the shaking. */
export function calculateChargeAmount(heldSeconds: number): number {
  return Math.max(0, Math.min(1, heldSeconds / SECONDS_TO_FULL_CHARGE));
}
