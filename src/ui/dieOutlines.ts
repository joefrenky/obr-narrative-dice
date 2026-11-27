/** The flat outline of each kind of die, shared by the dice bar and the roll log. */
import type { DieKind } from '../dice/dieTypes';

/** The outline of each die shape, drawn in a 40 by 40 box. */
export const DIE_OUTLINES: Record<DieKind, string> = {
  boost: 'M9 4 H31 A5 5 0 0 1 36 9 V31 A5 5 0 0 1 31 36 H9 A5 5 0 0 1 4 31 V9 A5 5 0 0 1 9 4 Z',
  setback: 'M9 4 H31 A5 5 0 0 1 36 9 V31 A5 5 0 0 1 31 36 H9 A5 5 0 0 1 4 31 V9 A5 5 0 0 1 9 4 Z',
  ability: 'M20 2 L37 20 L20 38 L3 20 Z',
  difficulty: 'M20 2 L37 20 L20 38 L3 20 Z',
  proficiency: 'M20 2 L33 7 L38 20 L33 33 L20 38 L7 33 L2 20 L7 7 Z',
  challenge: 'M20 2 L33 7 L38 20 L33 33 L20 38 L7 33 L2 20 L7 7 Z',
  force: 'M20 2 L33 7 L38 20 L33 33 L20 38 L7 33 L2 20 L7 7 Z',
};
