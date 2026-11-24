/**
 * Works out which face of a die is facing up.
 *
 * Once a physics die has stopped rolling, this tells us which face "landed",
 * and so which symbols were rolled.
 */
import { Vector3 } from 'three';
import type { Quaternion } from 'three';

/**
 * Finds the face that points most nearly straight up.
 *
 * @param faceNormals  The direction each face points when the die is not turned at all.
 * @param bodyRotation How the die is turned right now.
 * @returns The position of the top face in `faceNormals` (which is also its position in DIE_FACES).
 */
export function findTopFaceIndex(
  faceNormals: readonly Vector3[],
  bodyRotation: Quaternion,
): number {
  let topFaceIndex = 0;
  let highestHeight = -Infinity;
  const turnedNormal = new Vector3();

  faceNormals.forEach((faceNormal, faceIndex) => {
    // Turn the face's direction the same way the die is turned.
    turnedNormal.copy(faceNormal).applyQuaternion(bodyRotation);

    // The y direction is "up". The more a face points up, the higher this is.
    if (turnedNormal.y > highestHeight) {
      highestHeight = turnedNormal.y;
      topFaceIndex = faceIndex;
    }
  });

  return topFaceIndex;
}
