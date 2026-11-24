/**
 * Works out how to turn a symbol picture so it lines up with its die face.
 *
 * A symbol that is turned at random can poke over the rounded edge of a small
 * face (a triangle corner on a d8 is the worst case), and then it looks cut
 * off. So each picture is turned to match the face: on a triangle or pentagon
 * face its "up" points at one of the face's corners, and on a square face it
 * points at the middle of one of the edges. A triangle symbol then sits inside
 * a triangle face the same way up, with room to spare.
 */
import { Quaternion, Vector3 } from 'three';
import type { DieShapeModel } from './dieModels';

/** A corner counts as being on a face when it is this close to the face's flat surface, in model units. */
const CORNER_ON_FACE_TOLERANCE = 0.05;

/** Splits a flat list of numbers (x, y, z, x, y, z, ...) into points. */
function toPoints(coordinates: readonly number[]): Vector3[] {
  const points: Vector3[] = [];
  for (let start = 0; start + 2 < coordinates.length; start += 3) {
    points.push(
      new Vector3(
        coordinates[start] as number,
        coordinates[start + 1] as number,
        coordinates[start + 2] as number,
      ),
    );
  }
  return points;
}

/**
 * The direction along the face that the symbol's "up" should point.
 * It is measured from the middle of the face.
 */
function findFaceUpDirection(
  shapeModel: DieShapeModel,
  faceIndex: number,
  normal: Vector3,
): Vector3 {
  const faceCorners = toPoints(shapeModel.cornerCoordinates).filter(
    (corner) => corner.dot(normal) > shapeModel.faceDistance - CORNER_ON_FACE_TOLERANCE,
  );
  const firstCorner = faceCorners[0] ?? new Vector3(0, 1, 0);

  // A square face: point at the middle of the edge from the first corner to its nearest neighbor.
  let target = firstCorner.clone();
  if (faceCorners.length === 4) {
    const nearestNeighbor = faceCorners
      .slice(1)
      .sort(
        (cornerA, cornerB) => cornerA.distanceTo(firstCorner) - cornerB.distanceTo(firstCorner),
      )[0];
    if (nearestNeighbor) target = firstCorner.clone().add(nearestNeighbor).multiplyScalar(0.5);
  }

  // Keep only the part of the direction that runs along the face.
  const centerOfFace = shapeModel.faceCenters[faceIndex] as Vector3;
  const alongFace = target.clone().sub(centerOfFace);
  alongFace.addScaledVector(normal, -alongFace.dot(normal));
  return alongFace.lengthSq() > 1e-9 ? alongFace.normalize() : new Vector3(0, 1, 0);
}

/**
 * The turn that puts a flat picture (which starts facing +z, with its "up" along +y)
 * onto a face, facing outwards and lined up with the face.
 */
export function calculateSymbolTurn(shapeModel: DieShapeModel, faceIndex: number): Quaternion {
  const normal = (shapeModel.faceCenters[faceIndex] as Vector3).clone().normalize();

  // First, turn the picture to face outwards.
  const faceOutwards = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), normal);

  // Then spin it around the outward direction until its "up" points where we want.
  const currentUp = new Vector3(0, 1, 0).applyQuaternion(faceOutwards);
  const wantedUp = findFaceUpDirection(shapeModel, faceIndex, normal);
  const spinAngle = Math.atan2(
    normal.dot(currentUp.clone().cross(wantedUp)),
    currentUp.dot(wantedUp),
  );
  const spin = new Quaternion().setFromAxisAngle(normal, spinAngle);

  return spin.multiply(faceOutwards);
}
