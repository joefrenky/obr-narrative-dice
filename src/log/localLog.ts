/**
 * This browser's own copy of the roll log, so a reload does not empty it.
 *
 * Every browser keeps its own copy, under the room's id. It holds the rolls this person was
 * allowed to see, which includes their own private rolls. Nothing in it is ever sent to the
 * room. Old rolls expire, and what is read back goes through the same checks as a roll message,
 * since a saved copy can be old, damaged or from an older version.
 */
import { readRollMessage, MOST_ROLLS_IN_LOG } from '../owlbear/rollMessage';
import type { SharedRoll } from '../owlbear/rollMessage';
import { getLocalLogStorageKey } from '../owlbear/pluginId';

/** Rolls older than this (in milliseconds) are dropped when the copy is read: 14 days. */
export const LOCAL_LOG_EXPIRY_MILLISECONDS = 14 * 24 * 60 * 60 * 1000;

/**
 * What is saved: the same fields a roll message has, plus the two flags the message cannot carry.
 */
interface SavedLog {
  version: 1;
  /** Newest first. */
  rolls: Record<string, unknown>[];
}

/** Turns the log into something that can be written as JSON. */
export function packLog(rolls: readonly SharedRoll[]): SavedLog {
  return {
    version: 1,
    rolls: rolls.map((roll) => ({
      rollId: roll.rollId,
      rolledAt: roll.rolledAt,
      playerId: roll.playerId,
      playerName: roll.playerName,
      playerColor: roll.playerColor,
      dice: roll.rolls.map(({ dieKind, faceIndex }) => ({ dieKind, faceIndex })),
      fixedSymbols: roll.fixedSymbols,
      isFromGameMaster: roll.isFromGameMaster,
      isPrivate: roll.isPrivate,
    })),
  };
}

/**
 * Reads a saved log back into rolls, newest first. A roll that is damaged, or older than the
 * expiry, is skipped, so a bad copy gives fewer rolls or none and never an error.
 */
export function unpackLog(saved: unknown, nowInMilliseconds: number): SharedRoll[] {
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return [];
  const { version, rolls: savedRolls } = saved as Record<string, unknown>;
  if (version !== 1 || !Array.isArray(savedRolls)) return [];

  const rolls: SharedRoll[] = [];
  for (const savedRoll of savedRolls as unknown[]) {
    const roll = readRollMessage(savedRoll);
    if (!roll) continue;
    if (nowInMilliseconds - roll.rolledAt > LOCAL_LOG_EXPIRY_MILLISECONDS) continue;

    // The flags are not part of a message (a message cannot say who sent it), so they are
    // taken from the saved copy, which only this browser wrote.
    const { isFromGameMaster, isPrivate } = savedRoll as Record<string, unknown>;
    rolls.push({
      ...roll,
      isFromGameMaster: isFromGameMaster === true,
      isPrivate: isPrivate === true,
    });
    if (rolls.length === MOST_ROLLS_IN_LOG) break;
  }
  return rolls;
}

/**
 * Reads this browser's copy of the log for a room. Storage can be blocked or empty, which gives no
 * rolls.
 */
export function readLocalLog(roomId: string, nowInMilliseconds: number): SharedRoll[] {
  try {
    const savedText = window.localStorage.getItem(getLocalLogStorageKey(roomId));
    return savedText === null ? [] : unpackLog(JSON.parse(savedText), nowInMilliseconds);
  } catch {
    return [];
  }
}

/**
 * Saves the log in this browser. Not being able to save is fine: the log still works until the page
 * closes.
 */
export function writeLocalLog(roomId: string, rolls: readonly SharedRoll[]) {
  try {
    window.localStorage.setItem(getLocalLogStorageKey(roomId), JSON.stringify(packLog(rolls)));
  } catch {
    // Storage can be full or blocked.
  }
}
