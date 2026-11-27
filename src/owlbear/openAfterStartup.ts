/**
 * Brings a popover back on screen after the page has just loaded (a reload, or joining a
 * room). Right after loading, Owlbear may not be ready to show a popover yet, so this waits for
 * the scene and then tries a few times.
 * Anything that goes wrong is written to the browser console, since the background page has
 * no screen.
 */
import OBR from '@owlbear-rodeo/sdk';

/** How many times, and how far apart, opening is tried. */
const STARTUP_OPEN_ATTEMPTS = 5;
const STARTUP_OPEN_RETRY_MILLISECONDS = 1000;

/** @param openOnce Tries to open the popover, and says whether it worked. */
export async function openAfterStartup(openOnce: () => Promise<boolean>) {
  try {
    if (!(await OBR.scene.isReady())) {
      await new Promise<void>((resolve) => {
        const stopListening = OBR.scene.onReadyChange((isReady) => {
          if (!isReady) return;
          stopListening();
          resolve();
        });
      });
    }
  } catch (error) {
    console.error('[Narrative Dice] Could not wait for the scene:', error);
  }

  for (let attempt = 1; attempt <= STARTUP_OPEN_ATTEMPTS; attempt++) {
    if (await openOnce()) return;
    await new Promise((resolve) => window.setTimeout(resolve, STARTUP_OPEN_RETRY_MILLISECONDS));
  }
}
