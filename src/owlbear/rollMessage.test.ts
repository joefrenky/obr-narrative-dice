/** Checks that rolls survive the trip over the network, and that bad messages are thrown away. */
import { describe, expect, it } from 'vitest';
import { DIE_FACES } from '../dice/dieFaces';
import type { SingleDieRoll } from '../dice/dieTypes';
import { createNoFixedSymbols } from '../dice/fixedSymbols';
import { addRollToLog, createRollMessage, readRollMessage } from './rollMessage';
import type { RollingPlayer } from './rollMessage';

const PLAYER: RollingPlayer = { playerId: 'abc', playerName: 'Frank', playerColor: '#ff8800' };

/** A roll of one ability die that landed on the given face. */
function rollAbilityDie(faceIndex: number): SingleDieRoll {
  const face = DIE_FACES.ability[faceIndex];
  if (!face) throw new Error('Test used a face that does not exist');
  return { dieKind: 'ability', faceIndex, face };
}

describe('createRollMessage and readRollMessage', () => {
  it('give back the same roll that was sent', () => {
    const rolls = [rollAbilityDie(0), rollAbilityDie(3)];
    const message = createRollMessage(PLAYER, rolls, createNoFixedSymbols(), 1000);
    // Sending goes through JSON, so test that as well.
    const received = readRollMessage(JSON.parse(JSON.stringify(message)));
    expect(received?.rolls).toEqual(rolls);
    expect(received?.playerName).toBe('Frank');
    expect(received?.rolledAt).toBe(1000);
  });

  it('works out the summary itself', () => {
    const message = createRollMessage(PLAYER, [rollAbilityDie(0)]);
    const received = readRollMessage({ ...message, summary: { isSuccessful: 'yes' } });
    expect(received?.summary.netSuccessCount).toBeTypeOf('number');
  });

  it('does not believe a message that says its sender is a GM', () => {
    const message = createRollMessage(PLAYER, [rollAbilityDie(0)]);
    const received = readRollMessage({
      ...message,
      isFromGameMaster: true,
      isPrivate: true,
    });
    expect(received?.isFromGameMaster).toBe(false);
    expect(received?.isPrivate).toBe(false);
  });

  it('carries the symbols added by hand, and counts them in the summary', () => {
    const fixedSymbols = { ...createNoFixedSymbols(), success: 2, advantage: 1 };
    const message = createRollMessage(PLAYER, [rollAbilityDie(0)], fixedSymbols);
    const received = readRollMessage(JSON.parse(JSON.stringify(message)));
    expect(received?.fixedSymbols).toEqual(fixedSymbols);
    expect(received?.summary.netSuccessCount).toBeGreaterThanOrEqual(2);
    expect(received?.summary.netAdvantageCount).toBeGreaterThanOrEqual(1);
  });

  it('accepts a message from an older version that has no added symbols', () => {
    const oldMessage: Record<string, unknown> = {
      ...createRollMessage(PLAYER, [rollAbilityDie(0)]),
    };
    delete oldMessage.fixedSymbols;
    expect(readRollMessage(oldMessage)?.fixedSymbols).toEqual(createNoFixedSymbols());
  });

  it('gives every roll a different id', () => {
    const first = createRollMessage(PLAYER, [rollAbilityDie(0)]);
    const second = createRollMessage(PLAYER, [rollAbilityDie(0)]);
    expect(first.rollId).not.toBe(second.rollId);
  });
});

