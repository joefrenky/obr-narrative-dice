/**
 * The names this extension uses when it talks to Owlbear Rodeo.
 *
 * Owlbear asks every extension to put its name in front of the channels and
 * metadata keys it uses, so that two extensions never clash.
 */

/**
 * The reverse domain name that identifies this extension. Keep it the same, or old data is lost.
 */
const EXTENSION_ID = 'rodeo.owlbear.narrative-dice';

/** Builds a full name for a channel or key, for example "rodeo.owlbear.narrative-dice/roll". */
function getPluginId(shortName: string): string {
  return `${EXTENSION_ID}/${shortName}`;
}

/** The broadcast channel that every finished roll is sent on. */
export const ROLL_CHANNEL = getPluginId('roll');
/** The name this browser's own copy of the roll log is saved under, one per room. */
export function getLocalLogStorageKey(roomId: string): string {
  return getPluginId(`log-copy/${roomId}`);
}

/**
 * The key in the room's metadata that holds the time the GM last cleared the log. Every page
 * hides rolls from before that time, so a player who was offline does not bring old rolls back.
 */
export const LOG_CLEARED_AT_METADATA_KEY = getPluginId('log-cleared-at');

/**
 * The key in the room's metadata that holds the story point pool (the light and dark tokens
 * the table shares). It is only a few bytes, since the whole room's metadata is limited to 16 kB.
 */
export const STORY_POINTS_METADATA_KEY = getPluginId('story-points');

/**
 * A private roll, sent only to the roller's own pages so it shows in their log and nobody else's.
 */
export const PRIVATE_ROLL_CHANNEL = getPluginId('private-roll');

/**
 * Asks the background page to send the log, for a page that has just opened. Only used on one
 * player's own pages.
 */
export const LOG_REQUEST_CHANNEL = getPluginId('log-request');

/** The background page sends the whole log on this channel. Only used on one player's own pages. */
export const LOG_STATE_CHANNEL = getPluginId('log-state');

/**
 * The log page tells the background page how tall it is, so the background page can open it at that
 * height again. Only used on one player's own pages.
 */
export const LOG_HEIGHT_CHANNEL = getPluginId('log-height');

/**
 * A GM sends this to everyone to empty the roll log. Each background page checks that the sender
 * really is a GM.
 */
export const LOG_CLEAR_CHANNEL = getPluginId('log-clear');

/**
 * The log asks for a pool to be loaded into the dice tray. The background page gets it. Only used
 * on one player's own pages.
 */
export const LOAD_POOL_CHANNEL = getPluginId('load-pool');

/**
 * The background page hands a pool to the dice popover to load. Only used on one player's own
 * pages.
 */
export const POOL_TO_LOAD_CHANNEL = getPluginId('pool-to-load');

/**
 * The dice popover asks for a pool that was requested before it was open. Only used on one player's
 * own pages.
 */
export const POOL_TO_LOAD_REQUEST_CHANNEL = getPluginId('pool-to-load-request');

/**
 * The id of the roll log popover, which Owlbear uses to find it again when the popover resizes
 * itself.
 */
export const LOG_POPOVER_ID = getPluginId('log-popover');

/** The id of the modal that asks "clear the roll log?" before the GM's Clear all goes through. */
export const CLEAR_CONFIRM_MODAL_ID = getPluginId('clear-confirm-modal');

/**
 * Where the log popover remembers (in this browser only) whether it is open and the newest roll you
 * have seen.
 */
export const LOG_OPEN_STORAGE_KEY = getPluginId('log-open');
export const LOG_SEEN_STORAGE_KEY = getPluginId('log-seen');
/** Whether the dice sounds are on. The dice popover saves it and the roll log reads it. */
export const SOUND_ON_STORAGE_KEY = getPluginId('sound-on');

/** The ids of the story point pill popover and of the GM's settings window above it. */
export const POOL_POPOVER_ID = getPluginId('pool-popover');
export const POOL_SETTINGS_POPOVER_ID = getPluginId('pool-settings-popover');
