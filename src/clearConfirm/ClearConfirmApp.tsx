/**
 * The question asked before the roll log is cleared, shown in a modal when the GM presses
 * "Clear all" in the log. Clearing empties the log for everyone and cannot be undone, so
 * nothing happens until "Clear all" is pressed here. Cancel, Escape and a click on the
 * backdrop all close the dialog and leave the log alone.
 *
 * Cancel has the keyboard focus when the dialog opens, so pressing Enter by reflex does not clear.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect } from 'react';
import { LOG_CLEAR_CHANNEL } from '../owlbear/pluginId';
import { useOwlbearPlayer } from '../owlbear/useOwlbearPlayer';
import { useOwlbearTheme } from '../owlbear/useOwlbearTheme';
import { closeClearConfirmation } from './clearConfirmation';
import './clearConfirm.css';

export function ClearConfirmApp() {
  const { isInOwlbear } = useOwlbearPlayer();
  useOwlbearTheme(isInOwlbear);

  // Escape closes the dialog. Owlbear cannot see the key, since it is pressed inside this page.
  useEffect(() => {
    if (!isInOwlbear) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') void closeClearConfirmation();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isInOwlbear]);

  /** Asks every background page to empty the log. Each one checks that the sender is a GM. */
  function clearLog() {
    if (!isInOwlbear) return;
    void OBR.broadcast.sendMessage(LOG_CLEAR_CHANNEL, null, { destination: 'ALL' });
    void closeClearConfirmation();
  }

  return (
    <main
      className="clear-confirm"
      role="alertdialog"
      aria-labelledby="clear-confirm-title"
      aria-describedby="clear-confirm-text"
    >
      <h1 id="clear-confirm-title">Clear the roll log?</h1>
      <p id="clear-confirm-text">
        This removes every roll from the log for all players. It can&rsquo;t be undone.
      </p>
      <div className="clear-confirm-buttons">
        {/* Cancel has the focus, so Enter does the safe thing. */}
        <button
          type="button"
          className="clear-confirm-button"
          onClick={() => void closeClearConfirmation()}
          autoFocus
        >
          Cancel
        </button>
        <button
          type="button"
          className="clear-confirm-button clear-confirm-button-danger"
          onClick={clearLog}
        >
          Clear all
        </button>
      </div>
    </main>
  );
}
