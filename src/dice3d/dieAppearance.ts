/**
 * How each die looks: its body color, the color of the symbols drawn on it,
 * and how big those symbols are compared with the die.
 *
 * The colors follow the usual Genesys colors so that players recognize the
 * dice at a glance. The symbol drawings themselves are our own (see faceTexture.ts).
 */
import type { DieKind } from '../dice/dieTypes';

interface DieAppearance {
  /** Human-readable name, shown on the pool buttons. */
  label: string;
  /** Color of the die body. */
  bodyColor: string;
  /** Color the symbols are drawn in. Light on dark dice, dark on light dice. */
  symbolColor: string;
}

export const DIE_APPEARANCE: Record<DieKind, DieAppearance> = {
  boost: { label: 'Boost', bodyColor: '#3a8fe0', symbolColor: '#ffffff' },
  setback: { label: 'Setback', bodyColor: '#1c1c20', symbolColor: '#f2f2f2' },
  ability: { label: 'Ability', bodyColor: '#2f9e4f', symbolColor: '#ffffff' },
  difficulty: {
    label: 'Difficulty',
    bodyColor: '#6a3fa3',
    symbolColor: '#ffffff',
  },
  proficiency: {
    label: 'Proficiency',
    bodyColor: '#f0c02e',
    symbolColor: '#3a2a00',
  },
  challenge: { label: 'Challenge', bodyColor: '#c3312c', symbolColor: '#ffffff' },
};

/** The glow of a triumph die and a despair die, in the tray and on the roll log's cards. */
export const HIGHLIGHT_GLOW_COLORS = { triumph: '#ffd34d', despair: '#ff4a3d' } as const;
