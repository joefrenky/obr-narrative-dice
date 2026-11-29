/**
 * Works out who sent a message, from the connection id Owlbear attaches to it. Owlbear fills
 * the id in itself, so nobody can pretend to be someone else, which is why roles and "is this
 * mine" are decided here and never from what a message says about itself.
 */
import OBR from '@owlbear-rodeo/sdk';

/** True when the connection that sent a message is this page's own. */
export async function isOwnConnection(senderConnectionId: string): Promise<boolean> {
  return senderConnectionId === (await OBR.player.getConnectionId());
}

/**
 * True when the connection that sent a message belongs to a GM.
 * The party list leaves out this player, so this player is checked on their own.
 */
export async function isSentByGameMaster(senderConnectionId: string): Promise<boolean> {
  if (await isOwnConnection(senderConnectionId)) {
    return (await OBR.player.getRole()) === 'GM';
  }
  const otherPlayers = await OBR.party.getPlayers();
  return otherPlayers.some(
    (player) => player.connectionId === senderConnectionId && player.role === 'GM',
  );
}
