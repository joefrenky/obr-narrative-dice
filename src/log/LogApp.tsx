/**
 * The roll log popover: gets the log from the background page, remembers whether you closed
 * it, and sends your button presses (clear, load a pool) to where they are handled.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect, useRef, useState } from 'react';
import type { PoolToLoad } from '../dice/readPoolToLoad';
import {
  LOG_HEIGHT_CHANNEL,
  LOG_OPEN_STORAGE_KEY,
  LOG_POPOVER_ID,
  LOG_SEEN_STORAGE_KEY,
  LOAD_POOL_CHANNEL,
} from '../owlbear/pluginId';
import { openClearConfirmation } from '../clearConfirm/clearConfirmation';
import { useIsGameMaster } from '../owlbear/useIsGameMaster';
import { useOwlbearPlayer } from '../owlbear/useOwlbearPlayer';
import { useOwlbearTheme } from '../owlbear/useOwlbearTheme';
import { LogPanel } from './LogPanel';
import { countUnseenRolls } from './unseenRolls';
import { useFitPopoverToContent } from './useFitPopoverToContent';
import { TooltipLayer } from '../ui/TooltipLayer';
import { useRollLog } from './useRollLog';
import { useRollSound } from './useRollSound';
import { useStoredValue } from '../storage/useStoredValue';

/** How often the "5m ago" wording is brought up to date, in milliseconds. */
const CLOCK_UPDATE_MILLISECONDS = 30_000;

/**
 * Tells the background page how tall the log is. When the window is resized the background page
 * opens the log again, and Owlbear can ignore a height sent while a popover is still opening, so
 * the background page opens it at this height from the start.
 */
function reportLogHeight(height: number) {
  void OBR.broadcast.sendMessage(LOG_HEIGHT_CHANNEL, height, { destination: 'LOCAL' });
}

/**
 * The tallest the log may be, which the background page puts in the address when it opens the
 * popover (the space above the log's corner). Without it the log is as tall as its cards.
 */
function readMaxLogHeight(): number | undefined {
  const maxHeight = Number(new URLSearchParams(window.location.search).get('maxHeight'));
  return Number.isFinite(maxHeight) && maxHeight > 0 ? maxHeight : undefined;
}

export function LogApp() {
  const { isInOwlbear, player } = useOwlbearPlayer();
  // The colors follow Owlbear's theme.
  useOwlbearTheme(isInOwlbear);
  const isGameMaster = useIsGameMaster(isInOwlbear);
  const rolls = useRollLog(isInOwlbear);
  const [maxHeight] = useState(readMaxLogHeight);

  // Open or closed, and the newest roll you had seen when you closed it, are remembered.
  const [isOpen, setIsOpen] = useStoredValue(LOG_OPEN_STORAGE_KEY, true);
  const [lastSeenRollId, setLastSeenRollId] = useStoredValue<string | null>(
    LOG_SEEN_STORAGE_KEY,
    null,
  );
  useRollSound(rolls, isOpen, player.playerId);
  const unseenCount = isOpen ? 0 : countUnseenRolls(rolls, lastSeenRollId);

  // The current time, brought up to date now and then so "just now" turns into "1m ago".
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const clock = window.setInterval(() => setNow(Date.now()), CLOCK_UPDATE_MILLISECONDS);
    return () => window.clearInterval(clock);
  }, []);

  // The popover is only as tall as the log.
  const contentRef = useRef<HTMLDivElement>(null);
  useFitPopoverToContent(isInOwlbear, LOG_POPOVER_ID, contentRef, reportLogHeight);

  /** Closing the log counts every roll so far as seen. Opening it shows them. */
  function toggleOpen() {
    if (isOpen) setLastSeenRollId(rolls[0]?.rollId ?? null);
    setIsOpen(!isOpen);
  }

  /** Asks first. The dialog sends the clear message only if "Clear all" is pressed in it. */
  function askToClearLog() {
    void openClearConfirmation();
  }

  /**
   * Asks the dice popover (on this player's side only) to load the pool, with its added symbols, in
   * the tray.
   */
  function loadPool(toLoad: PoolToLoad) {
    void OBR.broadcast.sendMessage(LOAD_POOL_CHANNEL, toLoad, { destination: 'LOCAL' });
  }

  return (
    <div ref={contentRef}>
      <TooltipLayer />
      <LogPanel
        rolls={rolls}
        now={now}
        isOpen={isOpen}
        maxHeight={maxHeight}
        unseenCount={unseenCount}
        canClear={isGameMaster}
        onToggleOpen={toggleOpen}
        onClear={askToClearLog}
        onLoadPool={loadPool}
      />
    </div>
  );
}
