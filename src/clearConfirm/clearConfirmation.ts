/**
 * Opening and closing the "clear the log?" dialog. It is an Owlbear modal: a small window in the
 * middle of the screen with a backdrop behind it. Unlike the log popover it can be any size
 * without Owlbear redrawing the log, which is why the question is not asked inside the log.
 *
 * Anything that goes wrong is written to the browser console.
 */
import OBR from '@owlbear-rodeo/sdk';
import { CLEAR_CONFIRM_MODAL_ID } from '../owlbear/pluginId';

/**
 * The dialog's size in pixels. A modal cannot fit itself to its content, so these are set to suit
 * the text.
 */
const DIALOG_WIDTH = 320;
const DIALOG_HEIGHT = 190;

/** Shows the dialog. Clearing happens only if the person presses "Clear log" in it. */
export async function openClearConfirmation() {
  try {
    await OBR.modal.open({
      id: CLEAR_CONFIRM_MODAL_ID,
      url: '/clear-confirm.html',
      width: DIALOG_WIDTH,
      height: DIALOG_HEIGHT,
    });
  } catch (error) {
    console.error('[Narrative Dice] Could not open the clear confirmation:', error);
  }
}

/** Closes the dialog without clearing anything. */
export async function closeClearConfirmation() {
  try {
    await OBR.modal.close(CLEAR_CONFIRM_MODAL_ID);
  } catch (error) {
    console.error('[Narrative Dice] Could not close the clear confirmation:', error);
  }
}
