/**
 * Adds up a roll and applies the cancelling rules.
 *
 * Fixed symbols (added by hand, see fixedSymbols.ts) count exactly like symbols on the dice.
 *
 * Rules used here:
 *  - Each failure cancels one success, and each threat cancels one advantage.
 *  - A triumph also counts as a success, and a despair also counts as a failure.
 *  - Triumphs and despairs never cancel each other.
 *  - Light and dark pips are only counted. They never cancel each other and have no effect on
 *    success.
 *  - The roll succeeds only if at least one success is left over. A tie fails.
 */
import type { DieFace, RollSummary, SingleDieRoll } from './dieTypes';
import { createNoFixedSymbols } from './fixedSymbols';

/**
 * Turns a list of individual die results, and any fixed symbols, into the final outcome of the
 * roll.
 */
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
  let lightSideCount = fixedSymbols.lightSide;
  let darkSideCount = fixedSymbols.darkSide;

  for (const { face } of dieRolls) {
    successTotal += face.success;
    failureTotal += face.failure;
    advantageTotal += face.advantage;
    threatTotal += face.threat;
    triumphCount += face.triumph;
    despairCount += face.despair;
    lightSideCount += face.lightSide;
    darkSideCount += face.darkSide;
  }

  // A triumph counts as a success and a despair counts as a failure.
  const netSuccessCount = successTotal + triumphCount - (failureTotal + despairCount);
  const netAdvantageCount = advantageTotal - threatTotal;

  // A roll of nothing but light and dark dice (and no symbols added by hand) has no outcome.
  const hasSymbolsAddedByHand =
    fixedSymbols.success +
      fixedSymbols.failure +
      fixedSymbols.advantage +
      fixedSymbols.threat +
      fixedSymbols.triumph +
      fixedSymbols.despair >
    0;
  const isOnlyLightAndDarkDice =
    dieRolls.length > 0 && dieRolls.every(({ dieKind }) => dieKind === 'force');
  const hasOutcome = !isOnlyLightAndDarkDice || hasSymbolsAddedByHand;

  return {
    netSuccessCount,
    netAdvantageCount,
    triumphCount,
    despairCount,
    lightSideCount,
    darkSideCount,
    hasOutcome,
    isSuccessful: netSuccessCount > 0,
  };
}