describe('readRollMessage throws away bad messages', () => {
  const goodMessage = createRollMessage(PLAYER, [rollAbilityDie(1)]);

  it('rejects added symbols that are not whole numbers from 0 to 9', () => {
    const bad = (fixedSymbols: unknown) => readRollMessage({ ...goodMessage, fixedSymbols });
    expect(bad('lots')).toBeNull();
    expect(bad({ ...createNoFixedSymbols(), success: -1 })).toBeNull();
    expect(bad({ ...createNoFixedSymbols(), success: 10 })).toBeNull();
    expect(bad({ ...createNoFixedSymbols(), success: 1.5 })).toBeNull();
    expect(bad({ success: 1 })).toBeNull();
  });

  it('rejects things that are not messages', () => {
    expect(readRollMessage(null)).toBeNull();
    expect(readRollMessage('hello')).toBeNull();
    expect(readRollMessage([1, 2])).toBeNull();
    expect(readRollMessage({})).toBeNull();
  });

  it('rejects an unknown kind of die', () => {
    expect(
      readRollMessage({ ...goodMessage, dice: [{ dieKind: 'd20', faceIndex: 0 }] }),
    ).toBeNull();
  });

  it('rejects a face that does not exist', () => {
    expect(
      readRollMessage({ ...goodMessage, dice: [{ dieKind: 'ability', faceIndex: 99 }] }),
    ).toBeNull();
    expect(
      readRollMessage({ ...goodMessage, dice: [{ dieKind: 'ability', faceIndex: -1 }] }),
    ).toBeNull();
    expect(
      readRollMessage({ ...goodMessage, dice: [{ dieKind: 'ability', faceIndex: 1.5 }] }),
    ).toBeNull();
  });

  it('rejects no dice, and far too many dice', () => {
    expect(readRollMessage({ ...goodMessage, dice: [] })).toBeNull();
    const manyDice = Array.from({ length: 100 }, () => ({ dieKind: 'ability', faceIndex: 0 }));
    expect(readRollMessage({ ...goodMessage, dice: manyDice })).toBeNull();
  });

  it('cuts long names short and replaces a bad color', () => {
    const received = readRollMessage({
      ...goodMessage,
      playerName: 'x'.repeat(500),
      playerColor: 'url(javascript:alert(1))',
    });
    expect(received?.playerName).toHaveLength(40);
    expect(received?.playerColor).toBe('#888888');
  });

  it('gives an empty name a plain one', () => {
    expect(readRollMessage({ ...goodMessage, playerName: '   ' })?.playerName).toBe('Player');
  });
});

describe('addRollToLog', () => {
  function makeRoll(rollId: string) {
    const roll = readRollMessage({ ...createRollMessage(PLAYER, [rollAbilityDie(0)]), rollId });
    if (!roll) throw new Error('Test roll was rejected');
    return roll;
  }

  it('puts the newest roll first', () => {
    const log = addRollToLog([makeRoll('a')], makeRoll('b'));
    expect(log.map((roll) => roll.rollId)).toEqual(['b', 'a']);
  });

  it('ignores a roll that is already there', () => {
    const log = addRollToLog([makeRoll('a')], makeRoll('a'));
    expect(log).toHaveLength(1);
  });

  it('keeps only the newest rolls', () => {
    let log = [makeRoll('a')];
    log = addRollToLog(log, makeRoll('b'), 2);
    log = addRollToLog(log, makeRoll('c'), 2);
    expect(log.map((roll) => roll.rollId)).toEqual(['c', 'b']);
  });
});

describe('the light and dark die in messages', () => {
  function rollLightAndDarkDie(faceIndex: number): SingleDieRoll {
    const face = DIE_FACES.force[faceIndex];
    if (!face) throw new Error('Test used a face that does not exist');
    return { dieKind: 'force', faceIndex, face };
  }

  it('survives the trip and is counted as light or dark', () => {
    const message = createRollMessage(PLAYER, [rollLightAndDarkDie(11), rollLightAndDarkDie(0)]);
    const received = readRollMessage(JSON.parse(JSON.stringify(message)));
    expect(received?.summary.lightSideCount).toBe(2);
    expect(received?.summary.darkSideCount).toBe(1);
    expect(received?.summary.hasOutcome).toBe(false);
  });

  it('is rejected when the face number does not exist', () => {
    const message = createRollMessage(PLAYER, [rollLightAndDarkDie(0)]);
    expect(readRollMessage({ ...message, dice: [{ dieKind: 'force', faceIndex: 12 }] })).toBeNull();
  });

  it('still reads a message that was sent before the die existed', () => {
    const message = createRollMessage(PLAYER, [rollAbilityDie(0)]);
    const olderFixedSymbols = {
      success: 0,
      failure: 0,
      advantage: 0,
      threat: 0,
      triumph: 0,
      despair: 0,
    };
    expect(readRollMessage({ ...message, fixedSymbols: olderFixedSymbols })).not.toBeNull();
  });
});
