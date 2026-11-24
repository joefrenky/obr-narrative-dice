/**
 * Describes a dice pool in a short line, for example
 * "1 proficiency, 2 ability  vs  1 challenge, 2 difficulty".
 */
import type { DicePool, DieKind } from './dieTypes';

/** The dice that help you, and the dice that oppose you, in display order. */
const HELPFUL_DICE: readonly DieKind[] = ['proficiency', 'ability', 'boost'];
const OPPOSING_DICE: readonly DieKind[] = ['challenge', 'difficulty', 'setback'];

/** Lists the dice of the given kinds that are in the pool, for example "2 ability, 1 boost". */
function describeDice(pool: DicePool, dieKinds: readonly DieKind[]): string {
  return dieKinds
    .filter((dieKind) => pool[dieKind] > 0)
    .map((dieKind) => `${pool[dieKind]} ${dieKind}`)
    .join(', ');
}

/** Describes the whole pool: helpful dice, then "vs", then opposing dice. */
export function describePool(pool: DicePool): string {
  const helpful = describeDice(pool, HELPFUL_DICE);
  const opposing = describeDice(pool, OPPOSING_DICE);

  if (helpful === '' && opposing === '') return 'No dice';
  if (helpful === '') return opposing;
  if (opposing === '') return helpful;
  return `${helpful}  vs  ${opposing}`;
}
