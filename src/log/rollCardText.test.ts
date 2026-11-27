/** Checks the tag and the spoken description of a roll card. */
import { describe, expect, it } from 'vitest';
import { createNoFixedSymbols } from '../dice/fixedSymbols';
import type { SharedRoll } from '../owlbear/rollMessage';
import { chooseRollTag, describeRollCard } from './rollCardText';

const NOW = 1_000_000_000_000;

function makeRoll(changes: Partial<SharedRoll>): SharedRoll {
  return {
    rollId: 'roll-1',
    rolledAt: NOW - 5 * 60 * 1000,
    playerId: 'player-1',
    playerName: 'Ana',
    playerColor: '#ff0000',
    rolls: [],
    fixedSymbols: createNoFixedSymbols(),
    summary: {
      netSuccessCount: -1,
      netAdvantageCount: 0,
      triumphCount: 0,
      despairCount: 0,
      lightSideCount: 0,
      darkSideCount: 0,
      hasOutcome: true,
      isSuccessful: false,
    },
    isFromGameMaster: false,
    isPrivate: false,
    ...changes,
  };
}

describe('chooseRollTag', () => {
  it('has no tag for a player rolling in public', () => {
    expect(chooseRollTag(makeRoll({}))).toBeNull();
  });

  it('tags a public roll from the GM', () => {
    expect(chooseRollTag(makeRoll({ isFromGameMaster: true }))).toBe('gm');
  });

  it('tags a private roll as private', () => {
    expect(chooseRollTag(makeRoll({ isPrivate: true }))).toBe('private');
  });

  it('shows a private roll from the GM as private, not as a GM roll', () => {
    expect(chooseRollTag(makeRoll({ isPrivate: true, isFromGameMaster: true }))).toBe('private');
  });
});

describe('describeRollCard', () => {
  it('says who rolled, how long ago, and the result', () => {
    expect(describeRollCard(makeRoll({}), NOW)).toBe('Ana, 5m ago. Failure. 1 net failure.');
  });

  it('mentions the GM and that a private roll is only seen by you', () => {
    const description = describeRollCard(
      makeRoll({ isFromGameMaster: true, isPrivate: true }),
      NOW,
    );
    expect(description).toBe(
      'Ana (GM), 5m ago. Private roll, only you can see it. Failure. 1 net failure.',
    );
  });
});
