/**
 * Shared types for the narrative dice.
 *
 * Nothing in this file does any work. It only describes the shape of the data
 * (dice, faces, pools and roll results) that the other dice files pass around.
 */

/** The six kinds of narrative die. */
export type DieKind = 'boost' | 'setback' | 'ability' | 'difficulty' | 'proficiency' | 'challenge';

/**
 * The symbols printed on one face of a die.
 *
 * Each number says how many of that symbol the face shows. A blank face has
 * every number set to zero. These are the raw symbols as printed: a triumph
 * face shows one triumph symbol, and the extra success that a triumph counts
 * as is added later, when the roll is summarized.
 */
export interface DieFace {
  success: number;
  failure: number;
  advantage: number;
  threat: number;
  triumph: number;
  despair: number;
}

/** How many dice of each kind are in a pool. */
export type DicePool = Record<DieKind, number>;

/** The result of rolling one single die. */
export interface SingleDieRoll {
  /** Which kind of die was rolled. */
  dieKind: DieKind;
  /** Position of the face that landed up, counted from 0, in the die's face list. */
  faceIndex: number;
  /** The symbols on that face. */
  face: DieFace;
}

/**
 * A function that returns a random number from 0 up to (but not including) 1,
 * just like Math.random. Rolling code takes one of these so that tests can
 * give it predictable numbers.
 */
export type RandomNumberGenerator = () => number;

/** The final outcome of a roll after successes and failures, and advantages and threats, cancel out. */
export interface RollSummary {
  /** Successes minus failures. A triumph counts as a success and a despair as a failure. Can be negative. */
  netSuccessCount: number;
  /** Advantages minus threats. Can be negative, which means net threat. */
  netAdvantageCount: number;
  /** Number of triumph symbols rolled. Triumphs never cancel despairs. */
  triumphCount: number;
  /** Number of despair symbols rolled. Despairs never cancel triumphs. */
  despairCount: number;
  /** True when there is at least one net success. A tie counts as a failure. */
  isSuccessful: boolean;
}
