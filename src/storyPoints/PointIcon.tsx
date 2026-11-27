/**
 * The two sides of a story point token, drawn as plain circles: a ring for the light side and
 * a solid disc for the dark side. They are drawn in the current text color.
 */
import type { PoolSide } from './storyPoints';

export function PointIcon({ side }: { side: PoolSide }) {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true">
      {side === 'light' ? (
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      ) : (
        <circle cx="8" cy="8" r="6.2" fill="currentColor" />
      )}
    </svg>
  );
}
