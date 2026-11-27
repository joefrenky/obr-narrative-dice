/**
 * Draws tooltips in Owlbear's style (a small dark rounded label) in place of the browser's own.
 *
 * Nothing needs to be wrapped. Every element that already has a `title` gets one. While the
 * pointer is over such an element its `title` is set aside so the browser does not show its own
 * tooltip too, and it is put back as soon as the pointer leaves, so the `title` stays what
 * describes the element to a screen reader. Keyboard focus shows the tooltip as well. Touch
 * screens have no hovering, so they get none.
 *
 * Put one of these on a page. A tooltip can only be drawn inside the window of its page. A page
 * whose window is too small to hold one (the story point pill) can pass `onRoomNeeded`: it is
 * called with true as soon as the pointer reaches something with a tooltip, so the page can make
 * its window taller, and with false a moment after the pointer has left, so it can shrink again.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { placeTooltip } from './tooltipPlacement';
import type { ScreenBox } from './tooltipPlacement';
import './tooltip.css';

/** How long the pointer rests on something before its tooltip shows, in milliseconds. */
const HOVER_DELAY_MILLISECONDS = 350;

/**
 * How long the extra room is kept after the pointer leaves, in milliseconds. Moving from one
 * button to the next leaves for a moment, and the window should not shrink and grow for that.
 */
const ROOM_RELEASE_DELAY_MILLISECONDS = 200;

/** Where the title is kept while the tooltip is up. */
const SET_ASIDE_ATTRIBUTE = 'data-tooltip-text';

/** The element at or above this one that has a tooltip, or null. */
function findTooltipHost(element: EventTarget | null): HTMLElement | null {
  if (!(element instanceof Element)) return null;
  const host = element.closest<HTMLElement>(`[title], [${SET_ASIDE_ATTRIBUTE}]`);
  return host && readTooltipText(host) !== '' ? host : null;
}

/** The text a host shows, whether its title is in place or set aside. */
function readTooltipText(host: HTMLElement): string {
  return host.getAttribute(SET_ASIDE_ATTRIBUTE) ?? host.getAttribute('title') ?? '';
}

/** Sets the title aside, so the browser's own tooltip does not show. */
function setTitleAside(host: HTMLElement) {
  const title = host.getAttribute('title');
  if (title === null) return;
  host.setAttribute(SET_ASIDE_ATTRIBUTE, title);
  host.removeAttribute('title');
}

/** Puts a title back, unless something has already given the element a new one. */
function restoreTitle(host: HTMLElement) {
  const title = host.getAttribute(SET_ASIDE_ATTRIBUTE);
  if (title === null) return;
  if (!host.hasAttribute('title')) host.setAttribute('title', title);
  host.removeAttribute(SET_ASIDE_ATTRIBUTE);
}

/** What is being shown: the words, and the box of the element they describe. */
interface ShownTooltip {
  text: string;
  anchor: ScreenBox;
}

interface TooltipLayerProps {
  /** Tells the page when its window needs room for a tooltip (see above). */
  onRoomNeeded?: (isNeeded: boolean) => void;
}

export function TooltipLayer({ onRoomNeeded }: TooltipLayerProps) {
  const [shown, setShown] = useState<ShownTooltip | null>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  // The window's size, so a tooltip is placed again if the window changes size after it opens.
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const tooltipRef = useRef<HTMLDivElement>(null);
  // The listeners below are set up once, so they read the newest callback through this.
  const roomNeededRef = useRef(onRoomNeeded);
  useEffect(() => {
    roomNeededRef.current = onRoomNeeded;
  }, [onRoomNeeded]);

  // Listens to the whole page, so any element with a title gets a tooltip.
  useEffect(() => {
    let currentHost: HTMLElement | null = null;
    let showTimer: number | undefined;
    let roomReleaseTimer: number | undefined;
    let isRoomRequested = false;

    /** Asks the page for room, or lets it go a moment later. */
    function requestRoom() {
      window.clearTimeout(roomReleaseTimer);
      if (isRoomRequested) return;
      isRoomRequested = true;
      roomNeededRef.current?.(true);
    }
    function releaseRoomSoon() {
      if (!isRoomRequested) return;
      window.clearTimeout(roomReleaseTimer);
      roomReleaseTimer = window.setTimeout(() => {
        isRoomRequested = false;
        roomNeededRef.current?.(false);
      }, ROOM_RELEASE_DELAY_MILLISECONDS);
    }

    function hide() {
      window.clearTimeout(showTimer);
      if (currentHost) restoreTitle(currentHost);
      currentHost = null;
      setShown(null);
      setPosition(null);
      releaseRoomSoon();
    }

    function show(host: HTMLElement) {
      const box = host.getBoundingClientRect();
      setShown({
        text: readTooltipText(host),
        anchor: { left: box.left, top: box.top, width: box.width, height: box.height },
      });
    }

    function handlePointerOver(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      const host = findTooltipHost(event.target);
      if (host === currentHost) return;
      hide();
      if (!host) return;
      currentHost = host;
      setTitleAside(host);
      requestRoom();
      showTimer = window.setTimeout(() => show(host), HOVER_DELAY_MILLISECONDS);
    }

    function handlePointerOut(event: PointerEvent) {
      if (!currentHost) return;
      const leftForAnotherPlace = event.relatedTarget;
      if (leftForAnotherPlace instanceof Node && currentHost.contains(leftForAnotherPlace)) return;
      hide();
    }

    function handleFocusIn(event: FocusEvent) {
      const host = findTooltipHost(event.target);
      // Only keyboard focus shows a tooltip. A click also focuses a button, and that is no reason to.
      if (!host || !host.matches(':focus-visible')) return;
      hide();
      requestRoom();
      show(host);
    }

    function handleResize() {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    }

    document.addEventListener('pointerover', handlePointerOver);
    document.addEventListener('pointerout', handlePointerOut);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', hide);
    // Pressing, scrolling or leaving the window puts the tooltip away.
    document.addEventListener('pointerdown', hide, true);
    document.addEventListener('scroll', hide, true);
    document.addEventListener('keydown', hide, true);
    window.addEventListener('blur', hide);
    window.addEventListener('resize', handleResize);

    return () => {
      hide();
      window.clearTimeout(roomReleaseTimer);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', hide);
      document.removeEventListener('pointerdown', hide, true);
      document.removeEventListener('scroll', hide, true);
      document.removeEventListener('keydown', hide, true);
      window.removeEventListener('blur', hide);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // The tooltip is first drawn out of sight so it can be measured, then moved to its place.
  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!shown || !tooltip) return;
    setPosition(
      placeTooltip(
        shown.anchor,
        { width: tooltip.offsetWidth, height: tooltip.offsetHeight },
        windowSize,
        // A window that grows for its tooltips may not have grown yet, so always go below.
        roomNeededRef.current !== undefined,
      ),
    );
  }, [shown, windowSize]);

  if (!shown) return null;
  return (
    <div
      ref={tooltipRef}
      className="tooltip"
      role="presentation"
      style={position ? { left: position.left, top: position.top } : { visibility: 'hidden' }}
    >
      {shown.text}
    </div>
  );
}
