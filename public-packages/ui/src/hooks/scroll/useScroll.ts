"use client";

import { type RefObject, useEffect, useRef } from "react";

/** The nearest ancestor that scrolls vertically. `null` means the page does the scrolling. */
function findScroller(node: Element) {
  for (let current = node.parentElement; current; current = current.parentElement) {
    if (current === document.body || current === document.documentElement) return null;
    if (/auto|scroll/.test(getComputedStyle(current).overflowY)) return current;
  }
  return null;
}

/**
 * Calls `read` now, on every scroll and on resize, for whatever scrolls around the element the
 * returned ref is put on. Wrap `read` in `useCallback`.
 */
export function useScroll<T extends HTMLElement>(
  read: (scroller: HTMLElement | null, anchor: T, scrolling: boolean) => void,
  source: "nearest" | RefObject<HTMLElement | null> | null = "nearest",
  observeSize = false,
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const anchor = ref.current;
    if (!anchor) return;
    const scroller = source === "nearest" ? findScroller(anchor) : (source?.current ?? null);
    const run = () => read(scroller, anchor, false);
    const scroll = () => read(scroller, anchor, true);
    const target = scroller ?? window;
    run();
    target.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", run);
    const observer =
      observeSize && typeof ResizeObserver !== "undefined" ? new ResizeObserver(run) : null;
    observer?.observe(anchor);
    if (scroller) observer?.observe(scroller);
    return () => {
      observer?.disconnect();
      target.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", run);
    };
  }, [read, source, observeSize]);
  return ref;
}
