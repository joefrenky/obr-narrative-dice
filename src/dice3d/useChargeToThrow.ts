/**
 * Hold-to-charge throwing: press and hold to shake the dice, let go to throw them,
 * and the longer the hold, the harder the throw (see charge.ts for the numbers).
 *
 * This hook owns the press timing and the shake sound. The page decides when a press is
 * allowed and what a throw does.
 */
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import {
  prepareDiceSounds,
  startShakeSound,
  stopShakeSound,
  updateShakeSound,
} from '../audio/diceSounds';
import {
  calculateChargeAmount,
  calculateThrowSpeedMultiplier,
  SHAKE_SOUND_DELAY_SECONDS,
} from './charge';

/** How often the shake sound follows the charge, in milliseconds. */
const SHAKE_SOUND_UPDATE_MILLISECONDS = 50;

interface UseChargeToThrowOptions {
  /**
   * True when a press may start charging (the dice are not already rolling, and there are dice).
   */
  canCharge: boolean;
  /** Called when a press starts, before the dice begin to shake. */
  onChargeStart: () => void;
  /**
   * Called when the button is let go. The multiplier says how hard to throw (1 is a normal throw).
   */
  onThrow: (speedMultiplier: number) => void;
}

/**
 * Gives the handlers for a throw button, and when the current press started (null while the
 * button is not held), so the page can show the charge.
 */
export function useChargeToThrow({ canCharge, onChargeStart, onThrow }: UseChargeToThrowOptions) {
  // While the button is held down, this is when it was pressed (from performance.now()).
  const [chargeStartedAt, setChargeStartedAt] = useState<number | null>(null);
  // The same value for the handlers that must see it right away, and the timers for the shake
  // sound.
  const chargeStartedAtRef = useRef<number | null>(null);
  const shakeSoundTimers = useRef<{ start: number; update: number } | null>(null);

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

  /** The button was pressed down: the dice start to shake and the throw charges up. */
  function startCharging() {
    if (!canCharge || chargeStartedAtRef.current !== null) return;
    // Browsers only allow sound after a tap, so the audio is made ready here.
    prepareDiceSounds();
    onChargeStart();

    const pressedAt = performance.now();
    chargeStartedAtRef.current = pressedAt;
    setChargeStartedAt(pressedAt);

    // A quick tap stays quiet. The shake sound only starts after a short hold.
    const startTimer = window.setTimeout(startShakeSound, SHAKE_SOUND_DELAY_SECONDS * 1000);
    const updateTimer = window.setInterval(() => {
      updateShakeSound(calculateChargeAmount((performance.now() - pressedAt) / 1000));
    }, SHAKE_SOUND_UPDATE_MILLISECONDS);
    shakeSoundTimers.current = { start: startTimer, update: updateTimer };
  }

  /** The button was let go: throw the dice, as hard as the button was held. */
  function releaseCharge(event: PointerEvent) {
    const pressedAt = chargeStartedAtRef.current;
    if (pressedAt === null) return;
    // The event's time is measured the same way as performance.now().
    const heldSeconds = (event.timeStamp - pressedAt) / 1000;
    stopCharging();
    onThrow(calculateThrowSpeedMultiplier(heldSeconds));
  }

  /**
   * Pressing with the keyboard (Enter or Space) throws at normal speed. Mouse and touch are handled
   * by holding.
   */
  function throwFromKeyboard(event: MouseEvent) {
    if (event.detail === 0) onThrow(1);
  }

  // Letting go anywhere else (or the touch being taken over, for example by scrolling) cancels the
  // throw.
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

  return {
    chargeStartedAt,
    /** Spread these onto any button that should charge and throw the dice. */
    pressHandlers: {
      onPointerDown: startCharging,
      onPointerUp: releaseCharge,
      onClick: throwFromKeyboard,
      // A long press on touch screens would otherwise open a menu.
      onContextMenu: (event: MouseEvent) => event.preventDefault(),
    },
  };
}

/** The handlers to spread onto a button that charges and throws the dice. */
export type ChargePressHandlers = ReturnType<typeof useChargeToThrow>['pressHandlers'];
