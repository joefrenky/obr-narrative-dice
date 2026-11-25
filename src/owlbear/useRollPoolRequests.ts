/**
 * Lets the dice popover roll a pool that another page asked for (the roll again button on a
 * log card). The background page passes the pool on. If the popover was closed when it was
 * asked, the background page opens it and keeps the pool, so this asks for it when it starts.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect, useEffectEvent } from 'react';
import { readDicePool } from '../dice/readDicePool';
import type { DicePool } from '../dice/dieTypes';
import { ROLL_POOL_CHANNEL, ROLL_POOL_REQUEST_CHANNEL } from './pluginId';

/**
 * @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer).
 * @param onRollPool Called with each pool that should be rolled.
 */
export function useRollPoolRequests(isInOwlbear: boolean, onRollPool: (pool: DicePool) => void) {
  // The newest version of the function is always used, without listening again each time.
  const rollPool = useEffectEvent(onRollPool);

  useEffect(() => {
    if (!isInOwlbear) return;

    const stopListening = OBR.broadcast.onMessage(ROLL_POOL_CHANNEL, (event) => {
      const pool = readDicePool(event.data);
      if (pool) rollPool(pool);
    });
    // Listening comes first, so the answer to this request cannot be missed.
    void OBR.broadcast.sendMessage(ROLL_POOL_REQUEST_CHANNEL, null, { destination: 'LOCAL' });

    return stopListening;
  }, [isInOwlbear]);
}
