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
 * @param onHeightChange Called with the height each time it is sent to Owlbear.
 */
export function useFitPopoverToContent(
  isInOwlbear: boolean,
  popoverId: string,
  contentRef: RefObject<HTMLElement | null>,
  onHeightChange?: (height: number) => void,
) {
  useEffect(() => {
    const content = contentRef.current;
    if (!isInOwlbear || !content) return;
    const contentElement: HTMLElement = content;

    function sendHeight() {
      // Owlbear may not accept a height of 0, so an empty log is one pixel tall.
      const contentHeight = Math.max(1, Math.ceil(contentElement.getBoundingClientRect().height));
      void OBR.popover.setHeight(popoverId, contentHeight);
      onHeightChange?.(contentHeight);
    }

    const sizeWatcher = new ResizeObserver(sendHeight);
    sizeWatcher.observe(content);
    return () => sizeWatcher.disconnect();
  }, [isInOwlbear, popoverId, contentRef, onHeightChange]);
}
