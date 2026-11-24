/**
 * Checks that every symbol picture faces outwards from its die face and is
 * lined up with it: its "up" points at a corner on triangle and pentagon
 * faces, and at the middle of an edge on square faces.
 */
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { DIE_SHAPE_MODELS } from './dieModels';
import type { DieShapeName } from './dieModels';
import { calculateSymbolTurn } from './symbolTurn';

/** Splits a flat list of numbers into points. */
function toPoints(coordinates: number[]): Vector3[] {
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

describe('calculateSymbolTurn', () => {
  const shapeNames: DieShapeName[] = ['d6', 'd8', 'd12'];

  for (const shapeName of shapeNames) {
    const shapeModel = DIE_SHAPE_MODELS[shapeName];

    it(`makes every ${shapeName} symbol face outwards`, () => {
      shapeModel.faceCenters.forEach((faceCenter, faceIndex) => {
        const normal = faceCenter.clone().normalize();
        const facing = new Vector3(0, 0, 1).applyQuaternion(
          calculateSymbolTurn(shapeModel, faceIndex),
        );
        expect(facing.dot(normal)).toBeCloseTo(1, 5);
      });
    });

    it(`lines up every ${shapeName} symbol with its face`, () => {
      shapeModel.faceCenters.forEach((faceCenter, faceIndex) => {
        const normal = faceCenter.clone().normalize();
        const up = new Vector3(0, 1, 0).applyQuaternion(calculateSymbolTurn(shapeModel, faceIndex));

        // The direction from the middle of the face to each of the face's corners, along the face.
        const cornerDirections = toPoints(shapeModel.cornerCoordinates)
          .filter((corner) => corner.dot(normal) > shapeModel.faceDistance - 0.05)
          .map((corner) => {
            const along = corner.clone().sub(faceCenter);
            along.addScaledVector(normal, -along.dot(normal));
            return along.normalize();
          });

        const bestMatch = Math.max(...cornerDirections.map((direction) => direction.dot(up)));
        // Triangle and pentagon faces: up points straight at a corner.
        // Square faces: up points at an edge, which is 45 degrees away from the nearest corner.
        const expectedMatch = shapeName === 'd6' ? Math.SQRT1_2 : 1;
        expect(bestMatch).toBeCloseTo(expectedMatch, 3);
      });
    });
  }
});
