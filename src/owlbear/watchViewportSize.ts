/**
 * Calls a function when the Owlbear window has been resized (for example when the browser's
 * developer tools open and close). Owlbear places a popover at a fixed spot when it opens and
 * does not move it afterwards, so a popover in a corner has to be opened again after a resize
 * to stay in that corner. Owlbear has no event for a resized window, so the size is checked
 * twice a second.
 */
import OBR from '@owlbear-rodeo/sdk';
import { createResizeSettler } from './resizeSettler';

const CHECK_EVERY_MILLISECONDS = 500;

/** @returns A function that stops watching. */
export function watchViewportSize(onResized: () => void): () => void {
  const hasSettled = createResizeSettler();
  let isChecking = false;

  const timer = window.setInterval(() => {
    // A slow answer must not pile up more checks behind it.
    if (isChecking) return;
    isChecking = true;

    Promise.all([OBR.viewport.getWidth(), OBR.viewport.getHeight()])
      .then(([width, height]) => {
        // Owlbear can answer with 0 while the scene is still loading.
        if (width > 0 && height > 0 && hasSettled({ width, height })) onResized();
      })
      .catch(() => {
        // Not ready yet. The next check tries again.
      })
      .finally(() => {
        isChecking = false;
      });
  }, CHECK_EVERY_MILLISECONDS);

  return () => window.clearInterval(timer);
}
