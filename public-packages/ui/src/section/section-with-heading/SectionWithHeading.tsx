import { useId } from "react";

import { Separator } from "../../layout/separator";
import { cn } from "../../styles/cn";
import { SectionHeading } from "../../typography/section-heading";
import { headingDividerClass } from "../section/landing-styles";
import { SectionFrame } from "../section-frame";
import type { SectionWithHeadingProps } from "../types";

/** Compose a frame and heading with independent IDs, layouts and styles. */
export function SectionWithHeading({
  children,
  heading,
  headingProps,
  separator = true,
  ...frame
}: SectionWithHeadingProps) {
  const generatedId = useId();
  const showSeparator =
    separator && Boolean(headingProps || heading) && children != null && children !== false;
  return (
    <SectionFrame
      {...frame}
      heading={
        headingProps ? (
          <SectionHeading
            {...headingProps}
            className={cn(
              showSeparator && headingDividerClass,
              showSeparator &&
                "after:[inset-inline-end:calc(-1*var(--spacing-sm))] min-[761px]:[.split-landing>&]:after:block",
              headingProps.sticky && "md:z-10 md:py-sm",
              headingProps.sticky &&
                (frame.surface === "card" || frame.surface === "muted"
                  ? "md:bg-inherit"
                  : "md:bg-background"),
              headingProps.className,
            )}
            id={headingProps.id ?? (frame.id ? `${frame.id}-heading` : generatedId)}
            level={headingProps.level ?? 2}
          />
        ) : (
          heading
        )
      }
    >
      {showSeparator && (
        <Separator
          className={cn(
            "mb-xl",
            headingProps && "min-[761px]:[.split-landing>.section-content>&]:hidden",
          )}
        />
      )}
      {children}
    </SectionFrame>
  );
}
