/** Checks counting the rolls you have not seen yet. */
import { describe, expect, it } from 'vitest';
import type { SharedRoll } from '../owlbear/rollMessage';
import { countUnseenRolls } from './unseenRolls';

/** Only the id matters here, so the rest of the roll is left out. */
function rollWithId(rollId: string): SharedRoll {
  return { rollId } as SharedRoll;
}

const LOG = [rollWithId('c'), rollWithId('b'), rollWithId('a')];

describe('countUnseenRolls', () => {
  it('counts the rolls newer than the last one seen', () => {
    expect(countUnseenRolls(LOG, 'b')).toBe(1);
  });

  it('counts nothing when the newest roll has been seen', () => {
    expect(countUnseenRolls(LOG, 'c')).toBe(0);
  });

  it('counts every roll when nothing has been seen', () => {
    expect(countUnseenRolls(LOG, null)).toBe(3);
  });

  it('counts every roll when the last seen roll is no longer in the log', () => {
    expect(countUnseenRolls(LOG, 'gone')).toBe(3);
  });

  it('counts nothing for an empty log', () => {
    expect(countUnseenRolls([], 'a')).toBe(0);
  });
});
