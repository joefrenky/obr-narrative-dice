/**
 * Adds up a roll and applies the cancelling rules.
 *
 * Fixed symbols (added by hand, see fixedSymbols.ts) count exactly like symbols on the dice.
 *
 * Rules used here:
 *  - Each failure cancels one success, and each threat cancels one advantage.
 *  - A triumph also counts as a success, and a despair also counts as a failure.
 *  - Triumphs and despairs never cancel each other.
 *  - The roll succeeds only if at least one success is left over. A tie fails.
 */
import type { DieFace, RollSummary, SingleDieRoll } from './dieTypes';
import { createNoFixedSymbols } from './fixedSymbols';

/** Turns a list of individual die results, and any fixed symbols, into the final outcome of the roll. */
export function summarizeRoll(
  dieRolls: readonly SingleDieRoll[],
  fixedSymbols: DieFace = createNoFixedSymbols(),
): RollSummary {
  // The fixed symbols are where the counting starts, and the dice add to them.
  let successTotal = fixedSymbols.success;
  let failureTotal = fixedSymbols.failure;
  let advantageTotal = fixedSymbols.advantage;
  let threatTotal = fixedSymbols.threat;
  let triumphCount = fixedSymbols.triumph;
  let despairCount = fixedSymbols.despair;

  for (const { face } of dieRolls) {
    successTotal += face.success;
    failureTotal += face.failure;
    advantageTotal += face.advantage;
    threatTotal += face.threat;
    triumphCount += face.triumph;
    despairCount += face.despair;
  }

  // A triumph counts as a success and a despair counts as a failure.
  const netSuccessCount = successTotal + triumphCount - (failureTotal + despairCount);
  const netAdvantageCount = advantageTotal - threatTotal;

  return {
    netSuccessCount,
    netAdvantageCount,
    triumphCount,
    despairCount,
    isSuccessful: netSuccessCount > 0,
  };
}
