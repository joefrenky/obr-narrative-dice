/**
 * Tells when the window has been resized and has stopped changing. The size is checked now and
 * then, and while someone is dragging the edge of the window every check shows a new size, so
 * a change only counts once two checks in a row agree.
 */

export interface WindowSize {
  width: number;
  height: number;
}

function isSameSize(first: WindowSize, second: WindowSize): boolean {
  return first.width === second.width && first.height === second.height;
}

/**
 * Makes a function to call with each checked size. It answers true once, when the size has
 * changed and then stayed the same for one more check. The first size it sees is the starting
 * size, which is not a change.
 */
export function createResizeSettler(): (size: WindowSize) => boolean {
  let settledSize: WindowSize | null = null;
  let previousSize: WindowSize | null = null;

  return (size) => {
    const lastCheck = previousSize;
    previousSize = size;

    if (settledSize === null) {
      settledSize = size;
      return false;
    }
    if (lastCheck === null || !isSameSize(size, lastCheck) || isSameSize(size, settledSize)) {
      return false;
    }

    settledSize = size;
    return true;
  };
}
