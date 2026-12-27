"use client";

import {
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";

import { ArrowUpRight } from "lucide-react";

import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";
import { Card, type CardProps } from "../card";

/** Let opacity settle before the row finishes opening. */
const foldClass =
  "grid transition-[grid-template-rows,opacity,visibility] ease-(--ease-out-expo) [transition-duration:calc(580ms*var(--motion-scale,1)),calc(380ms*var(--motion-scale,1)),calc(580ms*var(--motion-scale,1))]";

/** Text styles for the details slot, matching the live description, project and credit lines. */
const detailsTextClass =
  "pt-2.5 text-sm leading-5.5 text-foreground [&_p]:leading-5.5 [&_p]:whitespace-pre-line [&_p]:text-muted-foreground [&_:is(h4,h5)]:mt-md [&_:is(h4,h5)]:mb-1.5 [&_:is(h4,h5)]:font-semibold [&_:is(h4,h5)]:text-foreground";

/** Arrow on the disclosure button; turns when the card is open. */
const arrowClass =
  "transition-transform [transition-duration:calc(var(--transition-medium)*var(--motion-scale,1))]";

export type RevealCardHints = {
  /** Shown to mouse users. */
  hover?: string;
  /** Shown on touch screens. */
  touch?: string;
  /** Shown while the button has keyboard focus. */
  keyboard?: string;
  /** Shown on touch screens while the card is open. */
  close?: string;
};

export type RevealCardMode = "quiet" | "rich" | "standard";

export type RevealCardProps = {
  id?: string;
  /** A visual or eyebrow above the heading, outside its accessible name. */
  intro?: ReactNode;
  /** Identifies this disclosure amongst several cards on a page. */
  subject?: string;
  /** Localized disclosure name. aria-expanded announces its state. */
  toggleLabel?: string;
  /** Figma `Heading`. */
  heading: ReactNode;
  /** Line under the heading, such as a role. */
  subtitle?: ReactNode;
  /** Figma `Brief`, always visible. */
  brief?: ReactNode;
  /** Figma `Details`, shown when expanded. */
  details: ReactNode;
  /** Figma `Preview media`, shown in `rich` mode only. */
  media?: ReactNode;
  /** Figma `Mode`: standard surface, rich with media, or quiet without a surface. */
  mode?: RevealCardMode;
  /** Keep the surface still when only the disclosure button is clickable. */
  interaction?: "lift" | "static";
  /** Initial state when uncontrolled. Figma `State` expanded is `true`. */
  defaultExpanded?: boolean;
  /** Controlled expanded state. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  gradient?: CardProps["gradient"];
  /** Circle an accent arc round the border. On by default outside `quiet`. */
  shimmer?: boolean;
  /**
   * Show a text hint on the toggle that matches the input: hover with a mouse, tap on touch,
   * and a keyboard hint while focused. `true` uses the English defaults.
   */
  hints?: boolean | RevealCardHints;
  /** Small closing line under the details, such as a photo or project credit. */
  credit?: ReactNode;
  className?: string;
};

/**
 * Open state and the pointer, focus and Escape rules. A click pins the card open or closed;
 * until then, a mouse hover or keyboard focus opens it and leaving closes it.
 */
function useRevealState({
  defaultExpanded,
  expanded,
  onExpandedChange,
}: {
  defaultExpanded: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) {
  const isControlled = expanded !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultExpanded);
  const open = expanded ?? innerOpen;
  const pinned = useRef(defaultExpanded);
  const pointerIntent = useRef(false);

  const setOpen = (next: boolean) => {
    if (!isControlled) setInnerOpen(next);
    onExpandedChange?.(next);
  };

  const onToggle = () => {
    const next = isControlled ? !open : !pinned.current;
    pinned.current = next;
    pointerIntent.current = false;
    setOpen(next);
  };

  const onPointerDownCapture = () => {
    pointerIntent.current = true;
  };

  const onPointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && !pinned.current) setOpen(true);
  };

  const onPointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && !pinned.current) setOpen(false);
  };

  const onFocusCapture = () => {
    if (!pointerIntent.current) setOpen(true);
  };

  const onBlurCapture = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (pinned.current) return;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || !open) return;
    pinned.current = false;
    // Focusing the toggle must not re-open the card through the focus handler.
    pointerIntent.current = true;
    setOpen(false);
    event.currentTarget.querySelector<HTMLButtonElement>("[data-reveal-toggle]")?.focus();
    pointerIntent.current = false;
  };

  return {
    cardEvents: {
      onBlurCapture,
      onFocusCapture,
      onKeyDown,
      onPointerDownCapture,
      onPointerEnter,
      onPointerLeave,
    },
    onToggle,
    open,
  };
}

