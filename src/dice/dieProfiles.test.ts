/**
 * Checks every die face by face against the official die profiles.
 *
 * Each profile below lists what is printed on face 1, face 2, and so on.
 * Face number minus one is the face's position in the list in dieFaces.ts.
 * The 3D dice will rely on this, so the order must not change.
 *
 * Symbol letters used in the profiles:
 *   S = success, F = failure, A = advantage, T = threat,
 *   TRIUMPH = triumph, DESPAIR = despair, "-" = blank.
 */
import { describe, expect, it } from 'vitest';
import { DIE_FACES } from './dieFaces';
import type { DieFace, DieKind } from './dieTypes';

/** Writes a face as short text, for example "SA" for success + advantage. */
function describeFace(face: DieFace): string {
  const symbols =
    'S'.repeat(face.success) +
    'F'.repeat(face.failure) +
    'A'.repeat(face.advantage) +
    'T'.repeat(face.threat) +
    'TRIUMPH'.repeat(face.triumph) +
    'DESPAIR'.repeat(face.despair) +
    'L'.repeat(face.lightSide) +
    'D'.repeat(face.darkSide);
  return symbols === '' ? '-' : symbols;
}

/** What each die shows on faces 1, 2, 3 and so on. */
const DIE_PROFILES: Record<DieKind, readonly string[]> = {
  boost: ['-', '-', 'S', 'SA', 'AA', 'A'],
  setback: ['-', '-', 'F', 'F', 'T', 'T'],
  ability: ['-', 'S', 'S', 'SS', 'A', 'A', 'SA', 'AA'],
  difficulty: ['-', 'F', 'FF', 'T', 'T', 'T', 'TT', 'FT'],
  proficiency: ['-', 'S', 'S', 'SS', 'SS', 'A', 'SA', 'SA', 'SA', 'AA', 'AA', 'TRIUMPH'],
  challenge: ['-', 'F', 'F', 'FF', 'FF', 'T', 'T', 'FT', 'FT', 'TT', 'TT', 'DESPAIR'],
  // Faces 1 to 6 show one dark pip, 7 shows two dark, 8 and 9 show one light, 10 to 12 show two
  // light.
  force: ['D', 'D', 'D', 'D', 'D', 'D', 'DD', 'L', 'L', 'LL', 'LL', 'LL'],
};

describe('die faces match the official profiles, in order', () => {
  it.each(Object.keys(DIE_PROFILES) as DieKind[])('%s die', (dieKind) => {
    const facesAsText = DIE_FACES[dieKind].map(describeFace);
    expect(facesAsText).toEqual(DIE_PROFILES[dieKind]);
  });
});
