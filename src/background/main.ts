/**
 * The background page. Owlbear Rodeo loads it as soon as the room opens and keeps it
 * loaded, even when no extension window is open. It has no screen of its own.
 *
 * Its job is to listen for everyone's finished rolls and keep the roll log, so rolls made
 * while the dice popover is closed are not lost. It then tells this player's other pages
 * (the ones that show the log) what is in it.
 */
import OBR from '@owlbear-rodeo/sdk';
import { createRollLog } from '../log/rollLog';
import { readDicePool } from '../dice/readDicePool';
import type { DicePool } from '../dice/dieTypes';
import {
  LOG_CLEAR_CHANNEL,
  LOG_POPOVER_ID,
  LOG_REQUEST_CHANNEL,
  LOG_STATE_CHANNEL,
  ROLL_AGAIN_CHANNEL,
  ROLL_CHANNEL,
  ROLL_POOL_CHANNEL,
  ROLL_POOL_REQUEST_CHANNEL,
} from '../owlbear/pluginId';
import { readRollMessage } from '../owlbear/rollMessage';

/** The log popover is this wide (in pixels) and sits in the bottom right corner of the map. */
const LOG_POPOVER_WIDTH = 340;
const LOG_POPOVER_RIGHT_MARGIN = 16;
/**
 * How far the log's bottom edge is above the bottom of the window. This includes the 12px of
 * padding under the log's buttons.
 *
 * The scale button Owlbear shows in the bottom right corner has its top edge about 60px above
 * the bottom of the window (an estimate). At 40 the log's buttons end 52px above the bottom of
 * the window, about 8px lower than that, so they overlap the scale button a little.
 * Raise this number to move the log up, and lower it to move it down.
 */
const LOG_POPOVER_BOTTOM_MARGIN = 46;
/** The log resizes itself as soon as it has loaded, so this only has to be roughly right. */
const LOG_POPOVER_STARTING_HEIGHT = 120;

const rollLog = createRollLog();

/** A pool somebody asked to roll again, waiting for the dice popover to open. */
let waitingPool: DicePool | null = null;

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
async function openLogPopoverOnce() {
  if (hasOpenedLogPopover) return;
  hasOpenedLogPopover = true;

  try {
    const [viewportWidth, viewportHeight] = await Promise.all([
      OBR.viewport.getWidth(),
      OBR.viewport.getHeight(),
    ]);
    await OBR.popover.open({
      id: LOG_POPOVER_ID,
      url: '/log.html',
      width: LOG_POPOVER_WIDTH,
      height: LOG_POPOVER_STARTING_HEIGHT,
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
  } catch (error) {
    // Let the next roll try again.
    hasOpenedLogPopover = false;
    console.error('[Narrative Dice] Could not open the roll log popover:', error);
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

/** Hands the waiting pool to the dice popover, if there is one waiting. */
function deliverWaitingPool() {
  if (!waitingPool) return;
  void OBR.broadcast.sendMessage(ROLL_POOL_CHANNEL, waitingPool, { destination: 'LOCAL' });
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

OBR.onReady(() => {
  // Shows in the browser console, so you can tell that Owlbear started this page.
  console.info('[Narrative Dice] The background page is ready.');

  // Rolls from everyone, this player included ("ALL" in the sender includes the sender).
  OBR.broadcast.onMessage(ROLL_CHANNEL, (event) => {
    const receivedRoll = readRollMessage(event.data);
    if (!receivedRoll) return;
    rollLog.addRoll(receivedRoll);
    // A new roll brings the log up if it is not showing.
    void openLogPopoverOnce();
  });

  // A page that opens later asks for the log, since it missed the earlier updates.
  OBR.broadcast.onMessage(LOG_REQUEST_CHANNEL, publishLog);

  // Only a GM can empty the log, and it is emptied for everyone.
  OBR.broadcast.onMessage(LOG_CLEAR_CHANNEL, (event) => {
    void isSentByGameMaster(event.connectionId).then((isGameMaster) => {
      if (!isGameMaster) return;
      rollLog.clear();
      void closeLogPopover();
    });
  });

  // "Roll again" on a log card. The dice popover rolls it, and is opened first if it is closed.
  OBR.broadcast.onMessage(ROLL_AGAIN_CHANNEL, (event) => {
    const pool = readDicePool(event.data);
    if (!pool) return;
    waitingPool = pool;
    void OBR.action.isOpen().then((isOpen) => {
      // Open, it gets the pool now. Closed, it asks for the pool once it has started.
      if (isOpen) deliverWaitingPool();
      else void OBR.action.open();
    });
  });
  OBR.broadcast.onMessage(ROLL_POOL_REQUEST_CHANNEL, deliverWaitingPool);

  // Every change goes out to the pages showing the log.
  rollLog.subscribe(publishLog);
});
