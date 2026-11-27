/**
 * Opens the two story point windows: the small pill in the top right corner, to the left of
 * Owlbear's round collapse button, and the GM's settings window just below it. That corner
 * holds the same things at every window size, unlike the bottom edge, where the toolbar
 * stretches across a narrow window.
 *
 * Owlbear does not say where its own buttons are, so the numbers below are estimates. If the
 * pill overlaps the collapse button or leaves a gap, change the margins: a bigger margin moves
 * the pill away from that edge of the window. Anything that goes wrong is written to the
 * browser console.
 */
import OBR from '@owlbear-rodeo/sdk';
import { POOL_POPOVER_ID, POOL_SETTINGS_POPOVER_ID } from '../owlbear/pluginId';

/** Wide enough for the pill with the GM's three dots and the "could not save" mark. */
const POOL_POPOVER_WIDTH = 202;
/** The pill's own height (36px) and the 2px of room around it. The page resizes the popover to fit. */
const POOL_POPOVER_HEIGHT = 40;
/** How far the popover's right edge is from the right edge of the window: the collapse button (about 40px wide, 10px from the edge), a gap, and the 2px of room around the pill. */
const POOL_POPOVER_RIGHT_MARGIN = 56;
/** How far the popover's top edge is below the top of the window, so the pill is level with the collapse button. */
const POOL_POPOVER_TOP_MARGIN = 9;

const SETTINGS_POPOVER_WIDTH = 230;
const SETTINGS_POPOVER_STARTING_HEIGHT = 150;
/** The space between the pill and the settings window below it. */
const SETTINGS_POPOVER_GAP = 8;

/** True once the pill has been opened (or is being opened), so it is only opened once. */
let hasOpenedPoolPopover = false;

/** Opens the pill the first time it is called. Says whether it worked, so the caller can try again. */
export async function openPoolPopoverOnce(): Promise<boolean> {
  if (hasOpenedPoolPopover) return true;
  hasOpenedPoolPopover = true;

  try {
    const viewportWidth = await OBR.viewport.getWidth();
    await OBR.popover.open({
      id: POOL_POPOVER_ID,
      url: '/pool.html',
      width: POOL_POPOVER_WIDTH,
      height: POOL_POPOVER_HEIGHT,
      anchorReference: 'POSITION',
      anchorPosition: {
        left: viewportWidth - POOL_POPOVER_RIGHT_MARGIN,
        top: POOL_POPOVER_TOP_MARGIN,
      },
      transformOrigin: { horizontal: 'RIGHT', vertical: 'TOP' },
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

/** Opens the settings window just below the pill. A click anywhere else closes it. */
export async function openPoolSettingsPopover() {
  try {
    const viewportWidth = await OBR.viewport.getWidth();
    await OBR.popover.open({
      id: POOL_SETTINGS_POPOVER_ID,
      url: '/pool-settings.html',
      width: SETTINGS_POPOVER_WIDTH,
      height: SETTINGS_POPOVER_STARTING_HEIGHT,
      anchorReference: 'POSITION',
      anchorPosition: {
        left: viewportWidth - POOL_POPOVER_RIGHT_MARGIN,
        top: POOL_POPOVER_TOP_MARGIN + POOL_POPOVER_HEIGHT + SETTINGS_POPOVER_GAP,
      },
      transformOrigin: { horizontal: 'RIGHT', vertical: 'TOP' },
      marginThreshold: 0,
    });
  } catch (error) {
    console.error('[Narrative Dice] Could not open the story point settings:', error);
  }
}
