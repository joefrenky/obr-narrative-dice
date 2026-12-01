/**
 * The question asked before the roll log is cleared, shown in a modal when anyone presses
 * "Clear log" in the log. Clearing empties that person's own log and cannot be undone, so
 * nothing happens until "Clear log" is pressed here. Cancel, Escape and a click on the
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

  /** Asks this player's own background page to empty the log. Nobody else is told. */
  function clearLog() {
    if (!isInOwlbear) return;
    void OBR.broadcast.sendMessage(LOG_CLEAR_CHANNEL, null, { destination: 'LOCAL' });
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
        This will remove all the rolls from your log. Once they&rsquo;re cleared, you can&rsquo;t
        get them back.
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
          Clear log
        </button>
      </div>
    </main>
  );
}
