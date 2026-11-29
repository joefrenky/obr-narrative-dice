/**
 * The words and labels on a roll card that depend on who rolled, kept apart so they can be tested.
 */
import { describeResult } from '../dice/describeResult';
import type { SharedRoll } from '../owlbear/rollMessage';
import { formatTimeAgo } from './formatTimeAgo';

/**
 * The small tag next to the player's name. A private roll says so, which also covers a GM's private
 * roll.
 */
export function chooseRollTag(roll: SharedRoll): 'private' | 'gm' | null {
  if (roll.isPrivate) return 'private';
  return roll.isFromGameMaster ? 'gm' : null;
}

/**
 * What a screen reader says for the card, for example "Ana (GM), 5m ago. Failure. 1 net failure."
 */
export function describeRollCard(roll: SharedRoll, now: number): string {
  const owner = `${roll.playerName}${roll.isFromGameMaster ? ' (GM)' : ''}`;
  const privateNote = roll.isPrivate ? 'Private roll, only you can see it. ' : '';
  return `${owner}, ${formatTimeAgo(roll.rolledAt, now)}. ${privateNote}${describeResult(roll.summary)}`;
}
