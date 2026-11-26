/** Checks the roll log store: adding rolls, ignoring repeats and telling listeners. */
import { describe, expect, it, vi } from 'vitest';
import { createRollMessage, readRollMessage } from '../owlbear/rollMessage';
import type { SharedRoll } from '../owlbear/rollMessage';
import { DIE_FACES } from '../dice/dieFaces';
import { createRollLog } from './rollLog';

const PLAYER = { playerId: 'p1', playerName: 'Ana', playerColor: '#ff8800' };

/** Makes a valid roll with a unique id, by going through the same message path real rolls take. */
function makeRoll(): SharedRoll {
  const abilityFace = DIE_FACES.ability[0];
  if (!abilityFace) throw new Error('The ability die has no faces');
  const message = createRollMessage(PLAYER, [
    { dieKind: 'ability', faceIndex: 0, face: abilityFace },
  ]);
  const roll = readRollMessage(message);
  if (!roll) throw new Error('The test roll was not valid');
  return roll;
}

describe('createRollLog', () => {
  it('starts empty', () => {
    expect(createRollLog().getRolls()).toEqual([]);
  });

  it('keeps the newest roll first', () => {
    const log = createRollLog();
    const firstRoll = makeRoll();
    const secondRoll = makeRoll();
    log.addRoll(firstRoll);
    log.addRoll(secondRoll);
    expect(log.getRolls()).toEqual([secondRoll, firstRoll]);
  });

  it('tells listeners about a new roll, but not about a repeat', () => {
    const log = createRollLog();
    const listener = vi.fn();
    log.subscribe(listener);
    const roll = makeRoll();
    log.addRoll(roll);
    log.addRoll(roll);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('can be cleared, and tells listeners once', () => {
    const log = createRollLog();
    log.addRoll(makeRoll());
    const listener = vi.fn();
    log.subscribe(listener);
    log.clear();
    log.clear();
    expect(log.getRolls()).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('stops telling a listener once it has unsubscribed', () => {
    const log = createRollLog();
    const listener = vi.fn();
    const unsubscribe = log.subscribe(listener);
    unsubscribe();
    log.addRoll(makeRoll());
    expect(listener).not.toHaveBeenCalled();
  });

  it('can be filled from a saved copy without telling listeners', () => {
    const log = createRollLog();
    const listener = vi.fn();
    log.subscribe(listener);
    const savedRoll = makeRoll();
    log.load([savedRoll]);
    expect(log.getRolls()).toEqual([savedRoll]);
    expect(listener).not.toHaveBeenCalled();
  });

  it('removes the rolls made at or before a time, and tells listeners only if some were removed', () => {
    const log = createRollLog();
    const olderRoll = { ...makeRoll(), rolledAt: 1000 };
    const newerRoll = { ...makeRoll(), rolledAt: 2000 };
    log.load([newerRoll, olderRoll]);
    const listener = vi.fn();
    log.subscribe(listener);

    log.clearBefore(500);
    expect(listener).not.toHaveBeenCalled();

    log.clearBefore(1000);
    expect(log.getRolls()).toEqual([newerRoll]);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
