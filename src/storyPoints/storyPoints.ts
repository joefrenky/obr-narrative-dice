/**
 * The story point pool the whole table shares: tokens with two sides, the light side for the
 * players and the dark side for the GM. Spending a token flips it to the other side.
 *
 * These are plain functions on plain numbers. Where the pool is kept (the room's metadata) is
 * handled in useStoryPointPool.ts.
 */

export interface StoryPointPool {
  /** Tokens showing the light side, which the players can spend. */
  lightPoints: number;
  /** Tokens showing the dark side, which the GM can spend. */
  darkPoints: number;
}

/** The two sides of a token: light is spent by the players, dark by the GM. */
export type PoolSide = 'light' | 'dark';

/** Who each side belongs to, as shown on the pill and in the settings. */
export const POOL_SIDE_OWNERS: Record<PoolSide, string> = { light: 'Players', dark: 'GM' };

/** The same owners inside a sentence, such as "Spend one of the players' points". */
export const POOL_SIDE_OWNERS_IN_SENTENCES: Record<
  PoolSide,
  { plain: string; possessive: string }
> = {
  light: { plain: 'The players', possessive: "the players'" },
  dark: { plain: 'The GM', possessive: "the GM's" },
};

/** Neither side holds more than this, which keeps the numbers short enough for the pill. */
export const MOST_POINTS_PER_SIDE = 99;

/** A pool with no tokens on either side. */
export function createEmptyStoryPointPool(): StoryPointPool {
  return { lightPoints: 0, darkPoints: 0 };
}

/** Keeps a count between zero and the most a side may hold. */
function limitCount(count: number): number {
  return Math.min(MOST_POINTS_PER_SIDE, Math.max(0, count));
}

/** A count from outside is only used if it is a whole number in range, otherwise it is 0. */
function readCount(value: unknown): number {
  const isValid =
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MOST_POINTS_PER_SIDE;
  return isValid ? value : 0;
}

/**
 * Reads a pool that was saved in the room. Other extensions share the room's metadata and
 * anybody can write to it, so nothing in it is trusted: anything that is not a sensible count
 * becomes 0, and a missing or broken value is an empty pool.
 */
export function readStoryPointPool(value: unknown): StoryPointPool {
  if (typeof value !== 'object' || value === null) return createEmptyStoryPointPool();
  const savedPool = value as Record<string, unknown>;
  return {
    lightPoints: readCount(savedPool.lightPoints),
    darkPoints: readCount(savedPool.darkPoints),
  };
}

/**
 * Spends one token from the given side, which flips it to the other side. If that side has
 * none, or the other side is full, nothing changes.
 */
export function spendPoint(pool: StoryPointPool, side: PoolSide): StoryPointPool {
  const spentFrom = side === 'light' ? pool.lightPoints : pool.darkPoints;
  const receivedBy = side === 'light' ? pool.darkPoints : pool.lightPoints;
  if (spentFrom === 0 || receivedBy >= MOST_POINTS_PER_SIDE) return pool;

  return side === 'light'
    ? { lightPoints: pool.lightPoints - 1, darkPoints: pool.darkPoints + 1 }
    : { lightPoints: pool.lightPoints + 1, darkPoints: pool.darkPoints - 1 };
}

/** Adds tokens to one side, or takes them away with a negative change, never going out of range. */
export function changePoints(pool: StoryPointPool, side: PoolSide, change: number): StoryPointPool {
  return side === 'light'
    ? { ...pool, lightPoints: limitCount(pool.lightPoints + change) }
    : { ...pool, darkPoints: limitCount(pool.darkPoints + change) };
}
