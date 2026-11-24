/**
 * Works out the flat symbol pictures that sit on the faces of a die: for each
 * face, its picture (or nothing if the face is blank), where it sits on the
 * die and how it is turned. Used by the dice in the tray and by the dice icons.
 */
import type { CanvasTexture, Vector3 } from 'three';
import { DIE_FACES } from '../dice/dieFaces';
import type { DieKind } from '../dice/dieTypes';
import { DIE_APPEARANCE } from './dieAppearance';
import { DIE_SHAPE_MODELS, SHAPE_OF_DIE_KIND } from './dieModels';
import { createFaceTexture } from './faceTexture';
import { calculateSymbolTurn } from './symbolTurn';

/** How far a symbol picture floats above the face so it never sinks into it, in model units. */
const SYMBOL_LIFT = 0.012;

/** One face's symbol picture. */
export interface SymbolPlate {
  /** The picture, or null if the face is blank. */
  texture: CanvasTexture | null;
  /** Where the picture sits, in model units. */
  position: readonly [number, number, number];
  /** How the picture is turned, as a quaternion (x, y, z, w). */
  turn: readonly [number, number, number, number];
  /** The direction the face points when the die is not turned at all. */
  faceNormal: Vector3;
}

/** Makes the symbol picture for every face of a die, in face order. */
export function createSymbolPlates(dieKind: DieKind): SymbolPlate[] {
  const shapeModel = DIE_SHAPE_MODELS[SHAPE_OF_DIE_KIND[dieKind]];
  const symbolColor = DIE_APPEARANCE[dieKind].symbolColor;

  return DIE_FACES[dieKind].map((face, faceIndex) => {
    // The center of a face is the same direction as the face's outward direction.
    const faceNormal = (shapeModel.faceCenters[faceIndex] as Vector3).clone().normalize();
    const distance = shapeModel.faceDistance + SYMBOL_LIFT;
    const turn = calculateSymbolTurn(shapeModel, faceIndex);
    return {
      texture: createFaceTexture(face, symbolColor),
      position: [faceNormal.x * distance, faceNormal.y * distance, faceNormal.z * distance],
      turn: [turn.x, turn.y, turn.z, turn.w],
      faceNormal,
    };
  });
}
