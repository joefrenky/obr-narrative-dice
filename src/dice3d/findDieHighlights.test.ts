/** Checks which dice get a highlight once the throw has settled. */
import { describe, expect, it } from 'vitest';
import type { DieFace, SingleDieRoll } from '../dice/dieTypes';
import type { ThrownDieSpec } from './diceThrow';
import { findDieHighlights } from './findDieHighlights';

const BLANK_FACE: DieFace = {
  success: 0,
  failure: 0,
  advantage: 0,
  threat: 0,
  triumph: 0,
  despair: 0,
  lightSide: 0,
  darkSide: 0,
};

function makeRoll(faceChanges: Partial<DieFace>): SingleDieRoll {
  return { dieKind: 'ability', faceIndex: 0, face: { ...BLANK_FACE, ...faceChanges } };
}

function makeThrownDie(id: string): ThrownDieSpec {
  return {
    id,
    dieKind: 'ability',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    linearVelocity: [0, 0, 0],
    angularVelocity: [0, 0, 0],
  };
}

describe('findDieHighlights', () => {
  it('fades blank dice and makes triumph and despair glow', () => {
    const thrownDice = [makeThrownDie('first'), makeThrownDie('second'), makeThrownDie('third')];
    const rolls = [makeRoll({}), makeRoll({ triumph: 1 }), makeRoll({ despair: 1 })];
    expect(findDieHighlights(rolls, thrownDice)).toEqual({
      first: 'blank',
      second: 'triumph',
      third: 'despair',
    });
  });

  it('leaves out dice with nothing special', () => {
    const rolls = [makeRoll({ success: 1 })];
    expect(findDieHighlights(rolls, [makeThrownDie('only')])).toEqual({});
  });

  it('ignores a roll that has no thrown die at its position', () => {
    expect(findDieHighlights([makeRoll({})], [])).toEqual({});
  });
});
