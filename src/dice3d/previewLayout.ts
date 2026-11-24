/**
 * Decides where the preview dice sit in the tray before a roll. As soon as
 * you pick a die it shows up in the tray, so you can see your pool.
 *
 * The dice are laid out in a tidy grid in the middle of the tray. Each die
 * has a fixed turn that depends only on its slot, so it does not change
 * every time you add another die.
 */
import { DIE_KINDS_IN_ORDER } from '../dice/dieFaces';
import type { DicePool, DieKind } from '../dice/dieTypes';
import { createSeededRandomNumberGenerator } from '../dice/seededRandom';
import type { ThreeNumbers } from './diceThrow';

/** A preview die: what kind it is, where it sits and how it is turned. */
export interface PreviewDieSpec {
  /** A name that stays the same for the same die while you add and remove others. */
  id: string;
  dieKind: DieKind;
  position: ThreeNumbers;
  /** How the die is turned, as three turn angles in radians. */
  rotation: ThreeNumbers;
}

/** Small pools are laid out three to a row, bigger pools four to a row so they still fit. */
const MAX_DICE_FOR_THREE_PER_ROW = 9;

/** The gap between the centers of neighboring dice in a row and between rows. */
const SPACING_FOR_THREE_PER_ROW = 0.26;
const SPACING_FOR_FOUR_PER_ROW = 0.21;

/** How high a preview die's center sits, so it rests on the tray floor. */
const PREVIEW_HEIGHT = 0.12;

/** Makes up the preview dice for every die in the pool. */
export function createPreviewDice(pool: DicePool): PreviewDieSpec[] {
  const dieKindsInPool: { dieKind: DieKind; dieNumber: number }[] = [];
  for (const dieKind of DIE_KINDS_IN_ORDER) {
    for (let dieNumber = 0; dieNumber < pool[dieKind]; dieNumber++) {
      dieKindsInPool.push({ dieKind, dieNumber });
    }
  }

  const totalDice = dieKindsInPool.length;
  const diceInRow = totalDice <= MAX_DICE_FOR_THREE_PER_ROW ? 3 : 4;
  const spacing = diceInRow === 3 ? SPACING_FOR_THREE_PER_ROW : SPACING_FOR_FOUR_PER_ROW;
  const rowCount = Math.ceil(totalDice / diceInRow);

  return dieKindsInPool.map(({ dieKind, dieNumber }, slot) => {
    const rowNumber = Math.floor(slot / diceInRow);
    const positionInRow = slot % diceInRow;
    // The last row may have fewer dice. Center it by using its own width.
    const diceInThisRow =
      rowNumber === rowCount - 1 ? totalDice - rowNumber * diceInRow : diceInRow;

    const randomNumberGenerator = createSeededRandomNumberGenerator(slot + 1);
    return {
      id: `${dieKind}-${dieNumber}`,
      dieKind,
      position: [
        (positionInRow - (diceInThisRow - 1) / 2) * spacing,
        PREVIEW_HEIGHT,
        (rowNumber - (rowCount - 1) / 2) * spacing,
      ],
      rotation: [
        randomNumberGenerator() * Math.PI * 2,
        randomNumberGenerator() * Math.PI * 2,
        randomNumberGenerator() * Math.PI * 2,
      ],
    };
  });
}
