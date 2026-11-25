/**
 * Sends your finished rolls to everyone in the Owlbear room, you included.
 * The background page (see src/background) receives them and keeps the roll log.
 *
 * Outside Owlbear there is nobody to send to, so nothing happens.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useCallback } from 'react';
import type { SingleDieRoll } from '../dice/dieTypes';
import { ROLL_CHANNEL } from './pluginId';
import { createRollMessage } from './rollMessage';
import type { RollingPlayer } from './rollMessage';

/**
 * @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer).
 * @returns A function that sends a finished roll to everyone.
 */
export function useShareRoll(isInOwlbear: boolean) {
  return useCallback(
    (player: RollingPlayer, rolls: SingleDieRoll[]) => {
      if (!isInOwlbear) return;
      const message = createRollMessage(player, rolls);
      void OBR.broadcast.sendMessage(ROLL_CHANNEL, message, { destination: 'ALL' });
    },
    [isInOwlbear],
  );
}
