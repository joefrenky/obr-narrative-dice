/**
 * Plays a quiet cue when another player's roll reaches the log while the log is open.
 * The sound follows the sound switch in the dice popover, which saves its setting in the browser.
 */
import { useEffect, useRef } from 'react';
import { playRollNotificationSound } from '../audio/diceSounds';
import { SOUND_ON_STORAGE_KEY } from '../owlbear/pluginId';
import type { SharedRoll } from '../owlbear/rollMessage';
import { shouldPlayRollSound } from './rollSound';
import { readStoredValue } from '../storage/useStoredValue';

/**
 * @param rolls The log, newest first.
 * @param isLogOpen Whether the log is open.
 * @param ownPlayerId Your Owlbear player id.
 */
export function useRollSound(
  rolls: readonly SharedRoll[],
  isLogOpen: boolean,
  ownPlayerId: string,
) {
  const latestRoll = rolls[0];
  const previousRollId = useRef<string | undefined>(undefined);

  useEffect(() => {
    const shouldPlay = shouldPlayRollSound({
      latestRoll,
      previousRollId: previousRollId.current,
      ownPlayerId,
      isLogOpen,
      // Read now, not when the page loaded, because the switch can change at any time.
      isSoundOn: readStoredValue(SOUND_ON_STORAGE_KEY, true),
      nowInMilliseconds: Date.now(),
    });
    previousRollId.current = latestRoll?.rollId;
    if (shouldPlay) void playRollNotificationSound();
  }, [latestRoll, isLogOpen, ownPlayerId]);
}
