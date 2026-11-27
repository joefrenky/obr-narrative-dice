/** Checks the short pool description shown in the log and the tray. */
import { describe, expect, it } from 'vitest';
import { createEmptyPool } from './dieFaces';
import { describePool } from './formatPool';

describe('describePool', () => {
  it('says there are no dice for an empty pool', () => {
    expect(describePool(createEmptyPool())).toBe('No dice');
  });

  it('puts helpful dice against opposing dice', () => {
    const pool = { ...createEmptyPool(), ability: 2, difficulty: 1 };
    expect(describePool(pool)).toBe('2 ability  vs  1 difficulty');
  });

  it('adds light and dark dice at the end', () => {
    const pool = { ...createEmptyPool(), ability: 1, force: 2 };
    expect(describePool(pool)).toBe('1 ability, 2 light and dark');
  });

  it('describes a pool of only light and dark dice', () => {
    expect(describePool({ ...createEmptyPool(), force: 1 })).toBe('1 light and dark');
  });
});
