/**
 * What a die looks like: the rounded 3D model with our symbol drawn on each
 * face. It has no physics, so it is used both for dice that are being thrown
 * and for the preview dice that wait in the tray before a roll.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Color } from 'three';
import type { Mesh, MeshPhysicalMaterial } from 'three';
import type { DieHighlight } from '../dice/describeResult';
import type { DieKind } from '../dice/dieTypes';
import { DIE_APPEARANCE, HIGHLIGHT_GLOW_COLORS } from './dieAppearance';
import { DIE_SHAPE_MODELS, MODEL_SCALE, SHAPE_OF_DIE_KIND } from './dieModels';
import { createSymbolPlates } from './symbolPlates';

/** How much darker a blank die gets when it fades back. 0 is no change and 1 is black. */
const BLANK_DIE_DARKNESS = 0.55;

/** How bright the glow is, and how much it pulses (the brightness goes between these two ends). */
const GLOW_BRIGHTNESS = 0.45;
const GLOW_PULSE_SIZE = 0.2;
const GLOW_PULSE_SPEED = 3;

/** How fast a die fades into or out of its highlight, in "whole fades per second". */
const HIGHLIGHT_FADE_SPEED = 3;

interface DieModelProps {
  dieKind: DieKind;
  /**
   * How to point this die out: blank dice fade back, triumph and despair dice glow.
   * Leave it out (or null) for a die with no change.
   */
  highlight?: DieHighlight | null;
}

export function DieModel({ dieKind, highlight = null }: DieModelProps) {
  const appearance = DIE_APPEARANCE[dieKind];
  const shapeModel = DIE_SHAPE_MODELS[SHAPE_OF_DIE_KIND[dieKind]];

  const { nodes } = useGLTF(shapeModel.modelUrl);
  const dieMesh = nodes[shapeModel.meshName] as Mesh;

  // For each face: its picture (or null if blank), where it sits and how it is turned.
  const symbolPlates = useMemo(() => createSymbolPlates(dieKind), [dieKind]);

  // The highlight fades in and out, so it does not snap.
  const bodyMaterial = useRef<MeshPhysicalMaterial>(null);
  const highlightAmount = useRef(0);
  const lastHighlight = useRef<DieHighlight | null>(null);
  const bodyColor = useMemo(() => new Color(appearance.bodyColor), [appearance.bodyColor]);
  const darkColor = useMemo(() => new Color('#000000'), []);

  useFrame((state, secondsSinceLastFrame) => {
    const material = bodyMaterial.current;
    if (!material) return;

    // Remember which highlight is fading out, so it can fade out with the right look.
    if (highlight) lastHighlight.current = highlight;
    const wantedAmount = highlight ? 1 : 0;
    const step = secondsSinceLastFrame * HIGHLIGHT_FADE_SPEED;
    highlightAmount.current += Math.max(
      -step,
      Math.min(step, wantedAmount - highlightAmount.current),
    );

    const amount = highlightAmount.current;
    const shownHighlight = lastHighlight.current;

    // Blank dice get darker.
    material.color
      .copy(bodyColor)
      .lerp(darkColor, shownHighlight === 'blank' ? amount * BLANK_DIE_DARKNESS : 0);

    // Triumph and despair dice glow, slowly pulsing.
    if (shownHighlight === 'triumph' || shownHighlight === 'despair') {
      const pulse = Math.sin(state.clock.elapsedTime * GLOW_PULSE_SPEED) * GLOW_PULSE_SIZE;
      material.emissive.set(HIGHLIGHT_GLOW_COLORS[shownHighlight]);
      material.emissiveIntensity = amount * (GLOW_BRIGHTNESS + pulse);
    } else {
      material.emissiveIntensity = 0;
    }
  });

  return (
    // The model is drawn at its own size, then shrunk to the scene's size.
    <group scale={MODEL_SCALE}>
      <mesh geometry={dieMesh.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          ref={bodyMaterial}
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

// Load all three shapes as soon as this file loads. A shape that is first needed later makes the
// whole tray disappear until its file has arrived, which showed as a blink when the first die of
// a new shape was added.
for (const shapeModel of Object.values(DIE_SHAPE_MODELS)) {
  useGLTF.preload(shapeModel.modelUrl);
}
