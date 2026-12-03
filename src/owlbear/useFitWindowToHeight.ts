/**
 * Keeps the Owlbear popover the right width for its height, so the tray fills it.
 *
 * Owlbear decides how tall the popover is, but an extension may choose its width. This
 * asks Owlbear for the width that goes with the current height (see calculatePopoverWidth),
 * now and every time the window is resized. Outside Owlbear it does nothing.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect } from 'react';
import { calculatePopoverWidth } from '../dice3d/trayLayout';

/** Resizing is passed on to Owlbear at most this often, in milliseconds. */
const MILLISECONDS_BETWEEN_RESIZES = 100;

/** @param isInOwlbear Whether the page runs inside Owlbear. When it does not, nothing happens. */
export function useFitWindowToHeight(isInOwlbear: boolean) {
  useEffect(() => {
    if (!isInOwlbear) return;

    let waitingTimer: number | undefined;

    /** Sets the width now, unless a resize was just passed on. */
    function fitWidthToHeight() {
      if (waitingTimer !== undefined) return;
      void OBR.action.setWidth(calculatePopoverWidth(window.innerHeight));
      waitingTimer = window.setTimeout(() => {
        waitingTimer = undefined;
      }, MILLISECONDS_BETWEEN_RESIZES);
    }

    fitWidthToHeight();
    window.addEventListener('resize', fitWidthToHeight);
    return () => {
      window.removeEventListener('resize', fitWidthToHeight);
      window.clearTimeout(waitingTimer);
    };
  }, [isInOwlbear]);
}
