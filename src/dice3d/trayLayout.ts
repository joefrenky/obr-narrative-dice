/**
 * Measurements of the dice tray, in the units the 3D scene uses.
 * Tray measurements come from the tray model of Owlbear's dice roller,
 * which is a tall, narrow tray seen from straight above.
 *
 * "Width" runs left to right on screen. "Depth" runs from the bottom of the
 * screen (where dice are thrown from) to the top.
 */

/** Half the width and half the depth of the floor dice can roll on. */
export const TRAY_INNER_HALF_WIDTH = 0.46;
export const TRAY_INNER_HALF_DEPTH = 0.96;

/**
 * Half the width and half the depth of the whole tray including its wooden edge, used to fit it on
 * screen.
 */
export const TRAY_OUTER_HALF_WIDTH = 0.54;
export const TRAY_OUTER_HALF_DEPTH = 1.08;

/** Empty space left around the tray on screen. */
export const TRAY_VIEW_MARGIN = 0;

/**
 * How wide the Owlbear popover should be for a given height, the way Owlbear's dice roller
 * does it: half the height, plus room for the dice bar. Owlbear decides the height, but an
 * extension may choose its width, so this keeps the tray area close to the shape of the tray.
 */
const POPOVER_WIDTH_ROOM_FOR_DICE_BAR = 60;

/** The width the dice popover should have for a window this tall. */
export function calculatePopoverWidth(windowHeight: number): number {
  return windowHeight / 2 + POPOVER_WIDTH_ROOM_FOR_DICE_BAR;
}

/**
 * The tray can be stretched sideways, so it fills its area whatever shape the area is.
 * This is how much wider than normal it may get, and how much narrower.
 * Past these limits the tray stops stretching and the camera shows all of it instead.
 */
const WIDEST_TRAY_STRETCH = 1.5;
const NARROWEST_TRAY_STRETCH = 0.9;

/**
 * How many times wider than normal the tray should be, so that it fills an area of the
 * given size. 1 means the normal width. The depth never changes.
 */
export function calculateTrayWidthStretch(areaWidth: number, areaHeight: number): number {
  if (areaWidth <= 0 || areaHeight <= 0) return 1;
  const normalTrayShape = TRAY_OUTER_HALF_WIDTH / TRAY_OUTER_HALF_DEPTH;
  const wantedStretch = areaWidth / areaHeight / normalTrayShape;
  return Math.max(NARROWEST_TRAY_STRETCH, Math.min(WIDEST_TRAY_STRETCH, wantedStretch));
}

/** The camera's vertical field of view, in degrees. */
export const CAMERA_FIELD_OF_VIEW = 29;

/**
 * Gravity on each die is doubled. The dice are drawn about ten times bigger
 * than real dice (the physics engine works best at this size), so they need
 * extra pull to fall and settle like real ones.
 */
export const DICE_GRAVITY_SCALE = 2;
