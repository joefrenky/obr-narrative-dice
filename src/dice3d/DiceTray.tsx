/**
 * The 3D dice tray: a floor with walls, and the dice thrown into it.
 *
 * Give it a list of thrown dice (see diceThrow.ts). When every die has come
 * to rest, it reports the result of each one through `onAllDiceSettled`.
 */
import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { ContactShadows, Environment } from '@react-three/drei';
import { MathUtils, PerspectiveCamera } from 'three';
import type { DieHighlight } from '../dice/describeResult';
import type { DicePool, SingleDieRoll } from '../dice/dieTypes';
import type { ThrownDieSpec } from './diceThrow';
import { PreviewDice } from './PreviewDice';
import { ThrownDie } from './ThrownDie';
import environmentUrl from '../assets/environment.hdr';
import { TrayModel } from './TrayModel';
import {
  CAMERA_FIELD_OF_VIEW,
  TRAY_OUTER_HALF_DEPTH,
  TRAY_OUTER_HALF_WIDTH,
  TRAY_VIEW_MARGIN,
  calculateTrayWidthStretch,
} from './trayLayout';

interface DiceTrayProps {
  /** The dice to show waiting in the tray before a roll. Empty while dice are being thrown. */
  previewPool: DicePool;
  /**
   * When the Roll button was pressed, or null when it is not held. The waiting dice shake while it
   * is held.
   */
  chargeStartedAt: number | null;
  /** The dice to show. Changing this list starts a new throw. */
  thrownDice: readonly ThrownDieSpec[];
  /**
   * Dice to point out once the throw is over, by die id: blank dice fade back, triumph and despair
   * dice glow.
   */
  dieHighlights: Readonly<Record<string, DieHighlight>>;
  /** Called once per throw, with one result per die, in the same order as `thrownDice`. */
  onAllDiceSettled: (rolls: SingleDieRoll[]) => void;
}

/**
 * Keeps the camera straight above the tray, at just the height that fits the
 * whole tray on screen, whatever shape the page area is.
 *
 * "Up" on screen is the far end of the tray, so dice thrown "up the tray" fly
 * towards the top of the screen.
 */
function TopDownCamera() {
  useFrame(({ camera, size }) => {
    if (!(camera instanceof PerspectiveCamera)) return;

    const screenShape = size.width / size.height; // width divided by height
    const halfViewAngle = Math.tan(MathUtils.degToRad(CAMERA_FIELD_OF_VIEW / 2));

    // The tray is stretched sideways to match the area (see calculateTrayWidthStretch),
    // so the width and the length usually need the same camera height.
    const widthStretch = calculateTrayWidthStretch(size.width, size.height);

    // The height needed to fit the tray's length, and the height needed to fit its width.
    const heightToFitDepth = (TRAY_OUTER_HALF_DEPTH + TRAY_VIEW_MARGIN) / halfViewAngle;
    const heightToFitWidth =
      (TRAY_OUTER_HALF_WIDTH * widthStretch + TRAY_VIEW_MARGIN) / (halfViewAngle * screenShape);

    // Keep the whole tray in view. If the area is too wide or narrow for the tray to
    // stretch to it, this leaves an empty strip at the sides, or above and below.
    const cameraHeight = Math.max(heightToFitDepth, heightToFitWidth);

    camera.position.set(0, cameraHeight, 0);
    camera.up.set(0, 0, -1);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/**
 * The lighting picture that dice and tray reflect. The loader picks how to
 * read it from the end of the address, so the address always ends in ".hdr",
 * even when the hosting renames the file.
 */
const LIGHTING_PICTURE_ADDRESS = `${environmentUrl}?kind=.hdr`;

export function DiceTray({
  previewPool,
  chargeStartedAt,
  thrownDice,
  dieHighlights,
  onAllDiceSettled,
}: DiceTrayProps) {
  // Results that have come in so far for the current throw, by die id.
  const settledRollsById = useRef(new Map<string, SingleDieRoll>());

  // A new throw means starting the results over.
  useEffect(() => {
    settledRollsById.current = new Map();
  }, [thrownDice]);

  /** Remembers a die's result, and reports when the last die has settled. */
  function handleDieSettled(dieId: string, roll: SingleDieRoll) {
    settledRollsById.current.set(dieId, roll);

    if (settledRollsById.current.size === thrownDice.length) {
      const rollsInOrder = thrownDice.map((thrownDie) =>
        settledRollsById.current.get(thrownDie.id),
      );
      onAllDiceSettled(rollsInOrder.filter((roll): roll is SingleDieRoll => roll !== undefined));
    }
  }

  return (
    <Canvas camera={{ position: [0, 4.3, 0], fov: CAMERA_FIELD_OF_VIEW }}>
      <TopDownCamera />
      <Suspense fallback={null}>
        <Environment files={LIGHTING_PICTURE_ADDRESS} />
        <ContactShadows
          resolution={256}
          scale={[1, 2]}
          position={[0, 0, 0]}
          blur={0.5}
          opacity={0.5}
          far={1}
          color="#222222"
        />
        <PreviewDice pool={previewPool} chargeStartedAt={chargeStartedAt} />
        {/* Same physics settings as Owlbear's dice roller: small, steady steps. */}
        <Physics timeStep={1 / 120} interpolate={false} updateLoop="independent">
          <TrayModel />
          {thrownDice.map((thrownDie) => (
            <ThrownDie
              key={thrownDie.id}
              spec={thrownDie}
              highlight={dieHighlights[thrownDie.id] ?? null}
              onSettled={(roll) => handleDieSettled(thrownDie.id, roll)}
            />
          ))}
        </Physics>
      </Suspense>
    </Canvas>
  );
}
