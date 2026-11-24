/**
 * Measurements of the dice tray, in the units the 3D scene uses.
 * Tray measurements come from the Savage Worlds Dice roller's tray model,
 * which is a tall, narrow tray seen from straight above.
 *
 * "Width" runs left to right on screen. "Depth" runs from the bottom of the
 * screen (where dice are thrown from) to the top.
 */

/** Half the width and half the depth of the floor dice can roll on. */
export const TRAY_INNER_HALF_WIDTH = 0.46;
export const TRAY_INNER_HALF_DEPTH = 0.96;

/** Half the width and half the depth of the whole tray including its wooden edge, used to fit it on screen. */
export const TRAY_OUTER_HALF_WIDTH = 0.58;
export const TRAY_OUTER_HALF_DEPTH = 1.08;

/** Empty space left around the tray on screen. */
export const TRAY_VIEW_MARGIN = 0.04;

/** The camera's vertical field of view, in degrees. */
export const CAMERA_FIELD_OF_VIEW = 29;

/**
 * Gravity on each die is doubled. The dice are drawn about ten times bigger
 * than real dice (the physics engine works best at this size), so they need
 * extra pull to fall and settle like real ones.
 */
export const DICE_GRAVITY_SCALE = 2;
