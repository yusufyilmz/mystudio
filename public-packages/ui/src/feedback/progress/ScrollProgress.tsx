"use client";

import { type CSSProperties, useCallback, useState } from "react";

import { readScrollMetrics } from "../../hooks/scroll/scroll-metrics";
import { useScroll } from "../../hooks/scroll/useScroll";
import { accentLine } from "../../styles/accent-line";
import { cn } from "../../styles/cn";

export type ScrollProgressProps = { className?: string; position?: "top" | "bottom" };

/**
 * Tracks the page or nearest scrolling box. Inside a box, render the top bar
 * before the content and the bottom bar after it.
 */
export function ScrollProgress({ className, position = "top" }: ScrollProgressProps) {
  const [{ boxed, progress }, setState] = useState({ boxed: false, progress: 0 });
  const read = useCallback((scroller: HTMLElement | null) => {
    const { top, max } = readScrollMetrics(scroller);
    setState({
      boxed: Boolean(scroller),
      progress: max > 0 ? Math.max(0, Math.min(1, top / max)) : 0,
    });
  }, []);
  const ref = useScroll<HTMLDivElement>(read);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none z-50 h-0",
        boxed ? "sticky" : "fixed inset-x-0",
        position === "bottom" ? "bottom-0" : "top-0",
        className,
      )}
      data-slot="scroll-progress"
      ref={ref}
    >
      <div
        className={cn(
          "h-[2px] forced-colors:border-t-2",
          accentLine,
          position === "bottom" && "absolute inset-x-0 bottom-0",
        )}
        data-scroll-progress=""
        style={{ "--scroll-progress": progress } as CSSProperties}
      />
    </div>
  );
}
