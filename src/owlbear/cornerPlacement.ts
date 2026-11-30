/**
 * Where a popover goes in the bottom right corner of the window.
 *
 * With a scene open, Owlbear says how big the window is, so the popover is placed at an exact
 * distance from the corner. With no scene it refuses ("No scene found"), so the popover is
 * anchored to the corner of the window instead, which needs no sizes. Owlbear then keeps the
 * popover the same distance from every edge, so it sits further in until a scene is opened and the
 * popover is placed again. Owlbear's own dice extension places its popover this way.
 */
import OBR, { type Popover } from '@owlbear-rodeo/sdk';

/** The part of a popover's settings that decides where it sits. */
type PlacementSettings = Pick<
  Popover,
  'anchorReference' | 'anchorPosition' | 'anchorOrigin' | 'transformOrigin' | 'marginThreshold'
>;

export interface CornerPlacement {
  settings: PlacementSettings;
  /** The height of the window, or null when Owlbear cannot say (no scene is open). */
  windowHeight: number | null;
}

/**
 * @param rightMargin How far the popover's right edge is from the right edge of the window.
 * @param bottomMargin How far the popover's bottom edge is above the bottom of the window.
 */
export async function placeInBottomRightCorner(
  rightMargin: number,
  bottomMargin: number,
): Promise<CornerPlacement> {
  try {
    const [windowWidth, windowHeight] = await Promise.all([
      OBR.viewport.getWidth(),
      OBR.viewport.getHeight(),
    ]);
    return {
      windowHeight,
      settings: {
        anchorReference: 'POSITION',
        anchorPosition: { left: windowWidth - rightMargin, top: windowHeight - bottomMargin },
        // The bottom edge is fixed to the corner, so the popover grows upwards.
        transformOrigin: { horizontal: 'RIGHT', vertical: 'BOTTOM' },
        marginThreshold: 0,
      },
    };
  } catch {
    return {
      windowHeight: null,
      settings: {
        anchorOrigin: { horizontal: 'RIGHT', vertical: 'BOTTOM' },
        transformOrigin: { horizontal: 'RIGHT', vertical: 'BOTTOM' },
        // Owlbear keeps a popover this far from every edge of the window, so the right edge gets
        // the (larger) bottom margin too.
        marginThreshold: Math.max(rightMargin, bottomMargin),
      },
    };
  }
}
