"use client";

import type { ComponentProps, ReactNode } from "react";

import {
  ArrowUpRight,
  type LucideIcon,
  PanelsTopLeft,
  PenLine,
  TextAlignStart,
} from "lucide-react";

import { Button } from "../../actions/button";
import { EffectLayer, LightingLayer } from "../../effects/background";
import { type Effect, effectAttributes, resolveEffect } from "../../effects/presets";
import { cn } from "../../styles/cn";

export type ChatStarterIcon = "pen" | "lines" | "layout";

const starterIcons = {
  layout: PanelsTopLeft,
  lines: TextAlignStart,
  pen: PenLine,
} satisfies Record<ChatStarterIcon, LucideIcon>;

export type ChatStarterItemProps = Omit<ComponentProps<"button">, "children" | "type" | "title"> & {
  /** Short action the person can take, such as "Refine my summary". */
  title: ReactNode;
  icon?: ChatStarterIcon;
  composition?: Effect;
  /** `stacked` suits a grid of cards; `row` suits a list on narrow screens. */
  layout?: "stacked" | "row";
  /** Marks the starter as the one that fills the composer. */
  selected?: boolean;
} & (
    | { detail: ReactNode; description?: never }
    /** Accept the original AISuggestionCard prop without forwarding it to the button. */
    | { description: ReactNode; detail?: never; type?: ComponentProps<"button">["type"] }
  );

const iconBox =
  "grid size-7.5 shrink-0 place-items-center rounded-lg border border-border bg-card text-primary";

const arrow =
  "shrink-0 text-muted-foreground group-[:enabled:hover]:text-primary motion-safe:group-[:enabled:hover]:translate-x-0.5 motion-safe:group-[:enabled:hover]:-translate-y-0.5 motion-safe:transition motion-safe:duration-150";

/**
 * A suggested first message shown as a button card. It reports its pressed state, so a list
 * can show which starter is in the composer.
 */
export function ChatStarterItem({
  title,
  detail,
  description,
  icon = "pen",
  composition = "editorial",
  layout = "stacked",
  selected = false,
  className,
  ...props
}: ChatStarterItemProps) {
  const Icon = starterIcons[icon];
  const resolved = resolveEffect({ effect: composition });
  const { effect, lighting } = resolved.background;
  const copy = (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-sm leading-4.5 font-bold text-foreground">{title}</span>
      <span className="text-xs leading-4.5 font-medium text-muted-foreground">
        {detail ?? description}
      </span>
    </span>
  );

  return (
    <Button
      {...effectAttributes(resolved)}
      aria-pressed={selected}
      className={cn(
        "group relative isolate min-w-0 cursor-pointer overflow-hidden rounded-xl border border-border bg-card text-start shadow-sm outline-none enabled:hover:border-primary/40 enabled:hover:bg-muted enabled:hover:shadow-md enabled:active:shadow-xs motion-safe:motion-lift motion-safe:enabled:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-[color,background-color,border-color,box-shadow,translate,scale] motion-safe:duration-150",
        layout === "row"
          ? "flex items-center gap-3 px-3 py-2.5"
          : "flex w-full flex-col gap-2 px-3.25 pt-3 pb-3.25 @max-[600px]/chat-starters:grid @max-[600px]/chat-starters:grid-cols-[auto_minmax(0,1fr)_auto] @max-[600px]/chat-starters:items-center @max-[600px]/chat-starters:px-3 @max-[600px]/chat-starters:py-2.5",
        selected &&
          "border-primary/50 bg-primary/5 shadow-md ring-1 ring-primary/50 enabled:hover:bg-primary/10",
        className,
      )}
      data-layout={layout}
      data-selected={selected || undefined}
      data-slot="chat-starter"
      type="button"
      unstyled
      {...props}
    >
      {effect !== "none" && <EffectLayer as="span" effect={effect} />}
      <LightingLayer lighting={lighting} />
      {layout === "row" ? (
        <>
          <span aria-hidden="true" className={iconBox} data-slot="chat-starter-icon">
            <Icon size={16} strokeWidth={1.65} />
          </span>
          <span className="min-w-0 flex-1">{copy}</span>
          <ArrowUpRight aria-hidden="true" className={arrow} size={15} strokeWidth={2} />
        </>
      ) : (
        <>
          <span className="flex items-center justify-between gap-2 @max-[600px]/chat-starters:contents">
            <span aria-hidden="true" className={iconBox} data-slot="chat-starter-icon">
              <Icon size={16} strokeWidth={1.65} />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className={cn(
                arrow,
                "@max-[600px]/chat-starters:col-start-3 @max-[600px]/chat-starters:row-start-1",
              )}
              size={15}
              strokeWidth={2}
            />
          </span>
          <span className="min-w-0 @max-[600px]/chat-starters:col-start-2 @max-[600px]/chat-starters:row-start-1">
            {copy}
          </span>
        </>
      )}
    </Button>
  );
}
