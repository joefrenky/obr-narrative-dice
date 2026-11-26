/** Checks when a roll in the log makes the "someone rolled" sound. */
import { describe, expect, it } from 'vitest';
import type { SharedRoll } from '../owlbear/rollMessage';
import { shouldPlayRollSound } from './rollSound';

const NOW = 1_000_000_000_000;

/** Only the fields the decision uses are filled in. */
const OTHER_PLAYERS_ROLL = {
  rollId: 'new',
  playerId: 'someone-else',
  rolledAt: NOW - 1000,
} as SharedRoll;

const SITUATION = {
  latestRoll: OTHER_PLAYERS_ROLL,
  previousRollId: 'old',
  ownPlayerId: 'me',
  isLogOpen: true,
  isSoundOn: true,
  nowInMilliseconds: NOW,
};

describe('shouldPlayRollSound', () => {
  it('plays for a new roll from another player', () => {
    expect(shouldPlayRollSound(SITUATION)).toBe(true);
  });

  it('stays quiet for your own roll', () => {
    const ownRoll = { ...OTHER_PLAYERS_ROLL, playerId: 'me' } as SharedRoll;
    expect(shouldPlayRollSound({ ...SITUATION, latestRoll: ownRoll })).toBe(false);
  });

  it('stays quiet when the log is closed or the sound is off', () => {
    expect(shouldPlayRollSound({ ...SITUATION, isLogOpen: false })).toBe(false);
    expect(shouldPlayRollSound({ ...SITUATION, isSoundOn: false })).toBe(false);
  });

  it('stays quiet when the roll was already announced', () => {
    expect(shouldPlayRollSound({ ...SITUATION, previousRollId: 'new' })).toBe(false);
  });

  it('stays quiet for an old roll that was already in the log when the page loaded', () => {
    const oldRoll = { ...OTHER_PLAYERS_ROLL, rolledAt: NOW - 60_000 } as SharedRoll;
    expect(shouldPlayRollSound({ ...SITUATION, latestRoll: oldRoll })).toBe(false);
  });

  it('stays quiet when the log is empty', () => {
    expect(shouldPlayRollSound({ ...SITUATION, latestRoll: undefined })).toBe(false);
  });
});
