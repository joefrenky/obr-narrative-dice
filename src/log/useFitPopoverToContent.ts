/**
 * Keeps a popover exactly as tall as what it shows. A popover blocks the map behind it, so
 * the log must not stay tall when it is closed or when it has few rolls.
 *
 * Owlbear sets the popover's size from the outside, so the page tells Owlbear when its
 * content changes size.
 */
import OBR from '@owlbear-rodeo/sdk';
import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer).
 * @param popoverId The id the popover was opened with.
 * @param contentRef The element that is as tall as the content.
 */
export function useFitPopoverToContent(
  isInOwlbear: boolean,
  popoverId: string,
  contentRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const content = contentRef.current;
    if (!isInOwlbear || !content) return;

    const sizeWatcher = new ResizeObserver(() => {
      // Owlbear may not accept a height of 0, so an empty log is one pixel tall.
      const contentHeight = Math.max(1, Math.ceil(content.getBoundingClientRect().height));
      void OBR.popover.setHeight(popoverId, contentHeight);
    });
    sizeWatcher.observe(content);
    return () => sizeWatcher.disconnect();
  }, [isInOwlbear, popoverId, contentRef]);
}
