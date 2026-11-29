/**
 * Keeps a popover exactly as tall as what it shows. A popover blocks the map behind it, so
 * the log must not stay tall when it is closed or when it has few rolls.
 *
 * Owlbear sets the popover's size from the outside, so the page tells Owlbear when its
 * content changes size. A height is only sent when it differs from the last one sent, because
 * every call makes Owlbear redraw the popover, which shows as a blink.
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
    let lastSentHeight: number | undefined;

    function sendHeight() {
      // Owlbear may not accept a height of 0, so an empty log is one pixel tall.
      const contentHeight = Math.max(1, Math.ceil(contentElement.getBoundingClientRect().height));
      if (contentHeight === lastSentHeight) return;
      lastSentHeight = contentHeight;
      void OBR.popover.setHeight(popoverId, contentHeight);
      onHeightChange?.(contentHeight);
    }

    const sizeWatcher = new ResizeObserver(sendHeight);
    sizeWatcher.observe(content);
    return () => sizeWatcher.disconnect();
  }, [isInOwlbear, popoverId, contentRef, onHeightChange]);
}
