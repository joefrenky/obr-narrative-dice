/**
 * Works out where a tooltip goes: centered above the thing it describes, or below it when there
 * is no room above, and always kept inside the window. This part is plain arithmetic so it can
 * be tested without a screen.
 */

/** A box on the screen, in pixels from the window's top left corner. */
export interface ScreenBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The size of something, in pixels. */
export interface BoxSize {
  width: number;
  height: number;
}

/** The space between a tooltip and the thing it describes. */
const GAP_IN_PIXELS = 6;
/** The least space left between a tooltip and the edge of the window. */
const EDGE_MARGIN_IN_PIXELS = 4;

/**
 * Where the tooltip's top left corner goes.
 *
 * With `alwaysBelow` the tooltip goes straight below the anchor and is not squeezed into the
 * window's height. A page whose window grows to make room for its tooltip (the story point
 * pill) uses it, because the window may not have grown yet when the tooltip is placed. Until
 * it has, the tooltip is simply out of sight, and it never lands on top of what it describes.
 */
export function placeTooltip(
  anchor: ScreenBox,
  tooltip: BoxSize,
  window: BoxSize,
  alwaysBelow = false,
): { left: number; top: number } {
  const centeredLeft = anchor.left + anchor.width / 2 - tooltip.width / 2;
  const highestLeft = window.width - tooltip.width - EDGE_MARGIN_IN_PIXELS;
  const left = Math.max(EDGE_MARGIN_IN_PIXELS, Math.min(centeredLeft, highestLeft));

  const above = anchor.top - tooltip.height - GAP_IN_PIXELS;
  const below = anchor.top + anchor.height + GAP_IN_PIXELS;
  if (alwaysBelow) return { left, top: below };
  const highestTop = window.height - tooltip.height - EDGE_MARGIN_IN_PIXELS;
  // Prefer above. Use below when above would leave the window, then stay inside either way.
  const preferredTop = above >= EDGE_MARGIN_IN_PIXELS ? above : below;
  const top = Math.max(EDGE_MARGIN_IN_PIXELS, Math.min(preferredTop, highestTop));

  return { left, top };
}
