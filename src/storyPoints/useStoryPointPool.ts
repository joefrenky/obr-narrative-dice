/**
 * The story point pool as this page sees it. The pool is saved in the room's metadata, so it
 * is the same for everyone and is still there after a reload or for a player who joins late.
 * Outside Owlbear (when the page is opened on its own to try it) it is only kept in the page.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect, useRef, useState } from 'react';
import { STORY_POINTS_METADATA_KEY } from '../owlbear/pluginId';
import {
  changePoints,
  createEmptyStoryPointPool,
  readStoryPointPool,
  spendPoint,
} from './storyPoints';
import type { PoolSide, StoryPointPool } from './storyPoints';

/** @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer). */
export function useStoryPointPool(isInOwlbear: boolean) {
  const [pool, setPool] = useState<StoryPointPool>(createEmptyStoryPointPool);
  // True when the last change could not be saved, so the pool may differ between players.
  const [couldNotSave, setCouldNotSave] = useState(false);
  // Changes are saved one after another. Two quick taps would otherwise both start from the
  // same saved pool, and the second would overwrite the first.
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!isInOwlbear) return;
    let hasEnded = false;

    /** Shows the pool that is saved in the room right now. */
    function loadSavedPool() {
      void OBR.room.getMetadata().then((metadata) => {
        if (!hasEnded) setPool(readStoryPointPool(metadata[STORY_POINTS_METADATA_KEY]));
      });
    }
    loadSavedPool();
    // Changes made by anyone, this page included, come back through here.
    const stopListening = OBR.room.onMetadataChange((metadata) => {
      setPool(readStoryPointPool(metadata[STORY_POINTS_METADATA_KEY]));
    });
    // A phone stops a page while it is in the background or the screen is locked, so changes made
    // in that time never arrive. Reading the pool again when the page is back catches up.
    function loadSavedPoolWhenVisible() {
      if (document.visibilityState === 'visible') loadSavedPool();
    }
    document.addEventListener('visibilitychange', loadSavedPoolWhenVisible);

    return () => {
      hasEnded = true;
      stopListening();
      document.removeEventListener('visibilitychange', loadSavedPoolWhenVisible);
    };
  }, [isInOwlbear]);

  /**
   * Applies a change to the pool that is saved in the room right now, not to what this page
   * last showed, so a change someone else just made is not lost. The page shows the new pool
   * when the room tells it that the pool was saved.
   */
  function updatePool(change: (currentPool: StoryPointPool) => StoryPointPool) {
    if (!isInOwlbear) {
      setPool(change);
      return;
    }

    saveQueue.current = saveQueue.current.then(async () => {
      try {
        const metadata = await OBR.room.getMetadata();
        const savedPool = readStoryPointPool(metadata[STORY_POINTS_METADATA_KEY]);
        await OBR.room.setMetadata({ [STORY_POINTS_METADATA_KEY]: change(savedPool) });
        setCouldNotSave(false);
      } catch (error) {
        console.error('[Narrative Dice] Could not save the story point pool:', error);
        setCouldNotSave(true);
      }
    });
  }

  return {
    pool,
    couldNotSave,
    /** Flips one token from the given side to the other. */
    spend: (side: PoolSide) => updatePool((currentPool) => spendPoint(currentPool, side)),
    /** Adds tokens to one side, or takes them away with a negative change. */
    change: (side: PoolSide, change: number) =>
      updatePool((currentPool) => changePoints(currentPool, side, change)),
    /** Empties both sides. */
    reset: () => updatePool(createEmptyStoryPointPool),
  };
}
