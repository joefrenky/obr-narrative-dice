/** The message shown in place of a page that crashed, with a button to load it again. */
import './crashMessage.css';

export function CrashMessage() {
  return (
    <div className="crash-message" role="alert">
      <p>Something went wrong, so this window stopped.</p>
      <button type="button" onClick={() => window.location.reload()}>
        Reload
      </button>
    </div>
  );
}
