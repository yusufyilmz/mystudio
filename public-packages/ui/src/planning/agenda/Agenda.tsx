"use client";

import type { ComponentProps, ReactNode } from "react";

import { CalendarDays, Plus } from "lucide-react";

import { Button } from "../../actions/button";
import { Card } from "../../cards/card";
import { useUiText } from "../../layout/locale";
import { ViewState } from "../../layout/page-variants/ViewState";
import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";
import { AgendaEntry, type AgendaEntryState } from "./AgendaEntry";

export type AgendaEntryItem = {
  id: string;
  time: string;
  title: string;
  detail?: string;
  state?: AgendaEntryState;
  /** Set false for events that are not tasks, which get no completion control. */
  completable?: boolean;
  icon?: ReactNode;
};

export type AgendaProps = Omit<ComponentProps<"section">, "children"> & {
  /** Heading, such as "Agenda". */
  title: string;
  /** Day shown under the heading, such as "Wednesday, 9 December". */
  date: string;
  /** Entries for the day, already sorted by time. */
  entries: AgendaEntryItem[];
  /** Heading and line shown instead of the entries when there are none. */
  emptyTitle?: string;
  emptyLabel?: string;
  /** `compact` suits a phone: tighter padding and an icon-only add button. */
  layout?: "compact" | "wide";
  onToggleEntry?: (id: string, completed: boolean) => void;
  /** Opens an entry. Rows get no chevron when omitted. */
  onOpenEntry?: (id: string) => void;
  /** Time zone name shown in the footer. */
  timezone?: string;
  /** Called when the user asks to create an event. Hidden when omitted. */
  onNewEvent?: () => void;
  /** Called when the user opens the full calendar. Hidden when omitted. */
  onViewCalendar?: () => void;
};

/**
 * The events for one day as a card list. Presentation only: entries and actions come from
 * the caller.
 */
export function Agenda({
  className,
  date,
  emptyLabel: emptyLabelProp,
  emptyTitle: emptyTitleProp,
  entries,
  layout = "wide",
  onNewEvent,
  onOpenEntry,
  onToggleEntry,
  onViewCalendar,
  timezone,
  title,
  ...props
}: AgendaProps) {
  const uiText = useUiText("agenda");
  const emptyLabel =
    emptyLabelProp === undefined
      ? uiText("emptyLabel", "Your day is clear. Add an event when you need it.")
      : emptyLabelProp;
  const emptyTitle =
    emptyTitleProp === undefined ? uiText("emptyTitle", "Nothing planned") : emptyTitleProp;

  const compact = layout === "compact";
  return (
    <section className={className} data-layout={layout} data-slot="agenda" {...props}>
      <Card className={cn("gap-md rounded-2xl", compact ? "p-md" : "p-lg")} interaction="static">
        <header className="flex items-center justify-between gap-md">
          <div className="grid min-w-0 gap-xs">
            <Typography as="h2" className="tracking-normal" variant="h3">
              {title}
            </Typography>
            <Typography as="p" color="muted" variant="small">
              {date}
            </Typography>
          </div>
          {onNewEvent ? (
            <Button
              onClick={onNewEvent}
              size={compact ? "icon-lg" : "lg"}
              tooltip={uiText("newEvent", "New event")}
            >
              <Plus aria-hidden />
              {compact ? null : uiText("newEvent", "New event")}
            </Button>
          ) : null}
        </header>
        {entries.length === 0 ? (
          <ViewState
            actions={
              onNewEvent ? (
                <Button onClick={onNewEvent}>{uiText("addEvent", "Add event")}</Button>
              ) : undefined
            }
            description={emptyLabel}
            icon={<CalendarDays />}
            layout="stack"
            title={emptyTitle}
            type="ghost"
          />
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {entries.map((entry) => (
              <li key={entry.id}>
                <AgendaEntry
                  detail={entry.detail}
                  icon={entry.icon}
                  onCompletedChange={(done) => onToggleEntry?.(entry.id, done)}
                  onOpen={onOpenEntry ? () => onOpenEntry(entry.id) : undefined}
                  showCompletion={entry.completable ?? true}
                  state={entry.state}
                  time={entry.time}
                  title={entry.title}
                />
              </li>
            ))}
          </ul>
        )}
        {timezone || onViewCalendar ? (
          <footer className="flex items-center justify-between gap-md">
            <span className="text-xs text-muted-foreground">{timezone}</span>
            {onViewCalendar ? (
              <Button className="h-10" onClick={onViewCalendar} variant="ghost">
                {uiText("viewCalendar", "View calendar")}
              </Button>
            ) : null}
          </footer>
        ) : null}
      </Card>
    </section>
  );
}
