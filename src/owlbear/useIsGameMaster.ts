/**
 * Tells whether the person using the page is the GM of the room.
 * Outside Owlbear there is no GM, so this is false.
 *
 * This only decides what to show. Anything that must be protected (like emptying the
 * roll log) is checked again by the page that does it, never by this.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect, useState } from 'react';

/** @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer). */
export function useIsGameMaster(isInOwlbear: boolean): boolean {
  const [isGameMaster, setIsGameMaster] = useState(false);

  useEffect(() => {
    if (!isInOwlbear) return;
    let hasEnded = false;

    void OBR.player.getRole().then((role) => {
      if (!hasEnded) setIsGameMaster(role === 'GM');
    });
    // The GM can hand the role over while the room is open.
    const stopListening = OBR.player.onChange((player) => setIsGameMaster(player.role === 'GM'));

    return () => {
      hasEnded = true;
      stopListening();
    };
  }, [isInOwlbear]);

  return isGameMaster;
}
