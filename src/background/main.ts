/**
 * The background page. Owlbear Rodeo loads it as soon as the room opens and keeps it
 * loaded, even when no extension window is open. It has no screen of its own.
 *
 * Its job is to listen for everyone's finished rolls and keep the roll log, so rolls made
 * while the dice popover is closed are not lost. It then tells this player's other pages
 * (the ones that show the log) what is in it.
 */
import OBR from '@owlbear-rodeo/sdk';
import { readLocalLog, writeLocalLog } from '../log/localLog';
import { createRollLog } from '../log/rollLog';
import { readPoolToLoad } from '../dice/readPoolToLoad';
import type { PoolToLoad } from '../dice/readPoolToLoad';
import {
  LOG_CLEAR_CHANNEL,
  LOG_CLEARED_AT_METADATA_KEY,
  LOG_HEIGHT_CHANNEL,
  LOG_POPOVER_ID,
  LOG_REQUEST_CHANNEL,
  LOG_STATE_CHANNEL,
  LOAD_POOL_CHANNEL,
  PRIVATE_ROLL_CHANNEL,
  ROLL_CHANNEL,
  POOL_TO_LOAD_CHANNEL,
  POOL_TO_LOAD_REQUEST_CHANNEL,
} from '../owlbear/pluginId';
import { openAfterStartup } from '../owlbear/openAfterStartup';
import { watchViewportSize } from '../owlbear/watchViewportSize';
import {
  movePoolPopoverToCorner,
  openPoolPopoverOnce,
  POOL_POPOVER_BOTTOM_MARGIN,
  POOL_POPOVER_HEIGHT,
} from '../storyPoints/poolPopovers';
import { readRollMessage } from '../owlbear/rollMessage';
import type { SharedRoll } from '../owlbear/rollMessage';

/** The log popover is this wide (in pixels) and sits in the bottom right corner of the map, above the story point pill. */
const LOG_POPOVER_WIDTH = 380;
const LOG_POPOVER_RIGHT_MARGIN = 16;
/**
 * How far the log's bottom edge is above the bottom of the window: the story point pill's
 * popover, which sits in the corner under the log, and nothing more. This includes the 12px of
 * padding under the log's buttons, which is the space between the pill and the buttons.
 * Raise this number to move the log up, and lower it to move it down.
 */
const LOG_POPOVER_BOTTOM_MARGIN = POOL_POPOVER_BOTTOM_MARGIN + POOL_POPOVER_HEIGHT;
/** The least space kept between the top of the window and the top of the log when it is as tall as it can be. */
const LOG_POPOVER_TOP_GAP = 12;
/** The log resizes itself as soon as it has loaded, so this only has to be roughly right. */
const LOG_POPOVER_STARTING_HEIGHT = 120;

/** The log's height as its page last reported it. The log is opened at this height, as it is opened again after every window resize. */
let logPopoverHeight = LOG_POPOVER_STARTING_HEIGHT;

const rollLog = createRollLog();

/** A pool (with its added symbols) somebody asked to load into the tray, waiting for the dice popover to open. */
let waitingPool: PoolToLoad | null = null;

/** True once the log popover has been opened (or is being opened), so it is only opened once. */
let hasOpenedLogPopover = false;

/** Sends the whole log to this player's own pages. It never leaves this browser tab. */
function publishLog() {
  void OBR.broadcast.sendMessage(LOG_STATE_CHANNEL, rollLog.getRolls(), { destination: 'LOCAL' });
}

/**
 * Opens the log popover in the bottom right corner, the first time it is called. Its bottom
 * edge is fixed to that corner, so when the log grows taller it grows upwards.
 * Anything that goes wrong is written to the browser console, since this page has no screen.
 */
async function openLogPopoverOnce(): Promise<boolean> {
  if (hasOpenedLogPopover) return true;
  hasOpenedLogPopover = true;

  try {
    const [viewportWidth, viewportHeight] = await Promise.all([
      OBR.viewport.getWidth(),
      OBR.viewport.getHeight(),
    ]);
    // Taller than the space above its corner, Owlbear would push the log down over the story point
    // pill, so the log page is told how tall it may be and shortens its list of older rolls.
    const maxHeight = Math.max(1, viewportHeight - LOG_POPOVER_BOTTOM_MARGIN - LOG_POPOVER_TOP_GAP);
    await OBR.popover.open({
      id: LOG_POPOVER_ID,
      url: `/log.html?maxHeight=${maxHeight}`,
      width: LOG_POPOVER_WIDTH,
      height: Math.min(logPopoverHeight, maxHeight),
      anchorReference: 'POSITION',
      anchorPosition: {
        left: viewportWidth - LOG_POPOVER_RIGHT_MARGIN,
        top: viewportHeight - LOG_POPOVER_BOTTOM_MARGIN,
      },
      transformOrigin: { horizontal: 'RIGHT', vertical: 'BOTTOM' },
      // No panel behind the cards, and a click on the map does not close it.
      hidePaper: true,
      disableClickAway: true,
      marginThreshold: 0,
    });
    return true;
  } catch (error) {
    // Let the next roll try again.
    hasOpenedLogPopover = false;
    console.error('[Narrative Dice] Could not open the roll log popover:', error);
    return false;
  }
}

