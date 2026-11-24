/**
 * The result shown across the top of the tray: success or failure, then a
 * chip for each kind of symbol that is left after cancelling.
 */
import type { RollSummary } from '../dice/dieTypes';

interface ResultBarProps {
  summary: RollSummary;
  /** True when this roll is hidden from the other players. */
  isHidden: boolean;
}

/** One chip: a symbol and how many of it. Chips with a zero count are not shown. */
function renderChip(symbol: string, count: number, name: string) {
  if (count === 0) return null;
  return (
    <span key={name} className="result-chip" title={name}>
      {symbol} {count}
    </span>
  );
}

export function ResultBar({ summary, isHidden }: ResultBarProps) {
  return (
    <div className="result-bar" role="status">
      <strong>{summary.isSuccessful ? 'Success' : 'Failure'}</strong>
      {renderChip('✓', Math.max(summary.netSuccessCount, 0), 'success')}
      {renderChip('✕', Math.max(-summary.netSuccessCount, 0), 'failure')}
      {renderChip('▲', Math.max(summary.netAdvantageCount, 0), 'advantage')}
      {renderChip('△', Math.max(-summary.netAdvantageCount, 0), 'threat')}
      {renderChip('★', summary.triumphCount, 'triumph')}
      {renderChip('☆', summary.despairCount, 'despair')}
      {isHidden && (
        <span className="result-chip" title="Only you can see this roll">
          Hidden
        </span>
      )}
    </div>
  );
}
