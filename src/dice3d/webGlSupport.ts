/**
 * Finds out if this browser can draw the 3D dice. The 3D library needs WebGL 2. Some computers
 * without a graphics card, or with it switched off, cannot give it, and then the dice page rolls
 * without the 3D tray instead of showing nothing.
 */

/** The one thing we need from a drawing surface: a way to ask for a WebGL 2 context. */
interface CanvasLike {
  getContext: (contextName: string) => unknown;
}

/**
 * True if a WebGL 2 context can be made. Takes the canvas maker as a parameter so it can be tested.
 */
export function isWebGlAvailable(
  createCanvas: () => CanvasLike = () => document.createElement('canvas'),
): boolean {
  try {
    return createCanvas().getContext('webgl2') !== null;
  } catch {
    return false;
  }
}
