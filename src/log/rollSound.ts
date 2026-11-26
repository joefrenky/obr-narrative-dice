/** Decides whether a roll that just reached the log should make the "someone rolled" sound. */
import type { SharedRoll } from '../owlbear/rollMessage';

/** A roll older than this (in milliseconds) is history, not news, so it makes no sound. */
const NEWEST_ROLL_TO_ANNOUNCE_MILLISECONDS = 15_000;

interface RollSoundSituation {
  /** The newest roll in the log, or undefined when the log is empty. */
  latestRoll: SharedRoll | undefined;
  /** The newest roll the last time we looked, or undefined if there was none. */
  previousRollId: string | undefined;
  /** Your own Owlbear player id. Your own rolls already have the dice sounds. */
  ownPlayerId: string;
  /** Sounds only play while the log is open. */
  isLogOpen: boolean;
  isSoundOn: boolean;
  nowInMilliseconds: number;
}

export function shouldPlayRollSound({
  latestRoll,
  previousRollId,
  ownPlayerId,
  isLogOpen,
  isSoundOn,
  nowInMilliseconds,
}: RollSoundSituation): boolean {
  if (!latestRoll || !isLogOpen || !isSoundOn) return false;
  if (latestRoll.rollId === previousRollId) return false;
  if (latestRoll.playerId === ownPlayerId) return false;
  // Skips the rolls that were already in the log when the page loaded.
  return nowInMilliseconds - latestRoll.rolledAt <= NEWEST_ROLL_TO_ANNOUNCE_MILLISECONDS;
}
