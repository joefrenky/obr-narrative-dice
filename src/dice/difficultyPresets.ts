/**
 * The standard difficulty levels, and how many difficulty (purple) dice each one uses.
 */

interface DifficultyPreset {
  /** The name of the level. */
  label: string;
  /** How many difficulty dice the level uses. */
  difficultyDiceCount: number;
}

/** The levels, from the easiest to the hardest. */
export const DIFFICULTY_PRESETS: readonly DifficultyPreset[] = [
  { label: 'Simple', difficultyDiceCount: 0 },
  { label: 'Easy', difficultyDiceCount: 1 },
  { label: 'Average', difficultyDiceCount: 2 },
  { label: 'Hard', difficultyDiceCount: 3 },
  { label: 'Daunting', difficultyDiceCount: 4 },
  { label: 'Formidable', difficultyDiceCount: 5 },
];
