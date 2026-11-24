/**
 * The standalone dice page: build a pool, press Roll, watch the 3D dice
 * tumble, and read the result below.
 *
 * This page also runs outside Owlbear Rodeo, which makes it easy to try out.
 * The Owlbear parts (shared log, GM tools, and so on) will be added later.
 */
import { useEffect, useRef, useState } from 'react';
import { createEmptyPool, DIE_KINDS_IN_ORDER } from './dice/dieFaces';
import type { DicePool, DieKind, RollSummary, SingleDieRoll } from './dice/dieTypes';
import { formatFace } from './dice/formatFace';
import { describePool } from './dice/formatPool';
import { summarizeRoll } from './dice/summarizeRoll';
import { DIE_APPEARANCE } from './dice3d/dieAppearance';
import {
  prepareDiceSounds,
  setDiceSoundOn,
  startShakeSound,
  stopShakeSound,
  updateShakeSound,
} from './audio/diceSounds';
import {
  calculateChargeAmount,
  calculateThrowSpeedMultiplier,
  SHAKE_SOUND_DELAY_SECONDS,
} from './dice3d/charge';
import { createDiceThrow } from './dice3d/diceThrow';
import type { ThrownDieSpec } from './dice3d/diceThrow';
import { DiceTray } from './dice3d/DiceTray';
import { DiceBar } from './ui/DiceBar';
import { DifficultyChips } from './ui/DifficultyChips';
import { ResultBar } from './ui/ResultBar';
import { SidebarToggles } from './ui/SidebarToggles';
import './App.css';

/** The pool shown when the page first opens. */
const STARTING_POOL: DicePool = { ...createEmptyPool(), ability: 2, difficulty: 2 };

/** Picks the singular or plural form of a word to match a count. */
function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

/**
 * Describes a net result in plain words, for example "2 net successes" or "1 net threat".
 * A net count of zero means the two sides cancelled out completely.
 */
function describeNet(
  netCount: number,
  positive: { singular: string; plural: string },
  negative: { singular: string; plural: string },
): string {
  if (netCount === 0) return `no net ${positive.plural} or ${negative.plural}`;
  const count = Math.abs(netCount);
  const words = netCount > 0 ? positive : negative;
  return `${count} net ${pluralize(count, words.singular, words.plural)}`;
}

const SUCCESS_WORDS = { singular: 'success', plural: 'successes' };
const FAILURE_WORDS = { singular: 'failure', plural: 'failures' };
const ADVANTAGE_WORDS = { singular: 'advantage', plural: 'advantages' };
const THREAT_WORDS = { singular: 'threat', plural: 'threats' };

