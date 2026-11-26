/**
 * Sends your finished rolls to everyone in the Owlbear room, you included. A private roll
 * goes only to your own pages instead, so it shows in your log and nobody else's.
 * The background page (see src/background) receives them and keeps the roll log.
 *
 * Outside Owlbear there is nobody to send to, so nothing happens.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useCallback } from 'react';
import type { DieFace, SingleDieRoll } from '../dice/dieTypes';
import { PRIVATE_ROLL_CHANNEL, ROLL_CHANNEL } from './pluginId';
import { createRollMessage } from './rollMessage';
import type { RollingPlayer } from './rollMessage';

/**
 * @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer).
 * @returns A function that sends a finished roll to everyone, or with `'private'` to your own
 * pages only.
 */
export function useShareRoll(isInOwlbear: boolean) {
  return useCallback(
    (
      player: RollingPlayer,
      rolls: SingleDieRoll[],
      fixedSymbols: DieFace,
      audience: 'everyone' | 'private',
    ) => {
      if (!isInOwlbear) return;
      const message = createRollMessage(player, rolls, fixedSymbols);
      if (audience === 'private') {
        void OBR.broadcast.sendMessage(PRIVATE_ROLL_CHANNEL, message, { destination: 'LOCAL' });
      } else {
        void OBR.broadcast.sendMessage(ROLL_CHANNEL, message, { destination: 'ALL' });
      }
    },
    [isInOwlbear],
  );
}
