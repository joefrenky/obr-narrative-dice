/** Works out how many rolls in the log you have not seen yet, for the badge on the closed log. */
import type { SharedRoll } from '../owlbear/rollMessage';

/**
 * @param rolls The log, newest first.
 * @param lastSeenRollId The newest roll you had seen when you closed the log, or null if there is
 *   none.
 * @returns How many rolls are newer than that one. If it is not in the log any more (the log was
 *   cleared, or it is too old to be kept), every roll in the log counts as new.
 */
export function countUnseenRolls(
  rolls: readonly SharedRoll[],
  lastSeenRollId: string | null,
): number {
  const seenPosition = rolls.findIndex((roll) => roll.rollId === lastSeenRollId);
  return seenPosition === -1 ? rolls.length : seenPosition;
}