export function App() {
  // The dice you picked.
  const [pool, setPool] = useState<DicePool>(STARTING_POOL);
  const [thrownDice, setThrownDice] = useState<ThrownDieSpec[]>([]);
  const [throwNumber, setThrowNumber] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [rolls, setRolls] = useState<SingleDieRoll[]>([]);
  const [summary, setSummary] = useState<RollSummary | null>(null);
  // Hidden rolls are only shown to you. (Sharing rolls with other players comes later.)
  const [isRollHidden, setIsRollHidden] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  // While the Roll button is held down, this is when it was pressed (from performance.now()).
  const [chargeStartedAt, setChargeStartedAt] = useState<number | null>(null);
  // The same value, for the handlers that must see it right away. Also the timers for the shake sound.
  const chargeStartedAtRef = useRef<number | null>(null);
  const shakeSoundTimers = useRef<{ start: number; update: number } | null>(null);

  const isPreviewing = thrownDice.length === 0;
  const totalDiceInPool = DIE_KINDS_IN_ORDER.reduce((total, dieKind) => total + pool[dieKind], 0);

  /** Takes the dice and result out of the tray, so the dice you picked show as a preview again. */
  function clearTray() {
    setThrownDice([]);
    setRolls([]);
    setSummary(null);
  }

  /** Hides or shows your next roll. Changing it clears the tray, like picking different dice does. */
  function toggleRollHidden() {
    clearTray();
    setIsRollHidden((wasHidden) => !wasHidden);
  }

  /** Turns the dice sounds on or off. */
  function toggleSound() {
    const turnOn = !isSoundOn;
    setIsSoundOn(turnOn);
    setDiceSoundOn(turnOn);
  }

  /** Empties the pool and the tray. */
  function clearEverything() {
    setPool(createEmptyPool());
    clearTray();
  }

  /** Adds or removes one die of the given kind, never going below zero. */
  function changeDieCount(dieKind: DieKind, change: number) {
    clearTray();
    setPool((currentPool) => ({
      ...currentPool,
      [dieKind]: Math.max(0, currentPool[dieKind] + change),
    }));
  }

  /** Stops the shake sound and forgets that the button was held. */
  function stopCharging() {
    chargeStartedAtRef.current = null;
    setChargeStartedAt(null);
    if (shakeSoundTimers.current) {
      window.clearTimeout(shakeSoundTimers.current.start);
      window.clearInterval(shakeSoundTimers.current.update);
      shakeSoundTimers.current = null;
    }
    stopShakeSound();
  }

  /** The Roll button or the tray was pressed down: the dice start to shake and the throw charges up. */
  function startCharging() {
    if (isRolling || totalDiceInPool === 0 || chargeStartedAtRef.current !== null) return;
    // Browsers only allow sound after a tap, so the audio is made ready here.
    prepareDiceSounds();
    // If the last result is still showing, bring the waiting dice back so they can shake.
    if (!isPreviewing) clearTray();

    const pressedAt = performance.now();
    chargeStartedAtRef.current = pressedAt;
    setChargeStartedAt(pressedAt);

    // A quick tap stays quiet. The shake sound only starts after a short hold.
    const startTimer = window.setTimeout(startShakeSound, SHAKE_SOUND_DELAY_SECONDS * 1000);
    const updateTimer = window.setInterval(() => {
      updateShakeSound(calculateChargeAmount((performance.now() - pressedAt) / 1000));
    }, 50);
    shakeSoundTimers.current = { start: startTimer, update: updateTimer };
  }

  /** The button was let go: throw the dice, as hard as the button was held. */
  function releaseCharge(event: React.PointerEvent) {
    const pressedAt = chargeStartedAtRef.current;
    if (pressedAt === null) return;
    // The event's time is measured the same way as performance.now().
    const heldSeconds = (event.timeStamp - pressedAt) / 1000;
    stopCharging();
    rollPoolInTray(calculateThrowSpeedMultiplier(heldSeconds));
  }

  /** Pressing with the keyboard (Enter or Space) rolls at normal speed. Mouse and touch are handled by holding. */
  function rollFromKeyboard(event: React.MouseEvent) {
    if (event.detail === 0) rollPoolInTray(1);
  }

  // Letting go anywhere else (or the touch being taken over, for example by scrolling) cancels the throw.
  useEffect(() => {
    window.addEventListener('pointerup', stopCharging);
    window.addEventListener('pointercancel', stopCharging);
    return () => {
      window.removeEventListener('pointerup', stopCharging);
      window.removeEventListener('pointercancel', stopCharging);
      stopCharging();
    };
    // stopCharging only uses refs and setters, so it does not need to be listed.
  }, []);

  /** Throws the final pool into the tray. */
  function rollPoolInTray(speedMultiplier = 1) {
    // Browsers only allow sound after a tap, so the audio is made ready here.
    prepareDiceSounds();
    const nextThrowNumber = throwNumber + 1;
    setThrowNumber(nextThrowNumber);
    setSummary(null);
    setRolls([]);
    setIsRolling(true);
    setThrownDice(createDiceThrow(pool, nextThrowNumber, Math.random, speedMultiplier));
  }

  /** Called when every die has stopped. Adds up the result. */
  function showResult(settledRolls: SingleDieRoll[]) {
    setRolls(settledRolls);
    setSummary(summarizeRoll(settledRolls));
    setIsRolling(false);
  }

  return (
    <main className="page">
      <DifficultyChips
        currentDifficultyDiceCount={pool.difficulty}
        disabled={isRolling}
        onChoose={(difficultyDiceCount) => {
          clearTray();
          setPool((currentPool) => ({ ...currentPool, difficulty: difficultyDiceCount }));
        }}
      />

      <div className="tray-row">
        <DiceBar
          pool={pool}
          disabled={isRolling}
          onAddDie={(dieKind) => changeDieCount(dieKind, 1)}
          onRemoveDie={(dieKind) => changeDieCount(dieKind, -1)}
        >
          <SidebarToggles
            isRollHidden={isRollHidden}
            isSoundOn={isSoundOn}
            disabled={isRolling}
            onToggleRollHidden={toggleRollHidden}
            onToggleSound={toggleSound}
          />
        </DiceBar>

        <section className="tray" aria-label="Dice tray">
          <DiceTray
            previewPool={isPreviewing ? pool : createEmptyPool()}
            chargeStartedAt={chargeStartedAt}
            thrownDice={thrownDice}
            onAllDiceSettled={showResult}
          />

          {/* Press anywhere on the tray to start charging, and let go to throw. Hold longer to throw harder. */}
          <button
            type="button"
            className={isPreviewing ? 'tray-tap-area tray-tap-area-dimmed' : 'tray-tap-area'}
            onPointerDown={startCharging}
            onPointerUp={releaseCharge}
            onClick={rollFromKeyboard}
            onContextMenu={(event) => event.preventDefault()}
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
              onPointerDown={startCharging}
              onPointerUp={releaseCharge}
              onClick={rollFromKeyboard}
              onContextMenu={(event) => event.preventDefault()}
              title="Hold to throw harder"
            >
              Roll
            </button>
          )}

          {totalDiceInPool > 0 && (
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

          {summary && <ResultBar summary={summary} isHidden={isRollHidden} />}
        </section>
      </div>

      <p className="pool-preview">{describePool(pool)}</p>

      {summary && (
        <details className="result-details">
          <summary>Details</summary>
          <p>{describeNet(summary.netSuccessCount, SUCCESS_WORDS, FAILURE_WORDS)}</p>
          <p>{describeNet(summary.netAdvantageCount, ADVANTAGE_WORDS, THREAT_WORDS)}</p>
          <h3>Each die</h3>
          <ul>
            {rolls.map((roll, rollNumber) => (
              <li key={rollNumber}>
                {DIE_APPEARANCE[roll.dieKind].label}: {formatFace(roll.face)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </main>
  );
}
