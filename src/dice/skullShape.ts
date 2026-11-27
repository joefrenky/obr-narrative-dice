/**
 * The skull drawn for despair, as SVG path data in a 100 by 100 box. The result icons draw it
 * as an SVG path, and the 3D die faces draw the same text with a canvas Path2D, so the two
 * always match.
 *
 * It is one solid shape with three holes (two eyes and a nose), so it has to be filled with the
 * "evenodd" rule, which turns every shape drawn inside another into a hole. There are no teeth
 * or other fine detail, so it still reads at the size of a small log card (14 pixels).
 */
export const SKULL_PATH_DATA = [
  // The skull and jaw.
  'M50 5C27 5 13 22 13 42C13 55 20 63 29 68L29 86Q29 90 33 90L67 90Q71 90 71 86L71 68C80 63 87 55 87 42C87 22 73 5 50 5Z',
  // The eyes.
  'M27 44a9 9 0 1 0 18 0a9 9 0 1 0-18 0Z',
  'M55 44a9 9 0 1 0 18 0a9 9 0 1 0-18 0Z',
  // The nose.
  'M50 54L44 67L56 67Z',
].join('');
