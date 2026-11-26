/**
 * Sends your finished rolls to everyone in the Owlbear room, you included. A GM's hidden roll
 * goes only to the GM's own pages instead, so it shows in the GM's log and nobody else's.
 * The background page (see src/background) receives them and keeps the roll log.
 *
 * Outside Owlbear there is nobody to send to, so nothing happens.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useCallback } from 'react';
import type { DieFace, SingleDieRoll } from '../dice/dieTypes';
import { GM_ONLY_ROLL_CHANNEL, ROLL_CHANNEL } from './pluginId';
import { createRollMessage } from './rollMessage';
import type { RollingPlayer } from './rollMessage';

/**
 * @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer).
 * @returns A function that sends a finished roll to everyone, or with `'gm-only'` to the GM's
 * own pages only (the background page ignores that unless the sender is a GM).
 */
export function useShareRoll(isInOwlbear: boolean) {
  return useCallback(
    (
      player: RollingPlayer,
      rolls: SingleDieRoll[],
      fixedSymbols: DieFace,
      audience: 'everyone' | 'gm-only',
    ) => {
      if (!isInOwlbear) return;
      const message = createRollMessage(player, rolls, fixedSymbols);
      if (audience === 'gm-only') {
        void OBR.broadcast.sendMessage(GM_ONLY_ROLL_CHANNEL, message, { destination: 'LOCAL' });
      } else {
        void OBR.broadcast.sendMessage(ROLL_CHANNEL, message, { destination: 'ALL' });
      }
    },
    [isInOwlbear],
  );
}
