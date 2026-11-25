/** Says how long ago something happened, in a few words that fit on a small card. */

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE;
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;

/**
 * For example "just now", "5m ago", "3h ago" or "2d ago".
 * A time in the future (the two clocks can disagree a little) counts as "just now".
 */
export function formatTimeAgo(thenInMilliseconds: number, nowInMilliseconds: number): string {
  const secondsAgo = Math.max(0, Math.floor((nowInMilliseconds - thenInMilliseconds) / 1000));

  if (secondsAgo < SECONDS_PER_MINUTE) return 'just now';
  if (secondsAgo < SECONDS_PER_HOUR) return `${Math.floor(secondsAgo / SECONDS_PER_MINUTE)}m ago`;
  if (secondsAgo < SECONDS_PER_DAY) return `${Math.floor(secondsAgo / SECONDS_PER_HOUR)}h ago`;
  return `${Math.floor(secondsAgo / SECONDS_PER_DAY)}d ago`;
}
