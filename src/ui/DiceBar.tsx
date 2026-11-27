/**
 * The bar down the left side of the tray. Each die is a button: tap it to add
 * one to the pool (a count badge shows how many), right-click it to remove one.
 */
import type { ReactNode } from 'react';
import type { DicePool, DieKind } from '../dice/dieTypes';
import { DIE_APPEARANCE } from '../dice3d/dieAppearance';
import { DieIcon } from './DieIcon';

/** The dice shown in the bar, in three groups with a gap between them. */
const HELPFUL_DICE: readonly DieKind[] = ['proficiency', 'ability', 'boost'];
const OPPOSING_DICE: readonly DieKind[] = ['challenge', 'difficulty', 'setback'];
const LIGHT_AND_DARK_DICE: readonly DieKind[] = ['force'];

interface DiceBarProps {
  pool: DicePool;
  disabled: boolean;
  onAddDie: (dieKind: DieKind) => void;
  onRemoveDie: (dieKind: DieKind) => void;
  /** Extra controls shown under the dice. */
  children?: ReactNode;
}

export function DiceBar({ pool, disabled, onAddDie, onRemoveDie, children }: DiceBarProps) {
  /** Draws one die's button. */
  function renderDieButton(dieKind: DieKind) {
    const label = DIE_APPEARANCE[dieKind].label;

    return (
      <button
        key={dieKind}
        type="button"
        className="die-button"
        title={`${label} (right-click to remove one)`}
        disabled={disabled}
        onClick={() => onAddDie(dieKind)}
        // Right-click removes a die.
        onContextMenu={(event) => {
          event.preventDefault();
          onRemoveDie(dieKind);
        }}
        aria-label={`Add one ${label} die`}
      >
        <DieIcon dieKind={dieKind} />
        {pool[dieKind] > 0 && <span className="count-badge">{pool[dieKind]}</span>}
      </button>
    );
  }

  return (
    <div className="dice-bar" role="group" aria-label="Dice">
      <div className="dice-bar-group">{HELPFUL_DICE.map(renderDieButton)}</div>
      <div className="dice-bar-group">{OPPOSING_DICE.map(renderDieButton)}</div>
      <div className="dice-bar-group">{LIGHT_AND_DARK_DICE.map(renderDieButton)}</div>
      {children}
    </div>
  );
}