function RevealToggle({
  detailsId,
  subject,
  toggleLabel,
  hints,
  onToggle,
  open,
}: {
  detailsId: string;
  subject?: string;
  toggleLabel?: string;
  hints: boolean | RevealCardHints | undefined;
  onToggle: () => void;
  open: boolean;
}) {
  const uiText = useUiText("revealCard");

  const action = open ? uiText("action", "Hide details") : uiText("showDetails", "Show details");
  const label = toggleLabel?.trim() || (subject ? `${action} for ${subject}` : action);
  const arrow = <ArrowUpRight aria-hidden="true" className={cn(arrowClass, open && "rotate-90")} />;

  if (!hints) {
    return (
      <Button
        aria-controls={detailsId}
        aria-expanded={open}
        className="text-foreground"
        data-reveal-toggle=""
        onClick={onToggle}
        size="icon-xl"
        tooltip={label}
        variant="ghost"
      >
        {arrow}
      </Button>
    );
  }

  const hintText = hints === true ? {} : hints;

  return (
    <Button
      aria-controls={detailsId}
      aria-expanded={open}
      className="group/reveal-toggle h-auto min-h-9 max-w-1/2 gap-xs px-sm text-sm whitespace-normal text-muted-foreground"
      data-reveal-toggle=""
      onClick={onToggle}
      type="button"
      variant="ghost"
    >
      <span data-slot="reveal-card-hint">
        <span className="pointer-coarse:hidden group-focus-visible/reveal-toggle:hidden">
          {hintText.hover || uiText("hoverExplore", "Hover to explore")}
        </span>
        <span className="hidden pointer-coarse:inline group-focus-visible/reveal-toggle:hidden">
          {open
            ? hintText.close || uiText("tapClose", "Tap to close")
            : hintText.touch || uiText("tapDetails", "Tap for details")}
        </span>
        <span className="hidden group-focus-visible/reveal-toggle:inline">
          {hintText.keyboard || label}
        </span>
      </span>
      {arrow}
    </Button>
  );
}

/**
 * A card whose details reveal on hover (mouse only), keyboard focus, or the disclosure button.
 * A click pins the state. Escape collapses and returns focus to the button. Touch uses the button.
 */
export function RevealCard({
  gradient,
  brief,
  className,
  credit,
  defaultExpanded = false,
  details,
  expanded,
  heading,
  id,
  intro,
  subject,
  toggleLabel,
  hints,
  media,
  interaction = "lift",
  mode = "standard",
  onExpandedChange,
  shimmer = true,
  subtitle,
}: RevealCardProps) {
  const detailsId = useId();
  const { open, onToggle, cardEvents } = useRevealState({
    defaultExpanded,
    expanded,
    onExpandedChange,
  });

  const showMedia = mode === "rich" && media != null;
  const surfaced = mode !== "quiet";

  return (
    <Card
      className={cn(
        "w-full",
        shimmer && surfaced && "motion-border-shimmer motion-reduce:before:animate-none",
        open && surfaced && "border-primary/60 before:paused",
        className,
      )}
      data-mode={mode}
      data-slot="reveal-card"
      data-state={open ? "expanded" : "compact"}
      gradient={gradient}
      id={id}
      interaction={surfaced ? interaction : "static"}
      layout="stack"
      {...cardEvents}
      type={surfaced ? "default" : "ghost"}
    >
      <div className="flex min-w-0 flex-col wrap-anywhere">
        {intro}
        {showMedia ? (
          <div
            className="mb-md min-w-0 overflow-hidden rounded-lg [&_img]:aspect-video [&_img]:w-full [&_img]:object-cover"
            data-slot="reveal-card-media"
          >
            {media}
          </div>
        ) : null}
        <div className="flex items-center gap-sm">
          <Typography
            as="h3"
            className="min-w-0 flex-1 text-xl font-semibold leading-6.5 tracking-tight text-foreground"
            variant="inherit"
          >
            {heading}
          </Typography>
          <RevealToggle
            detailsId={detailsId}
            hints={hints}
            onToggle={onToggle}
            open={open}
            subject={subject}
            toggleLabel={toggleLabel}
          />
        </div>
        {subtitle ? (
          <Typography as="p" className="mt-xs text-sm text-muted-foreground" variant="inherit">
            {subtitle}
          </Typography>
        ) : null}
        {brief ? (
          <div
            aria-hidden={open}
            className={cn(foldClass, open ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]")}
            data-slot="reveal-card-brief"
          >
            <div className="min-h-0 overflow-hidden">
              <Typography
                as="p"
                className="line-clamp-2 pt-2.5 text-sm leading-5 text-muted-foreground"
                variant="inherit"
              >
                {brief}
              </Typography>
            </div>
          </div>
        ) : null}
        <div
          aria-hidden={!open}
          className={cn(
            foldClass,
            open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0",
          )}
          data-slot="reveal-card-details"
          id={detailsId}
          inert={!open}
        >
          <div className="min-h-0 overflow-hidden">
            <div className={detailsTextClass}>
              {details}
              {credit ? (
                <Typography
                  as="p"
                  className="mt-5 text-xs text-muted-foreground"
                  data-slot="reveal-card-credit"
                  variant="inherit"
                >
                  {credit}
                </Typography>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
