/**
 * The roll log as this page sees it. The background page keeps the real log and sends it to
 * every page on this player's side whenever it changes. This asks for it when the page opens,
 * because the page missed everything sent before that.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect, useState } from 'react';
import { LOG_REQUEST_CHANNEL, LOG_STATE_CHANNEL } from '../owlbear/pluginId';
import type { SharedRoll } from '../owlbear/rollMessage';

/** @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer). */
export function useRollLog(isInOwlbear: boolean): SharedRoll[] {
  const [rolls, setRolls] = useState<SharedRoll[]>([]);

  useEffect(() => {
    if (!isInOwlbear) return;

    const stopListening = OBR.broadcast.onMessage(LOG_STATE_CHANNEL, (event) => {
      // This comes from our own background page, so it is trusted. This only guards the shape.
      if (Array.isArray(event.data)) setRolls(event.data as SharedRoll[]);
    });
    // Listening comes first, so the answer to this request cannot be missed.
    void OBR.broadcast.sendMessage(LOG_REQUEST_CHANNEL, null, { destination: 'LOCAL' });

    return stopListening;
  }, [isInOwlbear]);

  return rolls;
}
