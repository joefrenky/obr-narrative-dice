/**
 * The shared roll log. Every finished roll is sent to everyone in the room,
 * and everyone's page adds it to its own copy of the log.
 *
 * Outside Owlbear there is nobody to send to, so a roll goes straight into
 * your own log. That way the page works the same when you try it on its own.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useCallback, useEffect, useState } from 'react';
import type { SingleDieRoll } from '../dice/dieTypes';
import { ROLL_CHANNEL } from './pluginId';
import { addRollToLog, createRollMessage, readRollMessage } from './rollMessage';
import type { RollingPlayer, SharedRoll } from './rollMessage';

export interface SharedRolls {
  /** The newest roll first. */
  log: SharedRoll[];
  /** Sends a finished roll to everyone, including you. */
  shareRoll: (player: RollingPlayer, rolls: SingleDieRoll[]) => void;
}

/** @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer). */
export function useSharedRolls(isInOwlbear: boolean): SharedRolls {
  const [log, setLog] = useState<SharedRoll[]>([]);

  // Listen for rolls from everyone, once Owlbear is ready.
  useEffect(() => {
    if (!isInOwlbear) return;
    return OBR.broadcast.onMessage(ROLL_CHANNEL, (event) => {
      const receivedRoll = readRollMessage(event.data);
      if (receivedRoll) setLog((currentLog) => addRollToLog(currentLog, receivedRoll));
    });
  }, [isInOwlbear]);

  const shareRoll = useCallback(
    (player: RollingPlayer, rolls: SingleDieRoll[]) => {
      const message = createRollMessage(player, rolls);
      if (isInOwlbear) {
        // "ALL" includes you, so your own roll comes back through the listener above.
        void OBR.broadcast.sendMessage(ROLL_CHANNEL, message, { destination: 'ALL' });
      } else {
        const ownRoll = readRollMessage(message);
        if (ownRoll) setLog((currentLog) => addRollToLog(currentLog, ownRoll));
      }
    },
    [isInOwlbear],
  );

  return { log, shareRoll };
}
