/**
 * The background page. Owlbear Rodeo loads it as soon as the room opens and keeps it
 * loaded, even when no extension window is open. It has no screen of its own.
 *
 * Its job is to listen for everyone's finished rolls and keep the roll log, so rolls made
 * while the dice popover is closed are not lost. It then tells this player's other pages
 * (the ones that show the log) what is in it.
 *
 * It also opens the two corner popovers (the roll log and the story point pill), and answers
 * the requests the pages send it: show me the log, clear the log, load this pool in the tray.
 */
import OBR from '@owlbear-rodeo/sdk';
import { readLocalLog, writeLocalLog } from '../log/localLog';
import { createRollLog } from '../log/rollLog';
import { readPoolToLoad } from '../dice/readPoolToLoad';
import type { PoolToLoad } from '../dice/readPoolToLoad';
import {
  LOG_CLEAR_CHANNEL,
  LOG_HEIGHT_CHANNEL,
  LOG_REQUEST_CHANNEL,
  LOG_STATE_CHANNEL,
  LOAD_POOL_CHANNEL,
  PRIVATE_ROLL_CHANNEL,
  ROLL_CHANNEL,
  POOL_TO_LOAD_CHANNEL,
  POOL_TO_LOAD_REQUEST_CHANNEL,
} from '../owlbear/pluginId';
import { openAfterStartup } from '../owlbear/openAfterStartup';
import { readRollMessage } from '../owlbear/rollMessage';
import type { SharedRoll } from '../owlbear/rollMessage';
import { watchViewportSize } from '../owlbear/watchViewportSize';
import { movePoolPopoverToCorner, openPoolPopoverOnce } from '../storyPoints/poolPopovers';
import {
  closeLogPopoverAfterClear,
  moveLogPopoverToCorner,
  openLogPopoverOnce,
  rememberLogPopoverHeight,
} from './logPopover';
import { isOwnConnection, isSentByGameMaster } from './senders';

const rollLog = createRollLog();

/**
 * A pool (with its added symbols) somebody asked to load into the tray, waiting for the dice
 * popover to open.
 */
let waitingPool: PoolToLoad | null = null;

/** Sends the whole log to this player's own pages. It never leaves this browser tab. */
function publishLog() {
  void OBR.broadcast.sendMessage(LOG_STATE_CHANNEL, rollLog.getRolls(), { destination: 'LOCAL' });
}

/** Hands the waiting pool to the dice popover, if there is one waiting. */
function deliverWaitingPool() {
  if (!waitingPool) return;
  void OBR.broadcast.sendMessage(POOL_TO_LOAD_CHANNEL, waitingPool, { destination: 'LOCAL' });
  waitingPool = null;
}

/**
 * Adds a roll that came in to the log and brings the log up if it is not showing.
 * The roller's role is looked up here, from the connection Owlbear says the message came from.
 */
async function addReceivedRoll(roll: SharedRoll, senderConnectionId: string, isPrivate: boolean) {
  const isFromGameMaster = await isSentByGameMaster(senderConnectionId).catch(() => false);
  rollLog.addRoll({ ...roll, isFromGameMaster, isPrivate });
  void openLogPopoverOnce();
}

/** Loads this browser's own copy of the log, and saves every change back to it. */
function keepLogSavedInThisBrowser() {
  const roomId = OBR.room.id;
  rollLog.load(readLocalLog(roomId, Date.now()));
  console.info(`[Narrative Dice] Loaded ${rollLog.getRolls().length} saved rolls for this room.`);
  rollLog.subscribe(() => writeLocalLog(roomId, rollLog.getRolls()));
}

/** Adds the rolls that everyone makes, and the private rolls this player makes, to the log. */
function listenForRolls() {
  // Rolls from everyone, this player included ("ALL" in the sender includes the sender).
  OBR.broadcast.onMessage(ROLL_CHANNEL, (event) => {
    const receivedRoll = readRollMessage(event.data);
    if (receivedRoll) void addReceivedRoll(receivedRoll, event.connectionId, false);
  });

  // A private roll. It is sent to the roller's own pages only. If it somehow came from
  // someone else it is ignored, so nobody can put a private roll in another person's log.
  OBR.broadcast.onMessage(PRIVATE_ROLL_CHANNEL, (event) => {
    const receivedRoll = readRollMessage(event.data);
    if (!receivedRoll) return;
    void isOwnConnection(event.connectionId).then((isOwn) => {
      if (isOwn) void addReceivedRoll(receivedRoll, event.connectionId, true);
    });
  });
}

/** Answers the log page: it asks for the log, and tells how tall it is. */
function listenForLogPage() {
  // The log page reports its height, to open it at that height again after a window resize.
  OBR.broadcast.onMessage(LOG_HEIGHT_CHANNEL, (event) => rememberLogPopoverHeight(event.data));

  // A page that opens later asks for the log, since it missed the earlier updates.
  OBR.broadcast.onMessage(LOG_REQUEST_CHANNEL, publishLog);
}

/**
 * Empties this player's own log when the clear dialog asks. The message only ever comes from this
 * player's own pages, so there is nothing to check, and no one else's log is touched.
 */
function listenForClearRequests() {
  OBR.broadcast.onMessage(LOG_CLEAR_CHANNEL, () => {
    rollLog.clear();
    void closeLogPopoverAfterClear();
  });
}

/** After a reload, brings the log back on screen if the saved copy still has rolls in it. */
function reopenLogIfItHasRolls() {
  if (rollLog.getRolls().length > 0) void openAfterStartup(openLogPopoverOnce);
}

/**
 * The reroll button on a log card. The dice popover loads the pool (it does not throw it), and
 * is opened first if it is closed.
 */
function listenForRerollRequests() {
  OBR.broadcast.onMessage(LOAD_POOL_CHANNEL, (event) => {
    const pool = readPoolToLoad(event.data);
    if (!pool) return;
    waitingPool = pool;
    void OBR.action.isOpen().then((isOpen) => {
      // Open, it gets the pool now. Closed, it asks for the pool once it has started.
      if (isOpen) deliverWaitingPool();
      else void OBR.action.open();
    });
  });
  OBR.broadcast.onMessage(POOL_TO_LOAD_REQUEST_CHANNEL, deliverWaitingPool);
}

/** Opens the story point pill, and moves both corner popovers when the window is resized. */
function keepCornerPopoversInPlace() {
  // The story point pill is always on screen, even before the first roll.
  void openAfterStartup(openPoolPopoverOnce);

  // With no scene the corner popovers sit a little further in. When a scene is opened, they are
  // placed again at their exact spots.
  OBR.scene.onReadyChange((isReady) => {
    if (!isReady) return;
    void movePoolPopoverToCorner();
    void moveLogPopoverToCorner();
  });

  // Both corner popovers keep the spot they were opened at, so they move when the window is
  // resized.
  watchViewportSize(() => {
    void movePoolPopoverToCorner();
    void moveLogPopoverToCorner();
  });
}

OBR.onReady(() => {
  // Shows in the browser console, so you can tell that Owlbear started this page.
  console.info('[Narrative Dice] The background page is ready.');

  keepLogSavedInThisBrowser();
  listenForRolls();
  listenForLogPage();
  listenForClearRequests();
  reopenLogIfItHasRolls();
  listenForRerollRequests();
  keepCornerPopoversInPlace();

  // Every change goes out to the pages showing the log.
  rollLog.subscribe(publishLog);
});