/**
 * Closes the log popover, which is done when the log is emptied: there is nothing to show,
 * and the next roll opens it again fresh, in the right place and at the right size.
 */
async function closeLogPopover() {
  hasOpenedLogPopover = false;
  try {
    await OBR.popover.close(LOG_POPOVER_ID);
  } catch (error) {
    console.error('[Narrative Dice] Could not close the roll log popover:', error);
  }
}

/**
 * Puts the log back in its corner after the window has been resized, by closing it and opening
 * it again. Does nothing if the log is not on screen.
 */
async function moveLogPopoverToCorner() {
  if (!hasOpenedLogPopover) return;
  await closeLogPopover();
  await openLogPopoverOnce();
}

/** Hands the waiting pool to the dice popover, if there is one waiting. */
function deliverWaitingPool() {
  if (!waitingPool) return;
  void OBR.broadcast.sendMessage(POOL_TO_LOAD_CHANNEL, waitingPool, { destination: 'LOCAL' });
  waitingPool = null;
}

/**
 * True when the connection that sent a message belongs to a GM. Owlbear fills in the
 * connection id itself, so a player cannot pretend to be someone else.
 * The party list leaves out this player, so this player is checked on their own.
 */
async function isSentByGameMaster(senderConnectionId: string): Promise<boolean> {
  if (senderConnectionId === (await OBR.player.getConnectionId())) {
    return (await OBR.player.getRole()) === 'GM';
  }
  const otherPlayers = await OBR.party.getPlayers();
  return otherPlayers.some(
    (player) => player.connectionId === senderConnectionId && player.role === 'GM',
  );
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

/** True when the connection that sent a message is this page's own. */
async function isOwnConnection(senderConnectionId: string): Promise<boolean> {
  return senderConnectionId === (await OBR.player.getConnectionId());
}

/**
 * Hides the rolls from before the time the GM last cleared the log, if there is one. This is
 * what makes Clear all reach a player who was not online when it happened.
 */
function applyClearedAt(roomMetadata: Record<string, unknown>) {
  const clearedAt = roomMetadata[LOG_CLEARED_AT_METADATA_KEY];
  if (typeof clearedAt === 'number' && Number.isFinite(clearedAt)) rollLog.clearBefore(clearedAt);
}

OBR.onReady(() => {
  // Shows in the browser console, so you can tell that Owlbear started this page.
  console.info('[Narrative Dice] The background page is ready.');

  // This browser's own copy of the log comes first, then every change is saved back to it.
  const roomId = OBR.room.id;
  rollLog.load(readLocalLog(roomId, Date.now()));
  console.info(`[Narrative Dice] Loaded ${rollLog.getRolls().length} saved rolls for this room.`);
  rollLog.subscribe(() => writeLocalLog(roomId, rollLog.getRolls()));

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

  // The log page reports its height, to open it at that height again after a window resize.
  // A height of 1 is an empty log, which is not worth remembering.
  OBR.broadcast.onMessage(LOG_HEIGHT_CHANNEL, (event) => {
    if (typeof event.data === 'number' && Number.isFinite(event.data) && event.data > 1) {
      logPopoverHeight = Math.round(event.data);
    }
  });

  // A page that opens later asks for the log, since it missed the earlier updates.
  OBR.broadcast.onMessage(LOG_REQUEST_CHANNEL, publishLog);

  // Only a GM can empty the log, and it is emptied for everyone who is online. The GM's own page
  // also writes the time in the room, so everyone who is offline now clears it when they return.
  OBR.broadcast.onMessage(LOG_CLEAR_CHANNEL, (event) => {
    void isSentByGameMaster(event.connectionId).then(async (isGameMaster) => {
      if (!isGameMaster) return;
      rollLog.clear();
      // The next roll opens a fresh log, whose height is not known yet.
      logPopoverHeight = LOG_POPOVER_STARTING_HEIGHT;
      void closeLogPopover();
      if (!(await isOwnConnection(event.connectionId))) return;
      try {
        await OBR.room.setMetadata({ [LOG_CLEARED_AT_METADATA_KEY]: Date.now() });
      } catch (error) {
        console.error('[Narrative Dice] Could not save the time the log was cleared:', error);
      }
    });
  });

  // Rolls from before the last clear are hidden, now and whenever the GM clears again. Once that
  // is done, a log that still has rolls comes back on screen after a reload.
  void OBR.room
    .getMetadata()
    .then(applyClearedAt)
    .catch((error: unknown) => {
      console.error('[Narrative Dice] Could not read when the log was last cleared:', error);
    })
    .then(() => {
      if (rollLog.getRolls().length > 0) void openAfterStartup(openLogPopoverOnce);
    });
  OBR.room.onMetadataChange(applyClearedAt);

  // The reroll button on a log card. The dice popover loads the pool (it does not throw it), and is opened first if it is closed.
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

  // The story point pill is always on screen, even before the first roll.
  void openAfterStartup(openPoolPopoverOnce);

  // Both corner popovers keep the spot they were opened at, so they move when the window is resized.
  watchViewportSize(() => {
    void movePoolPopoverToCorner();
    void moveLogPopoverToCorner();
  });

  // Every change goes out to the pages showing the log.
  rollLog.subscribe(publishLog);
});
