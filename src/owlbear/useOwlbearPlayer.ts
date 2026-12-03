/**
 * Finds out who the person using the page is, when the page runs inside Owlbear Rodeo.
 *
 * Outside Owlbear (for example when you open the page on its own to try it),
 * there is no player, so `isInOwlbear` is false and `player` is a plain stand-in.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect, useState } from 'react';
import type { RollingPlayer } from './rollMessage';

/** Used when the page is not inside Owlbear. */
const STAND_IN_PLAYER: RollingPlayer = {
  playerId: 'local',
  playerName: 'You',
  playerColor: '#888888',
};

interface OwlbearPlayerInfo {
  /** True once the page has loaded inside Owlbear and Owlbear is ready. */
  isInOwlbear: boolean;
  player: RollingPlayer;
}

/** Gives the current player, kept up to date when they change their name or color. */
export function useOwlbearPlayer(): OwlbearPlayerInfo {
  const [isInOwlbear, setIsInOwlbear] = useState(false);
  const [player, setPlayer] = useState<RollingPlayer>(STAND_IN_PLAYER);

  useEffect(() => {
    if (!OBR.isAvailable) return;

    // OBR.onReady cannot be undone, so remember if this effect has already ended.
    let hasEnded = false;
    let stopListening: (() => void) | undefined;

    /** Reads the player's name and color again, which happens when they change them. */
    async function loadPlayer() {
      const [playerId, playerName, playerColor] = await Promise.all([
        OBR.player.getId(),
        OBR.player.getName(),
        OBR.player.getColor(),
      ]);
      if (!hasEnded) setPlayer({ playerId, playerName, playerColor });
    }

    OBR.onReady(() => {
      if (hasEnded) return;
      setIsInOwlbear(true);
      void loadPlayer();
      stopListening = OBR.player.onChange(() => void loadPlayer());
    });

    return () => {
      hasEnded = true;
      stopListening?.();
    };
  }, []);

  return { isInOwlbear, player };
}
