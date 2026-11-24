/**
 * What a die looks like: the rounded 3D model with our symbol drawn on each
 * face. It has no physics, so it is used both for dice that are being thrown
 * and for the preview dice that wait in the tray before a roll.
 */
import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import type { Mesh } from 'three';
import type { DieKind } from '../dice/dieTypes';
import { DIE_APPEARANCE } from './dieAppearance';
import { DIE_SHAPE_MODELS, MODEL_SCALE, SHAPE_OF_DIE_KIND } from './dieModels';
import { createSymbolPlates } from './symbolPlates';

interface DieModelProps {
  dieKind: DieKind;
}

export function DieModel({ dieKind }: DieModelProps) {
  const appearance = DIE_APPEARANCE[dieKind];
  const shapeModel = DIE_SHAPE_MODELS[SHAPE_OF_DIE_KIND[dieKind]];

  const { nodes } = useGLTF(shapeModel.modelUrl);
  const dieMesh = nodes[shapeModel.meshName] as Mesh;

  // For each face: its picture (or null if blank), where it sits and how it is turned.
  const symbolPlates = useMemo(() => createSymbolPlates(dieKind), [dieKind]);

  return (
    // The model is drawn at its own size, then shrunk to the scene's size.
    <group scale={MODEL_SCALE}>
      <mesh geometry={dieMesh.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={appearance.bodyColor}
          roughness={0.35}
          clearcoat={0.6}
          clearcoatRoughness={0.3}
        />
      </mesh>

      {/* The symbol picture on each face. Blank faces have no picture. */}
      {symbolPlates.map((plate, faceIndex) =>
        plate.texture ? (
          <mesh key={faceIndex} position={plate.position} quaternion={plate.turn}>
            <planeGeometry args={[shapeModel.symbolWidth, shapeModel.symbolWidth]} />
            <meshBasicMaterial map={plate.texture} transparent depthWrite={false} />
          </mesh>
        ) : null,
      )}
    </group>
  );
}
