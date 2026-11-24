/**
 * The names this extension uses when it talks to Owlbear Rodeo.
 *
 * Owlbear asks every extension to put its name in front of the channels and
 * metadata keys it uses, so that two extensions never clash.
 */

/** The reverse domain name that identifies this extension. Keep it the same, or old data is lost. */
const EXTENSION_ID = 'rodeo.owlbear.narrative-dice';

/** Builds a full name for a channel or key, for example "rodeo.owlbear.narrative-dice/roll". */
export function getPluginId(shortName: string): string {
  return `${EXTENSION_ID}/${shortName}`;
}

/** The broadcast channel that every finished roll is sent on. */
export const ROLL_CHANNEL = getPluginId('roll');
