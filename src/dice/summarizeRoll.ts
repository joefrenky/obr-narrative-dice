/**
 * Adds up a roll and applies the cancelling rules.
 *
 * Rules used here:
 *  - Each failure cancels one success, and each threat cancels one advantage.
 *  - A triumph also counts as a success, and a despair also counts as a failure.
 *  - Triumphs and despairs never cancel each other.
 *  - The roll succeeds only if at least one success is left over. A tie fails.
 */
import type { RollSummary, SingleDieRoll } from './dieTypes';

/** Turns a list of individual die results into the final outcome of the roll. */
export function summarizeRoll(dieRolls: readonly SingleDieRoll[]): RollSummary {
  let successTotal = 0;
  let failureTotal = 0;
  let advantageTotal = 0;
  let threatTotal = 0;
  let triumphCount = 0;
  let despairCount = 0;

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
