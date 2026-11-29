/**
 * Puts the dice of a roll in the order they are shown everywhere: yellow, green, blue, red, purple,
 * black.
 */
import { DIE_KINDS_IN_ORDER } from './dieFaces';
import type { SingleDieRoll } from './dieTypes';

/**
 * Returns the rolls sorted by kind of die (proficiency, ability, boost, challenge, difficulty,
 * setback). Dice of the same kind keep the order they were thrown in.
 */
export function sortByDieKind(rolls: readonly SingleDieRoll[]): SingleDieRoll[] {
  return DIE_KINDS_IN_ORDER.flatMap((dieKind) => rolls.filter((roll) => roll.dieKind === dieKind));
}
