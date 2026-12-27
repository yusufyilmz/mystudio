import { Children, type ComponentProps, cloneElement, isValidElement, type ReactNode } from "react";

import type { ScrollVariant } from "../../effects/scroll/ScrollMotion";
import { cn } from "../../styles/cn";
import { TimelineItem, type TimelineItemProps } from "./TimelineItem";

export type TimelineProps = ComponentProps<"ol"> & {
  /** TimelineItem children, in chronological order. */
  children: ReactNode;
  className?: string;
  /** Direct TimelineItem bodies stagger by default. Pass false to keep them still. */
  scrollVariant?: ScrollVariant;
};

/** An ordered list of events. The connector between items is drawn by each TimelineItem. */
export function Timeline({
  children,
  className,
  scrollVariant = "staggered",
  ...props
}: TimelineProps) {
  return (
    <ol {...props} className={cn("m-0 flex list-none flex-col p-0", className)}>
      {Children.map(children, (child, index) => {
        // Other lists reuse the timeline layout and own their markers and interactions.
        if (!isValidElement<TimelineItemProps>(child) || child.type !== TimelineItem) return child;
        return cloneElement(child, {
          index,
          scrollVariant: child.props.scrollVariant ?? scrollVariant,
        });
      })}
    </ol>
  );
}
