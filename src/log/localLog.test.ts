/** Checks this browser's saved copy of the log: packing, reading back, expiry and damaged data. */
import { describe, expect, it } from 'vitest';
import { DIE_FACES } from '../dice/dieFaces';
import type { SingleDieRoll } from '../dice/dieTypes';
import { createNoFixedSymbols } from '../dice/fixedSymbols';
import { createRollMessage, MOST_ROLLS_IN_LOG, readRollMessage } from '../owlbear/rollMessage';
import type { SharedRoll } from '../owlbear/rollMessage';
import { LOCAL_LOG_EXPIRY_MILLISECONDS, packLog, unpackLog } from './localLog';

const NOW = 2_000_000_000_000;
const PLAYER = { playerId: 'p1', playerName: 'Ana', playerColor: '#ff8800' };

/** Makes a roll the way real rolls are made, so it has gone through the message checks. */
function makeRoll(
  rollId: string,
  rolledAt: number = NOW - 1000,
  flags: Partial<Pick<SharedRoll, 'isFromGameMaster' | 'isPrivate'>> = {},
  fixedSymbols = createNoFixedSymbols(),
): SharedRoll {
  const face = DIE_FACES.ability[3];
  if (!face) throw new Error('The ability die has no fourth face');
  const dice: SingleDieRoll[] = [{ dieKind: 'ability', faceIndex: 3, face }];
  const roll = readRollMessage({
    ...createRollMessage(PLAYER, dice, fixedSymbols, rolledAt),
    rollId,
  });
  if (!roll) throw new Error('The test roll was not valid');
  return { ...roll, ...flags };
}

/** What a saved copy looks like after it has been through JSON, as it is in storage. */
function throughStorage(rolls: SharedRoll[]): unknown {
  return JSON.parse(JSON.stringify(packLog(rolls)));
}

describe('packLog and unpackLog', () => {
  it('give back the same rolls, with their flags and added symbols', () => {
    const rolls = [
      makeRoll('b', NOW - 500, { isPrivate: true }, { ...createNoFixedSymbols(), advantage: 2 }),
      makeRoll('a', NOW - 900, { isFromGameMaster: true }),
    ];
    expect(unpackLog(throughStorage(rolls), NOW)).toEqual(rolls);
  });

  it('drops rolls older than the expiry', () => {
    const old = makeRoll('old', NOW - LOCAL_LOG_EXPIRY_MILLISECONDS - 1);
    const recent = makeRoll('recent', NOW - LOCAL_LOG_EXPIRY_MILLISECONDS + 1000);
    expect(unpackLog(throughStorage([recent, old]), NOW).map((roll) => roll.rollId)).toEqual([
      'recent',
    ]);
  });

  it('keeps only the newest rolls', () => {
    const rolls = Array.from({ length: MOST_ROLLS_IN_LOG + 5 }, (_unused, rollNumber) =>
      makeRoll(`roll-${rollNumber}`),
    );
    const unpacked = unpackLog(throughStorage(rolls), NOW);
    expect(unpacked).toHaveLength(MOST_ROLLS_IN_LOG);
    expect(unpacked[0]?.rollId).toBe('roll-0');
  });
});

describe('unpackLog skips what it cannot read', () => {
  it('gives nothing for things that are not a saved log', () => {
    expect(unpackLog(undefined, NOW)).toEqual([]);
    expect(unpackLog('log', NOW)).toEqual([]);
    expect(unpackLog([], NOW)).toEqual([]);
    expect(unpackLog({ version: 2, rolls: [] }, NOW)).toEqual([]);
    expect(unpackLog({ version: 1, rolls: 'x' }, NOW)).toEqual([]);
  });

  it('skips a damaged roll and keeps the good ones', () => {
    const good = packLog([makeRoll('a')]);
    const damaged = { ...good, rolls: [{ rollId: 'bad' }, 'text', ...good.rolls] };
    expect(unpackLog(damaged, NOW).map((roll) => roll.rollId)).toEqual(['a']);
  });
});

describe('the light and dark die in the saved log', () => {
  it('round-trips a roll made with it', () => {
    const face = DIE_FACES.force[9];
    if (!face) throw new Error('The light and dark die has no tenth face');
    const dice: SingleDieRoll[] = [{ dieKind: 'force', faceIndex: 9, face }];
    const roll = readRollMessage(
      createRollMessage(PLAYER, dice, createNoFixedSymbols(), NOW - 1000),
    );
    if (!roll) throw new Error('The test roll was not valid');
    const [restored] = unpackLog(throughStorage([roll]), NOW);
    expect(restored?.rolls[0]?.face.lightSide).toBe(2);
  });
});
