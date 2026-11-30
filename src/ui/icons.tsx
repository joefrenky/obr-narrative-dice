/**
 * Small line drawings used for buttons. They are drawn in the current text color, so
 * the button's color decides the icon's color.
 */

/** The shared look of the little line drawings. */
export const ICON_PROPS = {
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

/** A crossed-out eye: a private roll. */
export function EyeClosedIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

/** Two arrows chasing each other around a die: roll again. */
export function RerollIcon() {
  return (
    <svg {...ICON_PROPS} width={22} height={22}>
      <path d="M20 12a8 8 0 0 0-14-5.3L4 9" />
      <path d="M4 4v5h5" />
      <path d="M4 12a8 8 0 0 0 14 5.3L20 15" />
      <path d="M20 20v-5h-5" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    </svg>
  );
}

/** A cross: close or clear. */
export function CloseIcon() {
  return (
    <svg {...ICON_PROPS} width={22} height={22} strokeWidth={2.2}>
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

/** An arrow pointing right: the Roll button. */
export function RollArrowIcon() {
  return (
    <svg {...ICON_PROPS} strokeWidth={2.2}>
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

/** A chevron pointing up or down: open or close the roll log. */
export function ChevronIcon({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg {...ICON_PROPS} strokeWidth={2.4}>
      <path d={direction === 'up' ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
    </svg>
  );
}

/**
 * A filled cross, drawn like Material Design's "Close" icon (Apache-2.0), so it matches the
 * icons in Owlbear's own buttons. It takes its size from the CSS around it and is filled with
 * the text color.
 */
export function SolidCloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    </svg>
  );
}

/** Three dots in a row: a menu with more choices. */
export function DotsIcon() {
  return (
    <svg {...ICON_PROPS} width={18} height={18}>
      <circle cx="5" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="19" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}
