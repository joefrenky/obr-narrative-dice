/**
 * The roll log: the rolls everyone in the room has made, newest first.
 *
 * It is a small store that lives in the background page (see src/background). The page keeps
 * running for as long as the room is open, so the log survives the dice popover being closed.
 * Anything that wants to show the log asks the store, or subscribes to hear about changes.
 */
import { addRollToLog } from '../owlbear/rollMessage';
import type { SharedRoll } from '../owlbear/rollMessage';

interface RollLog {
  /** The rolls so far, newest first. */
  getRolls: () => SharedRoll[];
  /** Adds a roll. A roll that is already in the log is ignored and nobody is told. */
  addRoll: (roll: SharedRoll) => void;
  /**
   * Fills the log with rolls from this browser's saved copy, without telling listeners.
   * Call it once, before anything else uses the log.
   */
  load: (savedRolls: readonly SharedRoll[]) => void;
  /** Removes every roll made at or before the given time. Nobody is told if there were none. */
  clearBefore: (timeInMilliseconds: number) => void;
  /** Empties the log. Nobody is told if it was already empty. */
  clear: () => void;
  /** Calls the listener after every change. Returns a function that stops listening. */
  subscribe: (listener: () => void) => () => void;
}

/** Makes an empty roll log. */
export function createRollLog(): RollLog {
  let rolls: SharedRoll[] = [];
  const listeners = new Set<() => void>();

  return {
    getRolls: () => rolls,

    addRoll(roll) {
      const rollsWithNewOne = addRollToLog(rolls, roll);
      // addRollToLog hands back the same list when there was nothing to add.
      if (rollsWithNewOne === rolls) return;
      rolls = rollsWithNewOne;
      listeners.forEach((listener) => listener());
    },

    load(savedRolls) {
      rolls = [...savedRolls];
    },

    clearBefore(timeInMilliseconds) {
      const remainingRolls = rolls.filter((roll) => roll.rolledAt > timeInMilliseconds);
      if (remainingRolls.length === rolls.length) return;
      rolls = remainingRolls;
      listeners.forEach((listener) => listener());
    },

    clear() {
      if (rolls.length === 0) return;
      rolls = [];
      listeners.forEach((listener) => listener());
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
