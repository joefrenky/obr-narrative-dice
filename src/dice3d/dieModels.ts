/**
 * The 3D models for the three die shapes, taken from Owlbear Rodeo's dice
 * roller (https://github.com/owlbear-rodeo/dice, GPL-3.0) and adapted here.
 *
 * Each shape has:
 *   - a model file (rounded corners, so the dice look like real dice),
 *   - the center of each face, numbered from 1,
 *   - the corner points used for the physics collision shape.
 *
 * All numbers below are in the model's own units. The model is drawn at
 * `MODEL_SCALE` times that size.
 */
import { Vector3 } from 'three';
import type { DieKind } from '../dice/dieTypes';
import d6ModelUrl from '../assets/d6.glb';
import d8ModelUrl from '../assets/d8.glb';
import d12ModelUrl from '../assets/d12.glb';

/** The model is drawn this many times smaller than its own units. */
export const MODEL_SCALE = 0.1;

/** The three shapes the dice come in. Which kind of die has which shape is in SHAPE_OF_DIE_KIND. */
export type DieShapeName = 'd6' | 'd8' | 'd12';

/** Everything needed to draw one die shape and to know where its faces are. */
export interface DieShapeModel {
  /** Where the model file is served from. */
  modelUrl: string;
  /** The name of the mesh inside the model file. */
  meshName: string;
  /** The center of each face, in model units. Entry 0 is face number 1. */
  faceCenters: Vector3[];
  /** How far each face's flat surface is from the die's center, in model units. */
  faceDistance: number;
  /** Corner points of the die, in model units, as x, y, z, x, y, z, and so on. */
  cornerCoordinates: number[];
  /** Width of a face symbol, in model units. */
  symbolWidth: number;
}

function toVectors(coordinates: number[][]): Vector3[] {
  return coordinates.map(([x, y, z]) => new Vector3(x, y, z));
}

/**
 * The face markers in the model files are only roughly in the middle of each
 * face (on the d8 they are off by up to about 6 degrees). A symbol picture
 * placed from a rough marker sits slightly tilted, so one side of it sinks into
 * the die and looks cut off.
 *
 * So each marker is replaced by the exact middle of its face: the average of
 * the face's corners. The corners of a face are the ones that lie closest to
 * the marker's direction.
 *
 * @param markerCenters      The rough face markers, in face order.
 * @param cornerCoordinates  The die's corner points as x, y, z, x, y, z, and so on.
 * @param cornersPerFace     How many corners one face has (4 on a d6, 3 on a d8, 5 on a d12).
 */
function snapToExactFaceCenters(
  markerCenters: Vector3[],
  cornerCoordinates: number[],
  cornersPerFace: number,
): Vector3[] {
  const corners: Vector3[] = [];
  for (let start = 0; start + 2 < cornerCoordinates.length; start += 3) {
    corners.push(
      new Vector3(
        cornerCoordinates[start],
        cornerCoordinates[start + 1],
        cornerCoordinates[start + 2],
      ),
    );
  }

  return markerCenters.map((markerCenter) => {
    const markerDirection = markerCenter.clone().normalize();
    const cornersOfThisFace = [...corners]
      .sort(
        (cornerA, cornerB) =>
          cornerB.clone().normalize().dot(markerDirection) -
          cornerA.clone().normalize().dot(markerDirection),
      )
      .slice(0, cornersPerFace);

    const exactCenter = new Vector3();
    for (const corner of cornersOfThisFace) exactCenter.add(corner);
    return exactCenter.divideScalar(cornersOfThisFace.length);
  });
}

const d6FaceCenters = [
  [0.0, -0.77, 0.0],
  [-0.77, 0.0, 0.0],
  [0.0, 0.0, 0.77],
  [0.0, 0.0, -0.77],
  [0.77, 0.0, 0.0],
  [0.0, 0.77, 0.0],
];

