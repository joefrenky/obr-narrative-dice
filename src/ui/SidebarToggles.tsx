/**
 * Two small switches at the bottom of the dice bar: one hides your roll from
 * the other players, the other turns the dice sounds on and off.
 */
import { EyeClosedIcon, ICON_PROPS } from './icons';

interface SidebarTogglesProps {
  /** True when your roll is private: only you see it. */
  isRollPrivate: boolean;
  /** True when dice sounds are on. */
  isSoundOn: boolean;
  disabled: boolean;
  onToggleRollPrivate: () => void;
  onToggleSound: () => void;
}

/** An open eye: your roll is shown to everyone. */
function EyeOpenIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** A speaker with sound waves. */
function SpeakerOnIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12" />
    </svg>
  );
}

/** A speaker crossed out. */
function SpeakerOffIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M16 9l5 6M21 9l-5 6" />
    </svg>
  );
}

export function SidebarToggles({
  isRollPrivate,
  isSoundOn,
  disabled,
  onToggleRollPrivate,
  onToggleSound,
}: SidebarTogglesProps) {
  return (
    <div className="sidebar-toggles">
      <button
        type="button"
        className="toggle-button"
        onClick={onToggleRollPrivate}
        disabled={disabled}
        aria-pressed={isRollPrivate}
        title={isRollPrivate ? 'Make rolls public' : 'Make rolls private (only you see them)'}
        aria-label={isRollPrivate ? 'Make rolls public' : 'Make rolls private (only you see them)'}
      >
        {isRollPrivate ? <EyeClosedIcon /> : <EyeOpenIcon />}
      </button>
      <button
        type="button"
        className="toggle-button"
        onClick={onToggleSound}
        aria-pressed={isSoundOn}
        title={isSoundOn ? 'Turn sound off' : 'Turn sound on'}
        aria-label={isSoundOn ? 'Turn sound off' : 'Turn sound on'}
      >
        {isSoundOn ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
      </button>
    </div>
  );
}
