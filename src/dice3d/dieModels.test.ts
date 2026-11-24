/**
 * Checks the 3D die models: every shape has one face center per face of its
 * dice, the dice read back the right face when each face is turned to the top,
 * and the face-center numbers make sense.
 */
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { DIE_FACES, DIE_KINDS_IN_ORDER } from '../dice/dieFaces';
import { DIE_SHAPE_MODELS, SHAPE_OF_DIE_KIND } from './dieModels';
import { findTopFaceIndex } from './findTopFace';

describe('DIE_SHAPE_MODELS', () => {
  for (const dieKind of DIE_KINDS_IN_ORDER) {
    const shapeModel = DIE_SHAPE_MODELS[SHAPE_OF_DIE_KIND[dieKind]];
    const faceNormals = shapeModel.faceCenters.map((faceCenter) => faceCenter.clone().normalize());

    it(`has one face center for each face of a ${dieKind} die`, () => {
      expect(shapeModel.faceCenters).toHaveLength(DIE_FACES[dieKind].length);
    });

    it(`reads the right face of a ${dieKind} die when each face is turned to the top`, () => {
      const up = new Vector3(0, 1, 0);
      faceNormals.forEach((faceNormal, faceIndex) => {
        const turnFaceToTop = new Quaternion().setFromUnitVectors(faceNormal, up);
        expect(findTopFaceIndex(faceNormals, turnFaceToTop)).toBe(faceIndex);
      });
    });

    it(`has face centers that are all about the same distance from the middle of a ${dieKind} die`, () => {
      for (const faceCenter of shapeModel.faceCenters) {
        expect(faceCenter.length()).toBeGreaterThan(shapeModel.faceDistance * 0.9);
        expect(faceCenter.length()).toBeLessThan(shapeModel.faceDistance * 1.05);
      }
    });
  }

  it('puts every face center exactly the same distance from the middle, on the face surface', () => {
    for (const shapeModel of Object.values(DIE_SHAPE_MODELS)) {
      for (const faceCenter of shapeModel.faceCenters) {
        expect(faceCenter.length()).toBeCloseTo(shapeModel.faceDistance, 2);
      }
    }
  });

  it('gives every face its own direction', () => {
    for (const shapeModel of Object.values(DIE_SHAPE_MODELS)) {
      const directions = shapeModel.faceCenters.map((faceCenter) =>
        faceCenter
          .clone()
          .normalize()
          .toArray()
          .map((part) => part.toFixed(2))
          .join(','),
      );
      expect(new Set(directions).size).toBe(directions.length);
    }
  });

  it('lists corner points in groups of three numbers', () => {
    for (const shapeModel of Object.values(DIE_SHAPE_MODELS)) {
      expect(shapeModel.cornerCoordinates.length % 3).toBe(0);
    }
  });
});
