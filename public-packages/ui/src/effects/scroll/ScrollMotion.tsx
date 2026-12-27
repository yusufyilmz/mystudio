import { Children, type CSSProperties, type HTMLAttributes } from "react";

import { ScrollTracker } from "./ScrollTracker";
import { resolveScrollVariant, type ScrollVariant } from "./scroll-variant";

export type { ScrollMotionVariant, ScrollVariant } from "./scroll-variant";

export type ScrollMotionProps = HTMLAttributes<HTMLDivElement> & {
  /** Position in a staggered sequence. Omit it to stagger the direct children automatically. */
  index?: number;
  /** Combine entrances with staggered timing or parallax. Sweep takes precedence over reveal. */
  variant?: ScrollVariant;
};

/** Reveal content once, stagger a group, or add parallax in the nearest scrolling area. */
export function ScrollMotion({ children, index, variant, style, ...props }: ScrollMotionProps) {
  const { parallax, reveal, staggered } = resolveScrollVariant(variant);
  if (staggered && index === undefined) {
    return (
      <div {...props} style={style}>
        {Children.map(children, (child, position) =>
          child == null ? null : (
            <ScrollMotion index={position} variant={variant}>
              {child}
            </ScrollMotion>
          ),
        )}
      </div>
    );
  }
  // Match motion-stagger: long lists stop adding delay after the sixth item.
  const delayIndex = staggered ? Math.min(5, Math.max(0, index ?? 0)) : 0;
  return (
    <div
      {...props}
      data-reveal={reveal}
      style={reveal ? ({ "--stagger-index": delayIndex, ...style } as CSSProperties) : style}
    >
      {parallax || reveal ? <ScrollTracker parallax={parallax} reveal={Boolean(reveal)} /> : null}
      {/* Keep the parallax translation independent of the entrance animation. */}
      {parallax ? <div data-parallax="">{children}</div> : children}
    </div>
  );
}
