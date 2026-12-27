import { Children, type HTMLAttributes, type ReactNode } from "react";

import { ScrollMotion, type ScrollVariant } from "../../effects/scroll/ScrollMotion";
import { cn } from "../../styles/cn";

export interface ScrollAreaProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  children?: ReactNode;
  /** Animate each direct child inside the viewport. Omit or pass false for native scrolling alone. */
  scrollVariant?: ScrollVariant;
  /**
   * Accessible name for the scrollable region. Set it when the content is meaningful on its own.
   * The viewport is always focusable so keyboard users can scroll it.
   */
  viewportLabel?: string;
}

/**
 * Vertical scroll container with native scrolling. Set a height through `className`,
 * for example `h-64`, so the viewport has something to scroll within.
 */
export function ScrollArea({
  children,
  className,
  scrollVariant,
  viewportLabel,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      {...props}
      className={cn(
        "relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground",
        className,
      )}
    >
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[inherit] outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be keyboard reachable so users can scroll them.
        tabIndex={0}
        {...(viewportLabel ? { "aria-label": viewportLabel, role: "region" } : {})}
      >
        {scrollVariant && scrollVariant.length > 0
          ? Children.map(children, (child, index) =>
              child == null ? null : (
                <ScrollMotion index={index} variant={scrollVariant}>
                  {child}
                </ScrollMotion>
              ),
            )
          : children}
      </div>
    </div>
  );
}
