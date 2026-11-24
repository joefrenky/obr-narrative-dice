/**
 * A small flat drawing of a die, so the dice bar shows real dice shapes:
 * a rounded square for the d6 (boost, setback), an eight-sided diamond for
 * the d8 (ability, difficulty) and a twelve-sided outline for the d12
 * (proficiency, challenge). The fill uses the die's own color.
 *
 * Once the 3D picture of the die has been drawn, that is shown instead.
 */
import type { DieKind } from '../dice/dieTypes';
import { DIE_APPEARANCE } from '../dice3d/dieAppearance';
import { useDieIcons } from './useDieIcons';

/** The outline of each die shape, drawn in a 40 by 40 box. */
const DIE_OUTLINES: Record<DieKind, string> = {
  boost: 'M9 4 H31 A5 5 0 0 1 36 9 V31 A5 5 0 0 1 31 36 H9 A5 5 0 0 1 4 31 V9 A5 5 0 0 1 9 4 Z',
  setback: 'M9 4 H31 A5 5 0 0 1 36 9 V31 A5 5 0 0 1 31 36 H9 A5 5 0 0 1 4 31 V9 A5 5 0 0 1 9 4 Z',
  ability: 'M20 2 L37 20 L20 38 L3 20 Z',
  difficulty: 'M20 2 L37 20 L20 38 L3 20 Z',
  proficiency: 'M20 2 L33 7 L38 20 L33 33 L20 38 L7 33 L2 20 L7 7 Z',
  challenge: 'M20 2 L33 7 L38 20 L33 33 L20 38 L7 33 L2 20 L7 7 Z',
};

/** Thin lines inside the shape that hint at the die's faces. */
const DIE_FACE_LINES: Record<DieKind, string> = {
  boost: 'M4 4 L12 12 M36 4 L28 12 M4 36 L12 28 M36 36 L28 28 M12 12 H28 V28 H12 Z',
  setback: 'M4 4 L12 12 M36 4 L28 12 M4 36 L12 28 M36 36 L28 28 M12 12 H28 V28 H12 Z',
  ability: 'M20 2 V38 M3 20 H37 M11 11 L29 11 M11 29 L29 29',
  difficulty: 'M20 2 V38 M3 20 H37 M11 11 L29 11 M11 29 L29 29',
  proficiency:
    'M20 2 V12 M33 7 L28 14 M38 20 L28 20 M33 33 L28 26 M20 38 V28 M7 33 L12 26 M2 20 H12 M7 7 L12 14',
  challenge:
    'M20 2 V12 M33 7 L28 14 M38 20 L28 20 M33 33 L28 26 M20 38 V28 M7 33 L12 26 M2 20 H12 M7 7 L12 14',
};

interface DieIconProps {
  dieKind: DieKind;
}

export function DieIcon({ dieKind }: DieIconProps) {
  const dieIconPictures = useDieIcons();
  if (dieIconPictures) {
    return <img src={dieIconPictures[dieKind]} className="die-icon" alt="" draggable={false} />;
  }

  return (
    <svg viewBox="0 0 40 40" className="die-icon" aria-hidden="true">
      <path
        d={DIE_OUTLINES[dieKind]}
        fill={DIE_APPEARANCE[dieKind].bodyColor}
        stroke="#ffffff55"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d={DIE_FACE_LINES[dieKind]} fill="none" stroke="#ffffff55" strokeWidth="1" />
    </svg>
  );
}
