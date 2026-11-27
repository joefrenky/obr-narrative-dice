/** Checks that the skull is still one solid shape with an eye hole on each side and a nose. */
import { describe, expect, it } from 'vitest';
import { SKULL_PATH_DATA } from './skullShape';

describe('SKULL_PATH_DATA', () => {
  it('has the skull, two eyes and a nose, each closed', () => {
    const shapes = SKULL_PATH_DATA.split('M').slice(1);
    expect(shapes).toHaveLength(4);
    for (const shape of shapes) {
      expect(shape.trimEnd().endsWith('Z')).toBe(true);
    }
  });
});
