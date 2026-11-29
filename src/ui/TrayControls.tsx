/**
 * The controls that sit over the dice tray while dice (or symbols added by hand) wait to be
 * rolled: the Roll button, or a hint asking for a die when only symbols were added, the cross
 * that clears the setup, and the list of added symbols. They are drawn in this order, one over
 * the other, against the tray (see tray.css and rollButton.css).
 *
 * This only draws. The page decides what pressing them does.
 */
import { hasFixedSymbols } from '../dice/fixedSymbols';
import type { DieFace } from '../dice/dieTypes';
import type { ChargePressHandlers } from '../dice3d/useChargeToThrow';
import { AddedSymbolsNote } from './AddedSymbolsNote';
import { RollArrowIcon } from './icons';

interface TrayControlsProps {
  /** True while the dice wait in the tray, before a roll has put dice or a result there. */
  isPreviewing: boolean;
  /** True while dice are being thrown. */
  isRolling: boolean;
  /** True while dice, or symbols added by hand, wait to be rolled (so the cross is shown). */
  isSetupWaiting: boolean;
  /** How many dice are in the pool. Symbols alone cannot be rolled. */
  totalDiceInPool: number;
  /** The symbols added by hand. */
  fixedSymbols: DieFace;
  /** When the Roll button was pressed, or null when it is not held. */
  chargeStartedAt: number | null;
  /** What pressing the Roll button does (the same as pressing anywhere on the tray). */
  pressHandlers: ChargePressHandlers;
  /** Called when the cross is pressed. */
  onClear: () => void;
}

export function TrayControls({
  isPreviewing,
  isRolling,
  isSetupWaiting,
  totalDiceInPool,
  fixedSymbols,
  chargeStartedAt,
  pressHandlers,
  onClear,
}: TrayControlsProps) {
  const hasAddedSymbols = hasFixedSymbols(fixedSymbols);

  return (
    <>
      {/* The Roll button floats over the dice waiting in the tray. */}
      {isPreviewing && totalDiceInPool > 0 && (
        <button
          type="button"
          className={
            chargeStartedAt === null
              ? 'roll-button tray-roll-button'
              : 'roll-button tray-roll-button tray-roll-button-charging'
          }
          {...pressHandlers}
          aria-label="Roll"
          title="Hold to throw harder"
        >
          {/* Only the arrow shows until the pointer is over the button, then "Roll" slides out. */}
          <span className="roll-button-label">Roll</span>
          <RollArrowIcon />
        </button>
      )}

      {/*
       * Symbols alone cannot be rolled, so where the Roll button will appear a hint asks for a
       * die.
       */}
      {isPreviewing && totalDiceInPool === 0 && hasAddedSymbols && (
        <p className="tray-hint">Add a die to roll</p>
      )}

      {/*
       * While the dice or added symbols wait, a cross clears them. It also lets touch screens
       * remove symbols, which have no right-click. Once the dice are thrown it goes away, and the
       * result has its own buttons.
       */}
      {isSetupWaiting && (
        <button
          type="button"
          className="clear-button"
          onClick={onClear}
          disabled={isRolling}
          aria-label="Clear dice"
          title="Clear"
        >
          ×
        </button>
      )}

      {/*
       * The symbols added by hand, under the cross. The result lists them once the dice are
       * thrown.
       */}
      {isSetupWaiting && hasAddedSymbols && <AddedSymbolsNote fixedSymbols={fixedSymbols} />}
    </>
  );
}
