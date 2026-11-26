/**
 * The dice page: pick dice, hold Roll to charge and let go to throw, watch the 3D dice
 * tumble, and read the result over the tray.
 *
 * It runs inside Owlbear Rodeo as the extension popover (finished rolls are shared with
 * the room), and also on its own in a browser, which makes it easy to try out.
 */
import { useEffect, useState } from 'react';
import { classifyDieFace } from './dice/describeResult';
import type { DieHighlight } from './dice/describeResult';
import { createEmptyPool, DIE_KINDS_IN_ORDER } from './dice/dieFaces';
import type { DicePool, DieFace, DieKind, RollSummary, SingleDieRoll } from './dice/dieTypes';
import { changeFixedSymbol, createNoFixedSymbols } from './dice/fixedSymbols';
import { summarizeRoll } from './dice/summarizeRoll';
import { prepareDiceSounds, setDiceSoundOn } from './audio/diceSounds';
import { useStoredValue } from './log/useStoredValue';
import { SOUND_ON_STORAGE_KEY } from './owlbear/pluginId';
import { createDiceThrow } from './dice3d/diceThrow';
import type { ThrownDieSpec } from './dice3d/diceThrow';
import { DiceTray } from './dice3d/DiceTray';
import { useChargeToThrow } from './dice3d/useChargeToThrow';
import { DiceBar } from './ui/DiceBar';
import { FixedSymbolsBar } from './ui/FixedSymbolsBar';
import { DifficultyChips } from './ui/DifficultyChips';
import { RollArrowIcon } from './ui/icons';
import { ResultDisplay } from './ui/ResultDisplay';
import { SidebarToggles } from './ui/SidebarToggles';
import { useFitWindowToHeight } from './owlbear/useFitWindowToHeight';
import { useIsGameMaster } from './owlbear/useIsGameMaster';
import { useOwlbearPlayer } from './owlbear/useOwlbearPlayer';
import { usePoolToLoad } from './owlbear/usePoolToLoad';
import { useShareRoll } from './owlbear/useShareRoll';
import './App.css';

/** The pool shown when the page first opens. */
const STARTING_POOL: DicePool = { ...createEmptyPool(), ability: 2, difficulty: 2 };

export function App() {
  // The dice you picked.
  const [pool, setPool] = useState<DicePool>(STARTING_POOL);
  // Symbols added by hand (such as an automatic advantage). They are for one roll: they stay for a reroll and go when you change the setup after a roll or clear the pool.
  const [fixedSymbols, setFixedSymbols] = useState<DieFace>(createNoFixedSymbols);
  const [thrownDice, setThrownDice] = useState<ThrownDieSpec[]>([]);
  const [throwNumber, setThrowNumber] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [rolls, setRolls] = useState<SingleDieRoll[]>([]);
  const [summary, setSummary] = useState<RollSummary | null>(null);
  // Which settled dice stand out in the tray (blank ones fade, triumph and despair glow), by die id.
  const [dieHighlights, setDieHighlights] = useState<Record<string, DieHighlight>>({});
  // Hidden rolls are only shown to you and are not sent to the other players.
  const [isRollHidden, setIsRollHidden] = useState(false);
  // The sound setting is saved, so it stays after the popover closes and the roll log can follow it.
  const [isSoundOn, setIsSoundOn] = useStoredValue(SOUND_ON_STORAGE_KEY, true);
  // The sound code keeps its own copy of the setting, which has to follow this one.
  useEffect(() => setDiceSoundOn(isSoundOn), [isSoundOn]);
  // Who you are in Owlbear, and sending your finished rolls to everyone in the room.
  const { isInOwlbear, player } = useOwlbearPlayer();
  const shareRoll = useShareRoll(isInOwlbear);
  const isGameMaster = useIsGameMaster(isInOwlbear);

  // Keeps the tray filling the Owlbear window by sizing the window's width to match its height.
  useFitWindowToHeight(isInOwlbear);

  // The reroll button on a log card: put that pool, and the symbols added to it, in the tray without throwing it, so it can
  // still be changed. A throw in progress is left alone.
  usePoolToLoad(isInOwlbear, ({ pool: requestedPool, fixedSymbols: requestedSymbols }) => {
    if (isRolling) return;
    setPool(requestedPool);
    setFixedSymbols(requestedSymbols);
    clearTray();
  });

  const isPreviewing = thrownDice.length === 0;
  const totalDiceInPool = DIE_KINDS_IN_ORDER.reduce((total, dieKind) => total + pool[dieKind], 0);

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
  function toggleRollHidden() {
    clearTray();
    setIsRollHidden((wasHidden) => !wasHidden);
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

  /** Throws a pool into the tray: the pool you picked, unless another one is given. */
  function rollPoolInTray(speedMultiplier = 1, poolToRoll: DicePool = pool) {
    // Browsers only allow sound after a tap, so the audio is made ready here.
    prepareDiceSounds();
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
    setRolls(settledRolls);
    setSummary(summarizeRoll(settledRolls, fixedSymbols));
    // The results come back in the same order the dice were thrown.
    const highlights: Record<string, DieHighlight> = {};
    settledRolls.forEach((roll, rollNumber) => {
      const thrownDie = thrownDice[rollNumber];
      const highlight = classifyDieFace(roll.face);
      if (thrownDie && highlight) highlights[thrownDie.id] = highlight;
    });
    setDieHighlights(highlights);
    setIsRolling(false);
    // A hidden roll is not sent to the other players. A GM's still shows in the GM's own log.
    if (!isRollHidden) shareRoll(player, settledRolls, fixedSymbols, 'everyone');
    else if (isGameMaster) shareRoll(player, settledRolls, fixedSymbols, 'gm-only');
  }

  return (
    <main className="page">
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
            isRollHidden={isRollHidden}
            isSoundOn={isSoundOn}
            disabled={isRolling}
            onToggleRollHidden={toggleRollHidden}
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
            <DiceTray
              previewPool={isPreviewing ? pool : createEmptyPool()}
              chargeStartedAt={chargeStartedAt}
              thrownDice={thrownDice}
              dieHighlights={dieHighlights}
              onAllDiceSettled={showResult}
            />

            {/* The shade only shows while at least one die waits to be rolled. */}
            <div
              className={
                isPreviewing && totalDiceInPool > 0 ? 'tray-shade' : 'tray-shade tray-shade-hidden'
              }
            />

            {/* Press anywhere on the tray to start charging, and let go to throw. Hold longer to throw harder. */}
            <button
              type="button"
              className="tray-tap-area"
              {...pressHandlers}
              disabled={isRolling || totalDiceInPool === 0}
              aria-label="Roll dice"
              title="Hold to throw harder"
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

            {/* While the dice wait, a cross clears the pool. Once they are thrown it goes away, and the result has its own buttons. */}
            {isPreviewing && totalDiceInPool > 0 && (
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

            {/* The result sits at the top of the tray, over the dice. */}
            {summary && (
              <ResultDisplay
                summary={summary}
                rolls={rolls}
                fixedSymbols={fixedSymbols}
                isHidden={isRollHidden}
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
