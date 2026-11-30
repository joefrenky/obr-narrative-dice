/**
 * The roll log popover: opened in the bottom right corner of the map, above the story point
 * pill, and opened again after the window has been resized. Owlbear places a popover once and
 * does not move it, so everything about where the log sits is decided here.
 *
 * Anything that goes wrong is written to the browser console, since the background page has
 * no screen.
 */
import OBR from '@owlbear-rodeo/sdk';
import { placeInBottomRightCorner } from '../owlbear/cornerPlacement';
import { LOG_POPOVER_ID } from '../owlbear/pluginId';
import { POOL_POPOVER_BOTTOM_MARGIN, POOL_POPOVER_HEIGHT } from '../storyPoints/poolPopovers';

/** The popover is this wide, in pixels. */
const LOG_POPOVER_WIDTH = 380;
const LOG_POPOVER_RIGHT_MARGIN = 16;
/**
 * How far the log's bottom edge is above the bottom of the window: the story point pill's
 * popover, which sits in the corner under the log, and nothing more. This includes the 12px of
 * padding under the log's buttons, which is the space between the pill and the buttons.
 * Raise this number to move the log up, and lower it to move it down.
 */
const LOG_POPOVER_BOTTOM_MARGIN = POOL_POPOVER_BOTTOM_MARGIN + POOL_POPOVER_HEIGHT;
/**
 * The least space kept between the top of the window and the top of the log when it is as tall
 * as it can be.
 */
const LOG_POPOVER_TOP_GAP = 12;
/** The log resizes itself as soon as it has loaded, so this only has to be roughly right. */
const LOG_POPOVER_STARTING_HEIGHT = 120;

/**
 * The log's height as its page last reported it. The log is opened at this height, since it is
 * opened again after every window resize.
 */
let logPopoverHeight = LOG_POPOVER_STARTING_HEIGHT;

/** True once the log popover has been opened (or is being opened), so it is only opened once. */
let hasOpenedLogPopover = false;

/**
 * Remembers the height the log page reported. A height of 1 is an empty log, which is not worth
 * remembering, and anything that is not a number is ignored.
 */
export function rememberLogPopoverHeight(reportedHeight: unknown) {
  if (typeof reportedHeight === 'number' && Number.isFinite(reportedHeight) && reportedHeight > 1) {
    logPopoverHeight = Math.round(reportedHeight);
  }
}

/**
 * Opens the log popover in the bottom right corner, the first time it is called. Its bottom
 * edge is fixed to that corner, so when the log grows taller it grows upwards.
 * Says whether it worked, so the caller can try again.
 */
export async function openLogPopoverOnce(): Promise<boolean> {
  if (hasOpenedLogPopover) return true;
  hasOpenedLogPopover = true;

  try {
    const { settings, windowHeight } = await placeInBottomRightCorner(
      LOG_POPOVER_RIGHT_MARGIN,
      LOG_POPOVER_BOTTOM_MARGIN,
    );
    // Taller than the space above its corner, Owlbear would push the log down over the story point
    // pill, so the log page is told how tall it may be and shortens its list of older rolls. With
    // no scene the window's height is not known, so there is no limit.
    const maxHeight =
      windowHeight === null
        ? null
        : Math.max(1, windowHeight - LOG_POPOVER_BOTTOM_MARGIN - LOG_POPOVER_TOP_GAP);
    await OBR.popover.open({
      id: LOG_POPOVER_ID,
      url: maxHeight === null ? '/log.html' : `/log.html?maxHeight=${maxHeight}`,
      width: LOG_POPOVER_WIDTH,
      height: maxHeight === null ? logPopoverHeight : Math.min(logPopoverHeight, maxHeight),
      ...settings,
      // No panel behind the cards, and a click on the map does not close it.
      hidePaper: true,
      disableClickAway: true,
    });
    return true;
  } catch (error) {
    // Let the next roll try again.
    hasOpenedLogPopover = false;
    console.error('[Narrative Dice] Could not open the roll log popover:', error);
    return false;
  }
}

/** Closes the log popover. The next roll, or a call to openLogPopoverOnce, opens it again. */
async function closeLogPopover() {
  hasOpenedLogPopover = false;
  try {
    await OBR.popover.close(LOG_POPOVER_ID);
  } catch (error) {
    console.error('[Narrative Dice] Could not close the roll log popover:', error);
  }
}

/**
 * Closes the log popover because the log was emptied: there is nothing to show, and the next
 * roll opens it again fresh, in the right place and at the right size.
 */
export async function closeLogPopoverAfterClear() {
  logPopoverHeight = LOG_POPOVER_STARTING_HEIGHT;
  await closeLogPopover();
}

/**
 * Puts the log back in its corner after the window has been resized, by closing it and opening
 * it again. Does nothing if the log is not on screen.
 */
export async function moveLogPopoverToCorner() {
  if (!hasOpenedLogPopover) return;
  await closeLogPopover();
  await openLogPopoverOnce();
}
