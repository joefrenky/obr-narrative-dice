/**
 * The dice page: pick dice, hold Roll to charge and let go to throw, watch the 3D dice
 * tumble, and read the result over the tray.
 *
 * It runs inside Owlbear Rodeo as the extension popover (finished rolls are shared with
 * the room), and also on its own in a browser, which makes it easy to try out.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import type { DieHighlight } from './dice/describeResult';
import { createEmptyPool, DIE_KINDS_IN_ORDER } from './dice/dieFaces';
import type { DicePool, DieFace, DieKind, RollSummary, SingleDieRoll } from './dice/dieTypes';
import { changeFixedSymbol, createNoFixedSymbols, hasFixedSymbols } from './dice/fixedSymbols';
import { rollPoolAtRandom } from './dice/rollPoolAtRandom';
import { summarizeRoll } from './dice/summarizeRoll';
import { prepareDiceSounds, setDiceSoundOn } from './audio/diceSounds';
import { useStoredValue } from './storage/useStoredValue';
import { SOUND_ON_STORAGE_KEY } from './owlbear/pluginId';
import { createDiceThrow } from './dice3d/diceThrow';
import type { ThrownDieSpec } from './dice3d/diceThrow';
import { findDieHighlights } from './dice3d/findDieHighlights';
import { useChargeToThrow } from './dice3d/useChargeToThrow';
import { isWebGlAvailable } from './dice3d/webGlSupport';
import { AddedSymbolsNote } from './ui/AddedSymbolsNote';
import { DiceBar } from './ui/DiceBar';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { FixedSymbolsBar } from './ui/FixedSymbolsBar';
import { DifficultyChips } from './ui/DifficultyChips';
import { RollArrowIcon } from './ui/icons';
import { ResultDisplay } from './ui/ResultDisplay';
import { SidebarToggles } from './ui/SidebarToggles';
import { TooltipLayer } from './ui/TooltipLayer';
import { useFitWindowToHeight } from './owlbear/useFitWindowToHeight';
import { useOwlbearPlayer } from './owlbear/useOwlbearPlayer';
import { usePoolToLoad } from './owlbear/usePoolToLoad';
import { useShareRoll } from './owlbear/useShareRoll';
import './App.css';

/**
 * The 3D tray is loaded when the page first needs it, so the dice bar, the result and the rest of
 * the page do not wait for the 3D library (most of the extension's size).
 */
const DiceTray = lazy(() =>
  import('./dice3d/DiceTray').then((module) => ({ default: module.DiceTray })),
);

/** Shown in the tray while the 3D part loads, and when it is not available. */
const THREE_D_UNAVAILABLE_MESSAGE =
  "3D dice aren't available in this browser. You can still roll, and the result is shared as usual.";

/** The pool shown when the page first opens. */
const STARTING_POOL: DicePool = { ...createEmptyPool(), ability: 2, difficulty: 2 };

