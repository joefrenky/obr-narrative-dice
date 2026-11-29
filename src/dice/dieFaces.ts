/**
 * The faces of each narrative die.
 *
 * To change what is printed on a die, edit the lists below. The order of the
 * faces does not affect the odds, but the 3D dice will later use the same
 * order to know which face is which, so keep it stable once the dice are drawn.
 */
import type { DieFace, DieKind } from './dieTypes';

/**
 * Builds a face from just the symbols it shows. Any symbol left out is zero,
 * so `makeFace({ success: 1, advantage: 1 })` is a "success + advantage" face.
 */
function makeFace(symbols: Partial<DieFace> = {}): DieFace {
  return {
    success: 0,
    failure: 0,
    advantage: 0,
    threat: 0,
    triumph: 0,
    despair: 0,
    lightSide: 0,
    darkSide: 0,
    ...symbols,
  };
}

// Shorthand for the faces used most often below.
const blank = makeFace();
const success = makeFace({ success: 1 });
const twoSuccesses = makeFace({ success: 2 });
const advantage = makeFace({ advantage: 1 });
const twoAdvantages = makeFace({ advantage: 2 });
const successAndAdvantage = makeFace({ success: 1, advantage: 1 });
const failure = makeFace({ failure: 1 });
const twoFailures = makeFace({ failure: 2 });
const threat = makeFace({ threat: 1 });
const twoThreats = makeFace({ threat: 2 });
const failureAndThreat = makeFace({ failure: 1, threat: 1 });
const darkSide = makeFace({ darkSide: 1 });
const twoDarkSides = makeFace({ darkSide: 2 });
const lightSide = makeFace({ lightSide: 1 });
const twoLightSides = makeFace({ lightSide: 2 });

/** Faces for every kind of die, listed in the order they are defined. */
export const DIE_FACES: Record<DieKind, readonly DieFace[]> = {
  // Boost (blue, six sides): helpful, but weak.
  boost: [blank, blank, success, successAndAdvantage, twoAdvantages, advantage],

  // Setback (black, six sides): a small hindrance.
  setback: [blank, blank, failure, failure, threat, threat],

  // Ability (green, eight sides): the standard positive die.
  ability: [
    blank,
    success,
    success,
    twoSuccesses,
    advantage,
    advantage,
    successAndAdvantage,
    twoAdvantages,
  ],

  // Difficulty (purple, eight sides): the standard negative die.
  difficulty: [blank, failure, twoFailures, threat, threat, threat, twoThreats, failureAndThreat],

  // Proficiency (yellow, twelve sides): a stronger ability die, with a triumph face.
  proficiency: [
    blank,
    success,
    success,
    twoSuccesses,
    twoSuccesses,
    advantage,
    successAndAdvantage,
    successAndAdvantage,
    successAndAdvantage,
    twoAdvantages,
    twoAdvantages,
    makeFace({ triumph: 1 }),
  ],

  // Challenge (red, twelve sides): a stronger difficulty die, with a despair face.
  challenge: [
    blank,
    failure,
    failure,
    twoFailures,
    twoFailures,
    threat,
    threat,
    failureAndThreat,
    failureAndThreat,
    twoThreats,
    twoThreats,
    makeFace({ despair: 1 }),
  ],

  // Light and dark (twelve sides): shows pips only, six faces with one dark, one with two
  // dark, two with one light and three with two light. It is not part of success or failure.
  force: [
    darkSide,
    darkSide,
    darkSide,
    darkSide,
    darkSide,
    darkSide,
    twoDarkSides,
    lightSide,
    lightSide,
    twoLightSides,
    twoLightSides,
    twoLightSides,
  ],
};

/**
 * The order dice are shown and rolled in: helpful dice first, then the negative ones, then light
 * and dark.
 */
export const DIE_KINDS_IN_ORDER: readonly DieKind[] = [
  'proficiency',
  'ability',
  'boost',
  'challenge',
  'difficulty',
  'setback',
  'force',
];

/** Creates a pool with no dice in it. */
export function createEmptyPool(): Record<DieKind, number> {
  return {
    boost: 0,
    setback: 0,
    ability: 0,
    difficulty: 0,
    proficiency: 0,
    challenge: 0,
    force: 0,
  };
}
