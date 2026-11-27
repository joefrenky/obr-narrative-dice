/** Checks the 3D support test with pretend drawing surfaces. */
import { describe, expect, it } from 'vitest';
import { isWebGlAvailable } from './webGlSupport';

describe('isWebGlAvailable', () => {
  it('is true when a WebGL 2 context can be made', () => {
    expect(isWebGlAvailable(() => ({ getContext: () => ({}) }))).toBe(true);
  });

  it('is false when the browser gives no context', () => {
    expect(isWebGlAvailable(() => ({ getContext: () => null }))).toBe(false);
  });

  it('is false when asking for the context throws', () => {
    const throwingCanvas = () => ({
      getContext: () => {
        throw new Error('no graphics');
      },
    });
    expect(isWebGlAvailable(throwingCanvas)).toBe(false);
  });
});