export function App() {
  // The dice you picked.
  const [pool, setPool] = useState<DicePool>(STARTING_POOL);
  // Symbols added by hand (such as an automatic advantage). They are for one roll: they stay
  // for a reroll and go when you change the setup after a roll or clear the pool.
  const [fixedSymbols, setFixedSymbols] = useState<DieFace>(createNoFixedSymbols);
  const [thrownDice, setThrownDice] = useState<ThrownDieSpec[]>([]);
  const [throwNumber, setThrowNumber] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  // The 3D tray needs WebGL. Without it, or if the tray crashes, dice are rolled without it.
  const [hasWebGl] = useState(isWebGlAvailable);
  const [didThreeDFail, setDidThreeDFail] = useState(false);
  const isThreeDOn = hasWebGl && !didThreeDFail;
  const [rolls, setRolls] = useState<SingleDieRoll[]>([]);
  const [summary, setSummary] = useState<RollSummary | null>(null);
  // Which settled dice stand out in the tray (blank ones fade, triumph and despair glow), by
  // die id.
  const [dieHighlights, setDieHighlights] = useState<Record<string, DieHighlight>>({});
  // Private rolls are only shown to you and are not sent to the other players.
  const [isRollPrivate, setIsRollPrivate] = useState(false);
  // The sound setting is saved, so it stays after the popover closes and the roll log can
  // follow it.
  const [isSoundOn, setIsSoundOn] = useStoredValue(SOUND_ON_STORAGE_KEY, true);
  // The sound code keeps its own copy of the setting, which has to follow this one.
  useEffect(() => setDiceSoundOn(isSoundOn), [isSoundOn]);
  // Who you are in Owlbear, and sending your finished rolls to everyone in the room.
  const { isInOwlbear, player } = useOwlbearPlayer();
  const shareRoll = useShareRoll(isInOwlbear);

  // Keeps the tray filling the Owlbear window by sizing the window's width to match its height.
  useFitWindowToHeight(isInOwlbear);

  // The reroll button on a log card: put that pool, and the symbols added to it, in the tray
  // without throwing it, so it can still be changed. A throw in progress is left alone.
  usePoolToLoad(isInOwlbear, ({ pool: requestedPool, fixedSymbols: requestedSymbols }) => {
    if (isRolling) return;
    setPool(requestedPool);
    setFixedSymbols(requestedSymbols);
    clearTray();
  });

  // Dice wait in the tray until a roll has put dice or a result there. A roll without the 3D
  // tray has a result but no thrown dice.
  const isPreviewing = thrownDice.length === 0 && summary === null;
  const totalDiceInPool = DIE_KINDS_IN_ORDER.reduce((total, dieKind) => total + pool[dieKind], 0);
  // Something waits to be rolled: dice, or symbols added by hand that still need a die.
  const isSetupWaiting = isPreviewing && (totalDiceInPool > 0 || hasFixedSymbols(fixedSymbols));

  // Holding the Roll button or the tray charges the throw, and letting go throws the dice.
  const { chargeStartedAt, pressHandlers } = useChargeToThrow({
    canCharge: !isRolling && totalDiceInPool > 0,
    // If the last result is still showing, bring the waiting dice back so they can shake.
    onChargeStart: () => {
      if (!isPreviewing) clearTray();
    },
    onThrow: rollPoolInTray,
  });

  /** Takes the dice and result out of the tray, so the dice you picked show as a preview again. */
  function clearTray() {
    setThrownDice([]);
    setRolls([]);
    setSummary(null);
    setDieHighlights({});
  }

  /** Hides or shows your next roll. Changing it clears the tray, like picking different dice does. */
  function toggleRollPrivate() {
    clearTray();
    setIsRollPrivate((wasPrivate) => !wasPrivate);
  }

  /** Turns the dice sounds on or off. */
  function toggleSound() {
    setIsSoundOn(!isSoundOn);
  }

  /** Empties the pool and the tray. */
  function clearEverything() {
    setPool(createEmptyPool());
    setFixedSymbols(createNoFixedSymbols());
    clearTray();
  }

  /**
   * Called when you start changing the setup after a roll. The symbols added by hand belong to
   * one roll, so they are dropped along with the result. Until then they stay, which is what
   * lets you roll the same thing again.
   */
  function startNewSetup() {
    if (!isPreviewing) setFixedSymbols(createNoFixedSymbols());
    clearTray();
  }

  /** Adds or removes one die of the given kind, never going below zero. */
  function changeDieCount(dieKind: DieKind, change: number) {
    startNewSetup();
    setPool((currentPool) => ({
      ...currentPool,
      [dieKind]: Math.max(0, currentPool[dieKind] + change),
    }));
  }

  /** Adds or removes one fixed symbol, like changeDieCount does for the dice. */
  function changeFixedSymbolCount(symbol: keyof DieFace, change: number) {
    startNewSetup();
    setFixedSymbols((currentSymbols) => changeFixedSymbol(currentSymbols, symbol, change));
  }

  /** The 3D tray could not be drawn or crashed: carry on without it. */
  function switchToRollingWithoutThreeD() {
    setDidThreeDFail(true);
    setIsRolling(false);
    clearTray();
  }

  /** Throws a pool into the tray: the pool you picked, unless another one is given. */
  function rollPoolInTray(speedMultiplier = 1, poolToRoll: DicePool = pool) {
    // Browsers only allow sound after a tap, so the audio is made ready here.
    prepareDiceSounds();
    // Without the 3D tray every die just lands on a random face, and the result shows at once.
    if (!isThreeDOn) {
      finishRoll(rollPoolAtRandom(poolToRoll), {});
      return;
    }
    const nextThrowNumber = throwNumber + 1;
    setThrowNumber(nextThrowNumber);
    setSummary(null);
    setRolls([]);
    setDieHighlights({});
    setIsRolling(true);
    setThrownDice(createDiceThrow(poolToRoll, nextThrowNumber, Math.random, speedMultiplier));
  }

  /** Called when every die has stopped. Adds up the result. */
  function showResult(settledRolls: SingleDieRoll[]) {
    finishRoll(settledRolls, findDieHighlights(settledRolls, thrownDice));
  }

  /** Shows the result of a roll and shares it with the room, whichever way the dice were rolled. */
  function finishRoll(settledRolls: SingleDieRoll[], highlights: Record<string, DieHighlight>) {
    setRolls(settledRolls);
    setSummary(summarizeRoll(settledRolls, fixedSymbols));
    setDieHighlights(highlights);
    setIsRolling(false);
    // A private roll goes only to your own log. Everyone else never receives it.
    shareRoll(player, settledRolls, fixedSymbols, isRollPrivate ? 'private' : 'everyone');
  }

  return (
    <main className="page">
      <TooltipLayer />
      <div className="tray-row">
        <DiceBar
          pool={pool}
          disabled={isRolling}
          onAddDie={(dieKind) => changeDieCount(dieKind, 1)}
          onRemoveDie={(dieKind) => changeDieCount(dieKind, -1)}
        >
          <FixedSymbolsBar
            fixedSymbols={fixedSymbols}
            disabled={isRolling}
            onChange={changeFixedSymbolCount}
          />
          <SidebarToggles
            isRollPrivate={isRollPrivate}
            isSoundOn={isSoundOn}
            disabled={isRolling}
            onToggleRollPrivate={toggleRollPrivate}
            onToggleSound={toggleSound}
          />
        </DiceBar>

        <div className="tray-column">
          {/* The difficulty chips have their own panel above the tray, so the tray never goes under them. */}
          <div className="chips-panel">
            <DifficultyChips
              currentDifficultyDiceCount={pool.difficulty}
              disabled={isRolling}
              onChoose={(difficultyDiceCount) => {
                startNewSetup();
                setPool((currentPool) => ({ ...currentPool, difficulty: difficultyDiceCount }));
              }}
            />
          </div>

          <section className="tray" aria-label="Dice tray">
            {isThreeDOn ? (
              <ErrorBoundary fallback={null} onError={switchToRollingWithoutThreeD}>
                <Suspense fallback={<p className="tray-message">Loading dice…</p>}>
                  <DiceTray
                    previewPool={isPreviewing ? pool : createEmptyPool()}
                    chargeStartedAt={chargeStartedAt}
                    thrownDice={thrownDice}
                    dieHighlights={dieHighlights}
                    onAllDiceSettled={showResult}
                  />
                </Suspense>
              </ErrorBoundary>
            ) : (
              <p className="tray-message">{THREE_D_UNAVAILABLE_MESSAGE}</p>
            )}

            {/* The shade only shows while dice or added symbols wait to be rolled. */}
            <div className={isSetupWaiting ? 'tray-shade' : 'tray-shade tray-shade-hidden'} />

            {/* Press anywhere on the tray to start charging, and let go to throw. Hold longer to throw harder. */}
            <button
              type="button"
              className="tray-tap-area"
              {...pressHandlers}
              disabled={isRolling || totalDiceInPool === 0}
              aria-label="Roll dice"
            />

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

            {/* Symbols alone cannot be rolled, so where the Roll button will appear a hint asks for a die. */}
            {isPreviewing && totalDiceInPool === 0 && hasFixedSymbols(fixedSymbols) && (
              <p className="tray-hint">Add a die to roll</p>
            )}

            {/* While the dice or added symbols wait, a cross clears them. It also lets touch screens remove symbols, which have no right-click. Once the dice are thrown it goes away, and the result has its own buttons. */}
            {isSetupWaiting && (
              <button
                type="button"
                className="clear-button"
                onClick={clearEverything}
                disabled={isRolling}
                aria-label="Clear dice"
                title="Clear"
              >
                ×
              </button>
            )}

            {/* The symbols added by hand, under the cross. The result lists them once the dice are thrown. */}
            {isSetupWaiting && hasFixedSymbols(fixedSymbols) && (
              <AddedSymbolsNote fixedSymbols={fixedSymbols} />
            )}

            {/* The result sits at the top of the tray, over the dice. */}
            {summary && (
              <ResultDisplay
                summary={summary}
                rolls={rolls}
                fixedSymbols={fixedSymbols}
                isPrivate={isRollPrivate}
                onRollAgain={() => rollPoolInTray(1)}
                onClose={clearEverything}
              />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
