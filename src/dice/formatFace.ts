/**
 * Turns a die face into readable text, for example "1 success + 1 advantage".
 */
import type { DieFace } from './dieTypes';

/** The singular and plural name of each symbol, in the order they are listed. */
const SYMBOL_NAMES: readonly { symbol: keyof DieFace; singular: string; plural: string }[] = [
  { symbol: 'triumph', singular: 'triumph', plural: 'triumphs' },
  { symbol: 'success', singular: 'success', plural: 'successes' },
  { symbol: 'advantage', singular: 'advantage', plural: 'advantages' },
  { symbol: 'despair', singular: 'despair', plural: 'despairs' },
  { symbol: 'failure', singular: 'failure', plural: 'failures' },
  { symbol: 'threat', singular: 'threat', plural: 'threats' },
];

/** Describes a face in words. A face with no symbols is called "blank". */
export function formatFace(face: DieFace): string {
  const parts: string[] = [];

  for (const { symbol, singular, plural } of SYMBOL_NAMES) {
    const count = face[symbol];
    if (count > 0) {
      parts.push(`${count} ${count === 1 ? singular : plural}`);
    }
  }

  return parts.length === 0 ? 'blank' : parts.join(' + ');
}
