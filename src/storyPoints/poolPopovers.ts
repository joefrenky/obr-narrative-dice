/**
 * Opens the two story point windows: the small horizontal pill in the bottom right corner,
 * under the roll log, and the GM's settings window just above it. The pill takes the place the
 * log's buttons used to have, and the log sits above it (see LOG_POPOVER_BOTTOM_MARGIN in the
 * background page). Down there it stays clear of the toolbar panels that open at the top, which
 * fill a narrow window.
 *
 * Owlbear does not say where its own buttons are, so the numbers below are estimates. If the
 * pill overlaps the scale button or leaves a gap, change the margins: a bigger margin moves the
 * pill away from that edge of the window. Anything that goes wrong is written to the browser
 * console.
 */
import OBR from '@owlbear-rodeo/sdk';
import { POOL_POPOVER_ID, POOL_SETTINGS_POPOVER_ID } from '../owlbear/pluginId';

/** Wide enough for the pill with the GM's three dots and the "could not save" mark. */
const POOL_POPOVER_WIDTH = 202;
/**
 * The pill's own height (36px) and the 2px of room above and below it. The popover is never
 * resized, since every change of size makes Owlbear redraw it (see storyPoints.css).
 */
export const POOL_POPOVER_HEIGHT = 40;
/**
 * How far the popover's right edge is from the right edge of the window: the same 16px as the
 * roll log, less the 2px of room around the pill, so the pill ends where the log's buttons end.
 */
const POOL_POPOVER_RIGHT_MARGIN = 14;
/**
 * How far the popover's bottom edge is above the bottom of the window. The pill is level with
 * the log's buttons (40px tall, 58px above the bottom of the window, an estimate), and its
 * bottom edge is level with the top of the scale button Owlbear shows in this corner (about
 * 60px up).
 */
export const POOL_POPOVER_BOTTOM_MARGIN = 58;

const SETTINGS_POPOVER_WIDTH = 230;
const SETTINGS_POPOVER_STARTING_HEIGHT = 150;
/** The space between the pill and the settings window above it. */
const SETTINGS_POPOVER_GAP = 8;

/** True once the pill has been opened (or is being opened), so it is only opened once. */
let hasOpenedPoolPopover = false;

/**
 * Opens the pill the first time it is called. Says whether it worked, so the caller can try again.
 */
export async function openPoolPopoverOnce(): Promise<boolean> {
  if (hasOpenedPoolPopover) return true;
  hasOpenedPoolPopover = true;

  try {
    const [viewportWidth, viewportHeight] = await Promise.all([
      OBR.viewport.getWidth(),
      OBR.viewport.getHeight(),
    ]);
    await OBR.popover.open({
      id: POOL_POPOVER_ID,
      url: '/pool.html',
      width: POOL_POPOVER_WIDTH,
      height: POOL_POPOVER_HEIGHT,
      anchorReference: 'POSITION',
      anchorPosition: {
        left: viewportWidth - POOL_POPOVER_RIGHT_MARGIN,
        top: viewportHeight - POOL_POPOVER_BOTTOM_MARGIN,
      },
      // The bottom edge is fixed to the corner, so the popover grows upwards.
      transformOrigin: { horizontal: 'RIGHT', vertical: 'BOTTOM' },
      // No panel behind the pill, and a click on the map does not close it.
      hidePaper: true,
      disableClickAway: true,
      marginThreshold: 0,
    });
    return true;
  } catch (error) {
    hasOpenedPoolPopover = false;
    console.error('[Narrative Dice] Could not open the story point pill:', error);
    return false;
  }
}

/**
 * Puts the pill back in its corner after the window has been resized, by closing it and opening
 * it again. Does nothing if the pill was never opened.
 */
export async function movePoolPopoverToCorner() {
  if (!hasOpenedPoolPopover) return;
  hasOpenedPoolPopover = false;
  try {
    await OBR.popover.close(POOL_POPOVER_ID);
  } catch (error) {
    console.error('[Narrative Dice] Could not close the story point pill:', error);
  }
  await openPoolPopoverOnce();
}

/** Opens the settings window just above the pill. A click anywhere else closes it. */
export async function openPoolSettingsPopover() {
  try {
    const [viewportWidth, viewportHeight] = await Promise.all([
      OBR.viewport.getWidth(),
      OBR.viewport.getHeight(),
    ]);
    await OBR.popover.open({
      id: POOL_SETTINGS_POPOVER_ID,
      url: '/pool-settings.html',
      width: SETTINGS_POPOVER_WIDTH,
      height: SETTINGS_POPOVER_STARTING_HEIGHT,
      anchorReference: 'POSITION',
      anchorPosition: {
        left: viewportWidth - POOL_POPOVER_RIGHT_MARGIN,
        top:
          viewportHeight -
          (POOL_POPOVER_BOTTOM_MARGIN + POOL_POPOVER_HEIGHT + SETTINGS_POPOVER_GAP),
      },
      transformOrigin: { horizontal: 'RIGHT', vertical: 'BOTTOM' },
      marginThreshold: 0,
    });
  } catch (error) {
    console.error('[Narrative Dice] Could not open the story point settings:', error);
  }
}
