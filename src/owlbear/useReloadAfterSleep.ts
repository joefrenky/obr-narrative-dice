/**
 * Reloads the page when it wakes up after a phone has put it to sleep (the browser was in the
 * background or the screen was locked). A page that has slept can be left with a dead link to
 * Owlbear: it never hears about changes again and shows old values until it is reloaded. Tablets
 * and phones do this to extension pages; reading again does not help, only a fresh page does.
 *
 * A sleep is noticed by a timer that did not tick for a long time: a running page ticks every
 * second, a sleeping one does not tick at all.
 */
import { useEffect } from 'react';

/** How often the timer ticks while the page is awake. */
const MILLISECONDS_BETWEEN_TICKS = 1000;

/** A gap between two ticks at least this long means the page was asleep. */
const LEAST_MILLISECONDS_ASLEEP = 3000;

/** @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer). */
export function useReloadAfterSleep(isInOwlbear: boolean) {
  useEffect(() => {
    if (!isInOwlbear) return;

    let lastTick = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      if (now - lastTick >= LEAST_MILLISECONDS_ASLEEP) window.location.reload();
      lastTick = now;
    }, MILLISECONDS_BETWEEN_TICKS);

    return () => window.clearInterval(timer);
  }, [isInOwlbear]);
}
