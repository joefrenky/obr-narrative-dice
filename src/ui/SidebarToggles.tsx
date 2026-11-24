/**
 * Two small switches at the bottom of the dice bar: one hides your roll from
 * the other players, the other turns the dice sounds on and off.
 */

interface SidebarTogglesProps {
  /** True when your roll is hidden from the other players. */
  isRollHidden: boolean;
  /** True when dice sounds are on. */
  isSoundOn: boolean;
  disabled: boolean;
  onToggleRollHidden: () => void;
  onToggleSound: () => void;
}

/** The shared look of the little line drawings. */
const ICON_PROPS = {
  viewBox: '0 0 24 24',
  width: 22,
  height: 22,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

/** An open eye: your roll is shown to everyone. */
function EyeOpenIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** A crossed-out eye: your roll is hidden. */
function EyeClosedIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      <path d="M3 3l18 18" />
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
  isRollHidden,
  isSoundOn,
  disabled,
  onToggleRollHidden,
  onToggleSound,
}: SidebarTogglesProps) {
  return (
    <div className="sidebar-toggles">
      <button
        type="button"
        className="toggle-button"
        onClick={onToggleRollHidden}
        disabled={disabled}
        aria-pressed={isRollHidden}
        title={isRollHidden ? 'Show roll to everyone' : 'Hide roll from other players'}
        aria-label={isRollHidden ? 'Show roll to everyone' : 'Hide roll from other players'}
      >
        {isRollHidden ? <EyeClosedIcon /> : <EyeOpenIcon />}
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
