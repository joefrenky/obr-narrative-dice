/** Works out which settled dice stand out in the tray. */
import { classifyDieFace } from '../dice/describeResult';
import type { DieHighlight } from '../dice/describeResult';
import type { SingleDieRoll } from '../dice/dieTypes';
import type { ThrownDieSpec } from './diceThrow';

/**
 * Blank dice fade, and triumph and despair dice glow. The results come back in the same order
 * the dice were thrown, so each roll belongs to the thrown die at the same position.
 * The answer is keyed by die id, and dice with nothing special are left out.
 */
export function findDieHighlights(
  settledRolls: SingleDieRoll[],
  thrownDice: ThrownDieSpec[],
): Record<string, DieHighlight> {
  const highlights: Record<string, DieHighlight> = {};
  settledRolls.forEach((roll, rollNumber) => {
    const thrownDie = thrownDice[rollNumber];
    const highlight = classifyDieFace(roll.face);
    if (thrownDie && highlight) highlights[thrownDie.id] = highlight;
  });
  return highlights;
}
