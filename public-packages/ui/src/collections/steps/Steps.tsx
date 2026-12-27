import { Button } from "../../actions/button";
import { ScrollMotion } from "../../effects/scroll/ScrollMotion";
import { cn } from "../../styles/cn";
import { Timeline } from "../timeline";
import type { StepItem, StepsProps } from "./types";

function connector(index: number, current: number | undefined, horizontal: boolean) {
  if (index === current) {
    return cn(
      "before:from-primary before:to-border",
      horizontal ? "before:bg-linear-to-r rtl:before:bg-linear-to-l" : "before:bg-linear-to-b",
    );
  }
  return current !== undefined && index < current ? "before:bg-primary" : "before:bg-border";
}

function StepLabel({ title, description }: Pick<StepItem, "title" | "description">) {
  return (
    <span className="my-auto block min-w-0 wrap-anywhere">
      {title}
      {description && (
        <span className="mt-1 block text-xs font-normal text-muted-foreground">{description}</span>
      )}
    </span>
  );
}

/** A sequence with numbered or illustrated markers and an optional navigator. */
export function Steps({
  items,
  current,
  direction = "vertical",
  onStepChange,
  className,
  scrollVariant = "staggered",
  ...props
}: StepsProps) {
  if (!items.length) return null;
  const horizontal = direction === "horizontal";
  const motion = onStepChange ? false : scrollVariant;
  const rowLayout = horizontal
    ? "flex-col items-center text-center"
    : "@max-[6rem]/steps:flex-col @max-[6rem]/steps:items-center @max-[6rem]/steps:gap-1 @max-[6rem]/steps:text-center @max-[6rem]/steps:text-xs";
  const itemLayout = horizontal
    ? "flex-1 min-w-28 before:start-[calc(50%+1.5rem)] before:top-[21px] before:z-10 before:h-0.5 before:w-[calc(100%-3rem)]"
    : "min-w-0 grow pb-1 last:grow-0 last:pb-0 before:start-[19px] before:top-10 before:-bottom-1 before:w-0.5 @max-[6rem]/steps:before:hidden";

  return (
    <Timeline
      {...props}
      className={cn("@container/steps", horizontal && "flex-row overflow-x-auto", className)}
      data-direction={direction}
      data-slot="steps"
    >
      {items.map(({ id, title, description, content, icon, controls, disabled }, index) => {
        const active = index === current;
        const row = cn(
          "relative flex min-h-11 w-full items-start gap-s rounded-lg px-1 py-1.5 text-start text-sm font-medium text-muted-foreground",
          rowLayout,
          active && "font-semibold text-foreground",
        );
        const label = <StepLabel description={description} title={title} />;
        const body = onStepChange ? label : (content ?? label);
        const rowContent = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] text-xs font-semibold @max-[6rem]/steps:size-6",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-[0_0_6px_2px_color-mix(in_srgb,var(--primary)_calc(20%*var(--shadow-level,1)),transparent)]"
                  : "border-border bg-card",
              )}
            >
              {icon ?? index + 1}
            </span>
            {!motion ? (
              body
            ) : (
              <ScrollMotion className="my-auto min-w-0" index={index} variant={motion}>
                {body}
              </ScrollMotion>
            )}
          </>
        );

        return (
          <li
            aria-current={active && !onStepChange ? "step" : undefined}
            className={cn(
              "relative before:pointer-events-none before:absolute before:rounded-full last:before:hidden",
              itemLayout,
              connector(index, current, horizontal),
            )}
            key={id}
          >
            {onStepChange ? (
              <Button
                aria-controls={controls}
                aria-current={active ? "step" : undefined}
                className={cn(
                  row,
                  "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
                  active ? "bg-primary/10" : "enabled:hover:bg-muted enabled:hover:text-foreground",
                )}
                disabled={disabled}
                onClick={() => onStepChange(index)}
                type="button"
                variant="unstyled"
              >
                {rowContent}
              </Button>
            ) : (
              <div className={row}>{rowContent}</div>
            )}
          </li>
        );
      })}
    </Timeline>
  );
}
