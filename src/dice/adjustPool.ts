/**
 * Upgrading and downgrading dice in a pool.
 *
 * Rules used here (TO CHECK against the rulebook before release):
 *  - Upgrading ability: swap an ability die for a proficiency die. If there is
 *    no ability die to swap, add a new ability die instead.
 *  - Upgrading difficulty: swap a difficulty die for a challenge die. If there
 *    is no difficulty die to swap, add a new difficulty die instead.
 *  - Downgrading ability: swap a proficiency die for an ability die. If there
 *    is no proficiency die, nothing happens.
 *  - Downgrading difficulty: swap a challenge die for a difficulty die. If
 *    there is no challenge die, nothing happens.
 *  - A downgrade never removes a plain die. Removing dice is a different
 *    effect ("decrease"), handled by the pool builder.
 *
 * Every function returns a new pool and leaves the one you pass in unchanged.
 */
import type { DicePool, DieKind } from './dieTypes';

/**
 * Upgrades dice one step at a time.
 * `basicKind` is the plain die (ability or difficulty) and `strongKind` is its upgraded form.
 */
function upgradeDice(
  pool: DicePool,
  basicKind: DieKind,
  strongKind: DieKind,
  upgradeCount: number,
): DicePool {
  const upgradedPool = { ...pool };

  for (let step = 0; step < upgradeCount; step++) {
    if (upgradedPool[basicKind] > 0) {
      // Swap one plain die for a strong one.
      upgradedPool[basicKind] -= 1;
      upgradedPool[strongKind] += 1;
    } else {
      // Nothing to swap, so the upgrade adds a plain die.
      upgradedPool[basicKind] += 1;
    }
  }

  return upgradedPool;
}

/**
 * Downgrades dice one step at a time.
 * `basicKind` is the plain die (ability or difficulty) and `strongKind` is its upgraded form.
 */
function downgradeDice(
  pool: DicePool,
  basicKind: DieKind,
  strongKind: DieKind,
  downgradeCount: number,
): DicePool {
  const downgradedPool = { ...pool };

  for (let step = 0; step < downgradeCount; step++) {
    if (downgradedPool[strongKind] > 0) {
      // Swap one strong die back to a plain one.
      downgradedPool[strongKind] -= 1;
      downgradedPool[basicKind] += 1;
    }
    // With no strong die left, the downgrade does nothing. It never removes a plain die.
  }

  return downgradedPool;
}

/** Upgrades the ability dice in a pool, by one step unless you say otherwise. */
export function upgradeAbility(pool: DicePool, upgradeCount = 1): DicePool {
  return upgradeDice(pool, 'ability', 'proficiency', upgradeCount);
}

/** Downgrades the ability dice in a pool, by one step unless you say otherwise. */
export function downgradeAbility(pool: DicePool, downgradeCount = 1): DicePool {
  return downgradeDice(pool, 'ability', 'proficiency', downgradeCount);
}

/** Upgrades the difficulty dice in a pool, by one step unless you say otherwise. */
export function upgradeDifficulty(pool: DicePool, upgradeCount = 1): DicePool {
  return upgradeDice(pool, 'difficulty', 'challenge', upgradeCount);
}

/** Downgrades the difficulty dice in a pool, by one step unless you say otherwise. */
export function downgradeDifficulty(pool: DicePool, downgradeCount = 1): DicePool {
  return downgradeDice(pool, 'difficulty', 'challenge', downgradeCount);
}
