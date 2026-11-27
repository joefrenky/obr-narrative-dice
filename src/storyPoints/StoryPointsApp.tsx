/**
 * The story point pill: a small bar in the top right corner, next to Owlbear's collapse button,
 * that shows how many tokens the light side (players) and the dark side (GM) hold. Pressing a
 * side spends one of its tokens, which flips it to the other side. Pressing the other side
 * flips it back. The GM also gets three dots that open the settings window.
 */
import { useRef } from 'react';
import { DotsIcon } from '../ui/icons';
import { POOL_POPOVER_ID } from '../owlbear/pluginId';
import { useFitPopoverToContent } from '../log/useFitPopoverToContent';
import { useIsGameMaster } from '../owlbear/useIsGameMaster';
import { useOwlbearPlayer } from '../owlbear/useOwlbearPlayer';
import { useOwlbearTheme } from '../owlbear/useOwlbearTheme';
import { PointIcon } from './PointIcon';
import { openPoolSettingsPopover } from './poolPopovers';
import { POOL_SIDE_OWNERS } from './storyPoints';
import type { PoolSide } from './storyPoints';
import { useStoryPointPool } from './useStoryPointPool';
import './storyPoints.css';

/** Who receives a token when it is spent from a side. */
const RECEIVER_OF_SPENT_POINT: Record<PoolSide, string> = { light: 'the GM', dark: 'the players' };

export function StoryPointsApp() {
  const { isInOwlbear } = useOwlbearPlayer();
  useOwlbearTheme(isInOwlbear);
  const isGameMaster = useIsGameMaster(isInOwlbear);
  const { pool, couldNotSave, spend } = useStoryPointPool(isInOwlbear);

  // The popover is only as big as the pill, so it blocks as little of the map as it can.
  const contentRef = useRef<HTMLDivElement>(null);
  useFitPopoverToContent(isInOwlbear, POOL_POPOVER_ID, contentRef);

  /** One side of the pill: its symbol and token count, which spends a token when pressed. */
  function renderSide(side: PoolSide, count: number) {
    const owner = POOL_SIDE_OWNERS[side];
    const hasPoints = count > 0;
    return (
      <button
        type="button"
        className={hasPoints ? 'pool-side-button' : 'pool-side-button pool-side-button-empty'}
        // A side with no tokens stays pressable (and readable by a screen reader), and does nothing.
        aria-disabled={!hasPoints}
        onClick={() => spend(side)}
        aria-label={`${owner}: ${count} ${count === 1 ? 'point' : 'points'}. ${
          hasPoints
            ? `Press to spend one and give it to ${RECEIVER_OF_SPENT_POINT[side]}.`
            : 'Nothing to spend.'
        }`}
        title={hasPoints ? `Spend one ${owner} point` : `${owner} has no points to spend`}
      >
        <PointIcon side={side} />
        {count}
      </button>
    );
  }

  return (
    <div ref={contentRef} className="pool-page">
      <div className="pool-pill" role="group" aria-label="Story points">
        {renderSide('light', pool.lightPoints)}
        {renderSide('dark', pool.darkPoints)}
        {couldNotSave && (
          <span
            className="pool-warning"
            role="img"
            aria-label="The last change could not be saved, so other players may see a different pool."
            title="The last change could not be saved, so other players may see a different pool."
          >
            !
          </span>
        )}
        {isGameMaster && (
          <button
            type="button"
            className="pool-menu-button"
            onClick={() => void openPoolSettingsPopover()}
            aria-label="Story point settings"
            title="Story point settings"
          >
            <DotsIcon />
          </button>
        )}
      </div>
    </div>
  );
}
