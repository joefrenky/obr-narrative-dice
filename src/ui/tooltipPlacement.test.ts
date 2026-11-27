/** Checks where tooltips are put: above by default, below when needed, and always inside the window. */
import { describe, expect, it } from 'vitest';
import { placeTooltip } from './tooltipPlacement';

const WINDOW = { width: 400, height: 300 };
const TOOLTIP = { width: 100, height: 24 };

describe('placeTooltip', () => {
  it('centers the tooltip above the anchor', () => {
    const anchor = { left: 150, top: 150, width: 40, height: 40 };
    expect(placeTooltip(anchor, TOOLTIP, WINDOW)).toEqual({ left: 120, top: 120 });
  });

  it('goes below the anchor when there is no room above', () => {
    const anchor = { left: 150, top: 10, width: 40, height: 40 };
    expect(placeTooltip(anchor, TOOLTIP, WINDOW)).toEqual({ left: 120, top: 56 });
  });

  it('stays inside the window on the left and the right', () => {
    const farLeft = { left: 0, top: 150, width: 20, height: 20 };
    expect(placeTooltip(farLeft, TOOLTIP, WINDOW).left).toBe(4);
    const farRight = { left: 390, top: 150, width: 10, height: 20 };
    expect(placeTooltip(farRight, TOOLTIP, WINDOW).left).toBe(296);
  });

  it('stays inside the window when there is no room above or below', () => {
    const tallAnchor = { left: 100, top: 0, width: 50, height: 300 };
    const { top } = placeTooltip(tallAnchor, TOOLTIP, WINDOW);
    expect(top).toBeGreaterThanOrEqual(4);
    expect(top).toBeLessThanOrEqual(300 - 24 - 4);
  });

  it('goes straight below the anchor when asked to, even in a window too short to hold it', () => {
    const anchor = { left: 100, top: 2, width: 50, height: 36 };
    const shortWindow = { width: 200, height: 40 };
    expect(placeTooltip(anchor, TOOLTIP, shortWindow, true)).toEqual({ left: 75, top: 44 });
  });
});