const d6CornerCoordinates = [
  -0.8, -0.8, 0.8, -0.8, 0.8, 0.8, -0.8, -0.8, -0.8, -0.8, 0.8, -0.8, 0.8, -0.8, 0.8, 0.8, 0.8, 0.8,
  0.8, -0.8, -0.8, 0.8, 0.8, -0.8,
];

const d8FaceCenters = [
  [0.42, 0.52, 0.43],
  [-0.47, -0.46, -0.45],
  [0.45, -0.46, -0.47],
  [-0.43, 0.52, 0.42],
  [-0.42, 0.52, -0.43],
  [0.47, -0.46, 0.45],
  [-0.45, -0.46, 0.47],
  [0.43, 0.52, -0.42],
];

const d8CornerCoordinates = [
  -1.371878, 0.0, 0.0, 0.0, -1.371878, 0.0, 0.0, 1.371878, 0.0, 0.0, 0.0, 1.371878, 1.371878, 0.0,
  0.0, 0.0, 0.0, -1.371878,
];

const d12FaceCenters = [
  [0.0, -0.93, 0.0],
  [-0.25, -0.41, -0.8],
  [-0.67, 0.44, 0.5],
  [-0.84, -0.41, -0.01],
  [0.67, -0.41, 0.5],
  [-0.27, -0.41, 0.79],
  [0.25, 0.44, -0.8],
  [-0.68, 0.44, -0.48],
  [0.84, 0.44, -0.01],
  [0.68, -0.41, -0.48],
  [0.27, 0.44, 0.79],
  [0.0, 0.96, 0.0],
];

const d12CornerCoordinates = [
  -0.585502, -0.947024, 0.425393, -0.585502, -0.947024, -0.425393, 0.361605, -0.223492, 1.113503,
  0.223387, -0.947218, 0.688111, -0.947053, -0.223492, 0.688291, 0.223745, -0.947218, -0.687995,
  -0.947265, -0.223492, -0.687999, 1.170755, -0.223493, 0.000186, 0.723468, -0.947218, 0.00019,
  0.361605, -0.223492, -1.113503, -0.361954, 0.223492, 1.113389, -0.361605, 0.223492, -1.113503,
  -1.170755, 0.223493, 0.000186, -0.723468, 0.947218, 0.00019, -0.223745, 0.947218, -0.687995,
  0.585405, 0.947218, -0.425095, 0.947053, 0.223492, 0.688291, 0.947053, 0.223492, -0.688291,
  -0.223646, 0.94702, 0.6883, 0.585502, 0.947024, 0.425393,
];

/** The model of each die shape. */
export const DIE_SHAPE_MODELS: Record<DieShapeName, DieShapeModel> = {
  d6: {
    modelUrl: d6ModelUrl,
    meshName: 'd6',
    faceCenters: snapToExactFaceCenters(toVectors(d6FaceCenters), d6CornerCoordinates, 4),
    faceDistance: 0.8,
    cornerCoordinates: d6CornerCoordinates,
    symbolWidth: 1.12,
  },
  d8: {
    modelUrl: d8ModelUrl,
    meshName: 'd8',
    faceCenters: snapToExactFaceCenters(toVectors(d8FaceCenters), d8CornerCoordinates, 3),
    faceDistance: 0.792,
    cornerCoordinates: d8CornerCoordinates,
    symbolWidth: 0.94,
  },
  d12: {
    modelUrl: d12ModelUrl,
    meshName: 'd12',
    faceCenters: snapToExactFaceCenters(toVectors(d12FaceCenters), d12CornerCoordinates, 5),
    faceDistance: 0.947,
    cornerCoordinates: d12CornerCoordinates,
    symbolWidth: 0.91,
  },
};

/** Which shape each kind of die uses. */
export const SHAPE_OF_DIE_KIND: Record<DieKind, DieShapeName> = {
  boost: 'd6',
  setback: 'd6',
  ability: 'd8',
  difficulty: 'd8',
  proficiency: 'd12',
  challenge: 'd12',
  force: 'd12',
};
