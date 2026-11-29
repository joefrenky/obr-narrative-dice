/**
 * The dice you have picked, waiting in the tray before a roll. Each one
 * grows in when it is added, then wobbles a little, as if it were in your hand.
 */
import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { DicePool } from '../dice/dieTypes';
import { calculateChargeAmount } from './charge';
import { DieModel } from './DieModel';
import { createPreviewDice } from './previewLayout';
import type { PreviewDieSpec } from './previewLayout';

/** How fast a new die grows in, in "whole sizes per second". */
const GROW_IN_SPEED = 5;

/** How fast and how far the wobble goes. */
const TURN_WOBBLE_SPEED = 20;
const SLIDE_WOBBLE_SPEED = 10;
const TURN_WOBBLE_SIZE = Math.PI / 50;
const SLIDE_WOBBLE_SIZE = 0.01;

/** While you hold the Roll button, the wobble speeds up and grows until it reaches these. */
const CHARGED_WOBBLE_SPEED_MULTIPLIER = 3;
const CHARGED_TURN_WOBBLE_SIZE = Math.PI / 35;
const CHARGED_SLIDE_WOBBLE_SIZE = 0.0125;

/**
 * Moves a number part of the way from one value to another. Amount 0 gives `from`, 1 gives `to`.
 */
function blend(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

function PreviewDie({
  spec,
  chargeStartedAt,
}: {
  spec: PreviewDieSpec;
  chargeStartedAt: number | null;
}) {
  const growingGroup = useRef<Group>(null);
  const wobblingGroup = useRef<Group>(null);
  const secondsShown = useRef(0);
  // Each die wobbles at a different moment, so they do not move in step.
  const [wobbleOffset] = useState(() => Math.random() * 5);

  useFrame((_state, secondsSinceLastFrame) => {
    const growing = growingGroup.current;
    const wobbling = wobblingGroup.current;
    if (!growing || !wobbling) return;

    // 0 when not charging, up to 1 when fully charged.
    const charge =
      chargeStartedAt === null
        ? 0
        : calculateChargeAmount((performance.now() - chargeStartedAt) / 1000);

    // The wobble clock runs faster while charging.
    secondsShown.current +=
      secondsSinceLastFrame * blend(1, CHARGED_WOBBLE_SPEED_MULTIPLIER, charge);
    const seconds = secondsShown.current;
    const turnWobbleSize = blend(TURN_WOBBLE_SIZE, CHARGED_TURN_WOBBLE_SIZE, charge);
    const slideWobbleSize = blend(SLIDE_WOBBLE_SIZE, CHARGED_SLIDE_WOBBLE_SIZE, charge);

    wobbling.rotation.y = Math.sin(seconds * TURN_WOBBLE_SPEED + wobbleOffset) * turnWobbleSize;
    wobbling.position.z = Math.cos(seconds * SLIDE_WOBBLE_SPEED + wobbleOffset) * slideWobbleSize;

    if (growing.scale.x < 1) {
      growing.scale.setScalar(Math.min(growing.scale.x + secondsSinceLastFrame * GROW_IN_SPEED, 1));
    }
  });

  return (
    <group ref={growingGroup} position={spec.position} scale={0}>
      <group ref={wobblingGroup}>
        <group rotation={spec.rotation}>
          <DieModel dieKind={spec.dieKind} />
        </group>
      </group>
    </group>
  );
}

interface PreviewDiceProps {
  pool: DicePool;
  /** When the Roll button was pressed (from performance.now()), or null when it is not held. */
  chargeStartedAt: number | null;
}

export function PreviewDice({ pool, chargeStartedAt }: PreviewDiceProps) {
  const previewDice = useMemo(() => createPreviewDice(pool), [pool]);

  return (
    <>
      {previewDice.map((previewDie) => (
        <PreviewDie key={previewDie.id} spec={previewDie} chargeStartedAt={chargeStartedAt} />
      ))}
    </>
  );
}
