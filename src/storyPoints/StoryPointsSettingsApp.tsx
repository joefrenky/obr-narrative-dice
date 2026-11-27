/**
 * The story point settings window, opened from the GM's three dots on the pill. It sets how
 * many tokens each side holds. It is drawn on Owlbear's own panel, which closes when anything
 * outside it is pressed.
 */
import { useRef } from 'react';
import { POOL_SETTINGS_POPOVER_ID } from '../owlbear/pluginId';
import { useFitPopoverToContent } from '../log/useFitPopoverToContent';
import { useOwlbearPlayer } from '../owlbear/useOwlbearPlayer';
import { useOwlbearTheme } from '../owlbear/useOwlbearTheme';
import { TooltipLayer } from '../ui/TooltipLayer';
import { PointIcon } from './PointIcon';
import { POOL_SIDE_OWNERS, POOL_SIDE_OWNERS_IN_SENTENCES } from './storyPoints';
import type { PoolSide } from './storyPoints';
import { useStoryPointPool } from './useStoryPointPool';
import './storyPoints.css';

export function StoryPointsSettingsApp() {
  const { isInOwlbear } = useOwlbearPlayer();
  useOwlbearTheme(isInOwlbear);
  const { pool, couldNotSave, change, reset } = useStoryPointPool(isInOwlbear);

  const contentRef = useRef<HTMLDivElement>(null);
  useFitPopoverToContent(isInOwlbear, POOL_SETTINGS_POPOVER_ID, contentRef);

  /** One row: the side, its token count, and buttons to take one away or add one. */
  function renderRow(side: PoolSide, count: number) {
    const owner = POOL_SIDE_OWNERS[side];
    const possessiveOwner = POOL_SIDE_OWNERS_IN_SENTENCES[side].possessive;
    return (
      <div className="pool-row">
        <span className="pool-row-name">
          <PointIcon side={side} />
          {owner}
        </span>
        <button
          type="button"
          className="pool-step-button"
          onClick={() => change(side, -1)}
          aria-label={`Remove one of ${possessiveOwner} points`}
          title={`Remove one of ${possessiveOwner} points`}
        >
          −
        </button>
        <span className="pool-row-count" aria-live="polite">
          {count}
        </span>
        <button
          type="button"
          className="pool-step-button"
          onClick={() => change(side, 1)}
          aria-label={`Add one to ${possessiveOwner} points`}
          title={`Add one to ${possessiveOwner} points`}
        >
          +
        </button>
      </div>
    );
  }

  return (
    <div ref={contentRef} className="pool-settings">
      <TooltipLayer />
      <h1>Story points</h1>
      {renderRow('light', pool.lightPoints)}
      {renderRow('dark', pool.darkPoints)}
      {couldNotSave && <p className="pool-settings-warning">The last change could not be saved.</p>}
      <button type="button" className="pool-reset-button" onClick={reset}>
        Reset both to 0
      </button>
    </div>
  );
}
