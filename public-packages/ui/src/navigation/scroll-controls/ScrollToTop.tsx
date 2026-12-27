/** Adapted from Once UI (MIT). Copyright (c) 2024-2025 Once UI. */
"use client";

import { type ReactNode, useCallback, useState } from "react";

import { ArrowUp } from "lucide-react";

import { Button } from "../../actions/button";
import { readScrollMetrics, scrollToStart } from "../../hooks/scroll/scroll-metrics";
import { useScroll } from "../../hooks/scroll/useScroll";
import { useUiText } from "../../layout/locale";
import { useMotionPreference } from "../../motion/useMotionPreference";
import { cn } from "../../styles/cn";
import { scrollControl } from "./styles";

export type ScrollToTopProps = {
  /** Replaces the arrow with a label, until the end of the content. */
  children?: ReactNode;
  /** Pixels scrolled before the button appears. */
  offset?: number;
  /** At the end of the content the arrow bounces to invite going back. Motion settings can stop it. */
  bounce?: boolean;
  /** Defaults to the label, or "Scroll to top". */
  "aria-label"?: string;
  className?: string;
};

/**
 * A floating button that appears after some scrolling and returns to the top. At the end of the
 * content it is a round bouncing arrow. Put it last inside a scrolling box to work on that box;
 * anywhere else it works on the page.
 */
export function ScrollToTop({
  children,
  offset = 300,
  bounce = true,
  className,
  "aria-label": label,
}: ScrollToTopProps) {
  const uiText = useUiText("scrollToTop");

  const [{ atEnd, box, visible }, setState] = useState<{
    atEnd: boolean;
    box: HTMLElement | null;
    visible: boolean;
  }>({ atEnd: false, box: null, visible: false });
  const { transitions } = useMotionPreference();
  const read = useCallback(
    (scroller: HTMLElement | null) => {
      const { top, max } = readScrollMetrics(scroller);
      const visible = top > offset;
      // A few pixels of slack, because zoomed pages rarely land exactly on the last one.
      setState({
        atEnd: visible && top >= max - 8,
        box: scroller,
        visible,
      });
    },
    [offset],
  );
  const ref = useScroll<HTMLDivElement>(read);
  const arrow = atEnd || children == null;
  const name =
    label ?? (typeof children === "string" ? children : uiText("scrollTop", "Scroll to top"));

  return (
    <div
      className={cn(
        "pointer-events-none bottom-0 z-40 flex h-0 items-end justify-end",
        box ? "sticky" : "fixed inset-x-0",
      )}
      ref={ref}
    >
      <Button
        {...(arrow
          ? { "aria-label": name, size: "icon-xl" as const, variant: "neutral" as const }
          : { "aria-label": label, variant: "ghost" as const })}
        aria-hidden={!visible}
        className={cn(
          scrollControl,
          "me-md mb-[max(var(--spacing-md),env(safe-area-inset-bottom))] motion-safe:transition-opacity",
          arrow ? "size-10 pointer-coarse:size-11 [&_svg]:size-4" : "h-10 px-sm",
          atEnd && bounce && transitions && "motion-safe:animate-bounce",
          visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
          className,
        )}
        data-slot="scroll-to-top"
        onClick={() => scrollToStart(box, transitions)}
        tabIndex={visible ? 0 : -1}
      >
        {arrow ? <ArrowUp aria-hidden="true" /> : children}
      </Button>
    </div>
  );
}
