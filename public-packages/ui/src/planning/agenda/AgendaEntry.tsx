"use client";

import type { ReactNode } from "react";

import { CalendarDays, ChevronRight } from "lucide-react";

import { Button } from "../../actions/button";
import { Checkbox } from "../../forms/checkbox";
import { useUiText } from "../../layout/locale";
import { defaultUiMessages } from "../../layout/locale/default-messages";
import { cn } from "../../styles/cn";

export type AgendaEntryState = "pending" | "completed" | "read-only" | "busy" | "skipped" | "focus";

export type AgendaEntryProps = {
  time: string;
  title: string;
  detail?: string;
  /** Optional status text such as "Overdue", shown under the details. */
  stateLabel?: string;
  icon?: ReactNode;
  state?: AgendaEntryState;
  showCompletion?: boolean;
  showDetail?: boolean;
  onCompletedChange?: (completed: boolean) => void;
  onOpen?: () => void;
  openLabel?: string;
  className?: string;
};

const stateNotes: Partial<Record<AgendaEntryState, string>> = {
  busy: defaultUiMessages.agendaEntry.busy,
  completed: defaultUiMessages.agendaEntry.completed,
  "read-only": defaultUiMessages.agendaEntry["read-only"],
  skipped: defaultUiMessages.agendaEntry.skipped,
};

/** One agenda item with a time, details, an optional completion control and an open action. */
export function AgendaEntry({
  time,
  title,
  detail,
  stateLabel,
  icon,
  state = "pending",
  showCompletion = true,
  showDetail = true,
  onCompletedChange,
  onOpen,
  openLabel: openLabelProp,
  className,
}: AgendaEntryProps) {
  const uiText = useUiText("agendaEntry");
  const openLabel = openLabelProp === undefined ? uiText("openLabel") : openLabelProp;

  const completed = state === "completed";
  const stateNote = stateNotes[state];
  const note = stateLabel ?? (stateNote && uiText(state, stateNote));
  const completionVisible = showCompletion && state !== "read-only";

  return (
    <div
      className={cn(
        "flex min-h-19 w-full items-center gap-s rounded-lg px-xs",
        state === "focus" && "ring-2 ring-ring",
        className,
      )}
      data-slot="scheduling-agenda-entry"
      data-state={state}
    >
      <span className="w-14 shrink-0 text-xs text-muted-foreground tabular-nums">{time}</span>
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-primary [&_svg]:size-4"
      >
        {icon ?? <CalendarDays />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "truncate text-sm font-medium text-foreground",
            (completed || state === "skipped") && "text-muted-foreground",
          )}
        >
          {title}
        </span>
        {showDetail && detail ? (
          <span className="truncate text-xs text-muted-foreground">{detail}</span>
        ) : null}
        {note ? <span className="text-xs text-muted-foreground">{note}</span> : null}
      </div>
      {completionVisible ? (
        <span className="flex h-11 w-10 shrink-0 items-center justify-center">
          <Checkbox
            aria-label={uiText("markTitleComplete", { title })}
            checked={completed}
            disabled={state === "busy"}
            onCheckedChange={(checked) => onCompletedChange?.(checked === true)}
          />
        </span>
      ) : null}
      {onOpen ? (
        <Button
          className="h-11 w-10"
          onClick={onOpen}
          size="icon-lg"
          tooltip={`${openLabel}: ${title}`}
          variant="ghost"
        >
          <ChevronRight />
        </Button>
      ) : null}
    </div>
  );
}
