/**
 * A row of difficulty buttons. Each one shows the difficulty dice it adds
 * (none for Simple, up to five for Formidable) instead of a name, so the row
 * stays narrow. Tapping one sets the number of difficulty dice. The chip that
 * matches the current count is highlighted. The name is in the hover text.
 */
import { DIFFICULTY_PRESETS } from '../dice/difficultyPresets';
import { DieIcon } from './DieIcon';

interface DifficultyChipsProps {
  /** How many difficulty dice are in the pool right now. */
  currentDifficultyDiceCount: number;
  /** Called with the new number of difficulty dice. */
  onChoose: (difficultyDiceCount: number) => void;
  disabled: boolean;
}

export function DifficultyChips({
  currentDifficultyDiceCount,
  onChoose,
  disabled,
}: DifficultyChipsProps) {
  return (
    <div className="difficulty-chips" role="group" aria-label="Difficulty">
      {DIFFICULTY_PRESETS.map((preset) => (
        <button
          key={preset.label}
          type="button"
          className="chip"
          title={preset.label}
          aria-label={`${preset.label} (${preset.difficultyDiceCount} difficulty dice)`}
          aria-pressed={preset.difficultyDiceCount === currentDifficultyDiceCount}
          disabled={disabled}
          onClick={() => onChoose(preset.difficultyDiceCount)}
        >
          {preset.difficultyDiceCount === 0 ? (
            // Simple has no dice, so show a zero.
            <span className="chip-zero">0</span>
          ) : (
            Array.from({ length: preset.difficultyDiceCount }, (_unused, diceNumber) => (
              <DieIcon key={diceNumber} dieKind="difficulty" />
            ))
          )}
        </button>
      ))}
    </div>
  );
}
