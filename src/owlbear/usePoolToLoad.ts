/**
 * Lets the dice popover load a pool that another page asked for (the reroll button on a log
 * card). The pool is only put in the tray, so you can change it before rolling. The background
 * page passes the pool on. If the popover was closed when it was asked, the background page
 * opens it and keeps the pool, so this asks for it when it starts.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect, useEffectEvent } from 'react';
import { readPoolToLoad } from '../dice/readPoolToLoad';
import type { PoolToLoad } from '../dice/readPoolToLoad';
import { POOL_TO_LOAD_CHANNEL, POOL_TO_LOAD_REQUEST_CHANNEL } from './pluginId';

/**
 * @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer).
 * @param onLoadPool Called with each pool (and its added symbols) that should be loaded.
 */
export function usePoolToLoad(isInOwlbear: boolean, onLoadPool: (toLoad: PoolToLoad) => void) {
  // The newest version of the function is always used, without listening again each time.
  const loadPool = useEffectEvent(onLoadPool);

  useEffect(() => {
    if (!isInOwlbear) return;

    const stopListening = OBR.broadcast.onMessage(POOL_TO_LOAD_CHANNEL, (event) => {
      const toLoad = readPoolToLoad(event.data);
      if (toLoad) loadPool(toLoad);
    });
    // Listening comes first, so the answer to this request cannot be missed.
    void OBR.broadcast.sendMessage(POOL_TO_LOAD_REQUEST_CHANNEL, null, { destination: 'LOCAL' });

    return stopListening;
  }, [isInOwlbear]);
}
