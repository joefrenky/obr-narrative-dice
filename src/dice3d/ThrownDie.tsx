/**
 * One die in the tray. It is a rounded 3D die (the model from Owlbear's
 * dice roller) with our own symbol drawn on each face, controlled by
 * the physics engine.
 *
 * Once the die has stopped moving, it works out which face is on top and
 * reports it through `onSettled`.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ConvexHullCollider, RigidBody } from '@react-three/rapier';
import type { CollisionEnterPayload } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { Quaternion } from 'three';
import { playImpactSound } from '../audio/diceSounds';
import { readSoundSurface } from '../audio/impactSounds';
import type { DieHighlight } from '../dice/describeResult';
import { DIE_FACES } from '../dice/dieFaces';
import type { SingleDieRoll } from '../dice/dieTypes';
import type { ThrownDieSpec } from './diceThrow';
import { DieModel } from './DieModel';
import { DIE_SHAPE_MODELS, MODEL_SCALE, SHAPE_OF_DIE_KIND } from './dieModels';
import { findTopFaceIndex } from './findTopFace';
import { DICE_GRAVITY_SCALE } from './trayLayout';

/** The die counts as "not moving" when its speed (flying plus spinning) is below this. */
const AT_REST_SPEED = 0.005;

/** How long the die must stay still before its result is read, in seconds. */
const AT_REST_SECONDS = 0.15;

/** If a die is still moving after this long, its result is read anyway, in seconds. */
const MAX_ROLL_SECONDS = 5;

/** Marks a die's body, so other dice hear it as a die. */
const DIE_BODY_TAG = { material: 'dice' };

interface ThrownDieProps {
  spec: ThrownDieSpec;
  /** How to point this die out once the throw is over, or null for no change. */
  highlight: DieHighlight | null;
  /** Called once, when the die has stopped, with the face that is on top. */
  onSettled: (roll: SingleDieRoll) => void;
}

/** The speed of something moving in 3D (its length, ignoring direction). */
function lengthOf(movement: { x: number; y: number; z: number }): number {
  return Math.hypot(movement.x, movement.y, movement.z);
}

/**
 * Holds a settled die in place. Without this, another die bumping into it, or
 * the physics engine's tiny leftover wobble, could slowly turn it onto a
 * different face after its result has been read.
 */
function freezeBody(body: RapierRigidBody) {
  body.setEnabledRotations(false, false, false, false);
  body.setAngvel({ x: 0, y: 0, z: 0 }, false);
  body.setEnabledTranslations(false, false, false, false);
  body.setLinvel({ x: 0, y: 0, z: 0 }, false);
}

export function ThrownDie({ spec, highlight, onSettled }: ThrownDieProps) {
  const { dieKind } = spec;
  const shapeModel = DIE_SHAPE_MODELS[SHAPE_OF_DIE_KIND[dieKind]];

  // The direction each face points when the die is not turned at all.
  // The center of a face is the same direction as the face's outward direction.
  const faceNormals = useMemo(
    () => shapeModel.faceCenters.map((faceCenter) => faceCenter.clone().normalize()),
    [shapeModel],
  );

  // The physics engine measures in world units, but the model is in its own units.
  const colliderCorners = useMemo(
    () => shapeModel.cornerCoordinates.map((coordinate) => coordinate * MODEL_SCALE),
    [shapeModel],
  );

  const physicsBody = useRef<RapierRigidBody>(null);
  const secondsAtRest = useRef(0);
  const secondsSinceThrown = useRef(0);
  const hasReported = useRef(false);
  const currentTurn = useMemo(() => new Quaternion(), []);

  // Runs every frame: watch the die, and report its face once it has stopped.
  useFrame((_state, secondsSinceLastFrame) => {
    const body = physicsBody.current;
    if (!body || hasReported.current) return;

    secondsSinceThrown.current += secondsSinceLastFrame;
    const movement = lengthOf(body.linvel()) + lengthOf(body.angvel());
    secondsAtRest.current =
      movement < AT_REST_SPEED ? secondsAtRest.current + secondsSinceLastFrame : 0;

    const hasStopped = secondsAtRest.current >= AT_REST_SECONDS;
    const hasTakenTooLong = secondsSinceThrown.current >= MAX_ROLL_SECONDS;
    if (!hasStopped && !hasTakenTooLong) return;

    const rotation = body.rotation();
    currentTurn.set(rotation.x, rotation.y, rotation.z, rotation.w);
    const faceIndex = findTopFaceIndex(faceNormals, currentTurn);
    const face = DIE_FACES[dieKind][faceIndex];
    if (!face) return;

    hasReported.current = true;
    freezeBody(body);
    onSettled({ dieKind, faceIndex, face });
  });

  /** Plays the sound of this die hitting whatever it just touched. */
  function handleCollision({ rigidBodyObject }: CollisionEnterPayload) {
    const body = physicsBody.current;
    if (!body) return;
    playImpactSound(readSoundSurface(rigidBodyObject?.userData), lengthOf(body.linvel()));
  }

  return (
    <RigidBody
      ref={physicsBody}
      colliders={false}
      ccd
      gravityScale={DICE_GRAVITY_SCALE}
      friction={0.1}
      position={spec.position}
      rotation={spec.rotation}
      linearVelocity={spec.linearVelocity}
      angularVelocity={spec.angularVelocity}
      onCollisionEnter={handleCollision}
      // Tells whatever this die hits what kind of surface it is, so it sounds right.
      userData={DIE_BODY_TAG}
    >
      <ConvexHullCollider args={[colliderCorners]} />

      <DieModel dieKind={dieKind} highlight={highlight} />
    </RigidBody>
  );
}
