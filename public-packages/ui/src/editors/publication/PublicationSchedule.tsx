"use client";

import { Button } from "../../actions/button";
import { TextField } from "../../forms/text-field";
import { useUiText } from "../../layout/locale";
import { publicationStyles } from "./styles";
import type { PublicationScheduleViewProps } from "./types";
export function PublicationSchedule({
  records,
  revision,
  busy,
  error,
  onRefresh,
  onCancel,
  reviewing,
  timezone,
  local,
  onLocalChange,
  instant,
  confirmDisabled,
  onConfirm,
}: PublicationScheduleViewProps) {
  const uiText = useUiText("publicationSchedule");

  return (
    <div className={publicationStyles.schedule}>
      <h3>{uiText("scheduledPublication", "Scheduled publication")}</h3>
      <p>
        {uiText(
          "description",
          "Only the saved revision you review is scheduled. Later draft edits stay private. Immediate publication or withdrawal cancels pending schedules.",
        )}
      </p>
      {error && <p role="alert">{error}</p>}
      <Button disabled={busy} onClick={onRefresh} type="button" variant="outline">
        {uiText("refreshScheduleStatus", "Refresh schedule status")}
      </Button>
      {records.map((job) => (
        <div key={job.id}>
          <p>
            {uiText("revision", "Revision")} {job.revision} · /{job.username} · {job.state}
          </p>
          <p>
            {new Date(job.run_at).toISOString()} · {job.timezone}
          </p>
          {job.error && <p>{job.error}</p>}
          {job.cancellable && (
            <Button
              disabled={busy}
              onClick={() => onCancel(job.id)}
              type="button"
              variant="outline"
            >
              {uiText("cancelScheduledPublication", "Cancel scheduled publication")}
            </Button>
          )}
        </div>
      ))}
      {reviewing ? (
        <div>
          <TextField
            label={uiText("publishDateTimeTimezone", "Publish date and time ({timezone})", {
              timezone,
            })}
            onChange={(event) => onLocalChange(event.target.value)}
            type="datetime-local"
            value={local}
          />
          <p>
            {instant
              ? uiText(
                  "publishSavedRevisionRevision",
                  "Publish saved revision {revision} at {instant} ({timezone}).",
                  {
                    instant,
                    revision,
                    timezone,
                  },
                )
              : uiText(
                  "chooseDateAtLeast",
                  "Choose a date at least one minute ahead, within the next year.",
                )}
          </p>
          <p>
            {uiText(
              "timezoneHelp",
              "The time above is the exact UTC instant. Check it carefully when clocks change. Execution may be delayed until the next scheduler run.",
            )}
          </p>
          <Button disabled={confirmDisabled} onClick={onConfirm} type="button">
            {uiText("confirmScheduledPublication", "Confirm scheduled publication")}
          </Button>
        </div>
      ) : (
        <p>
          {uiText(
            "reviewHelp",
            "Use Review publication to review both snapshots and schedule a saved revision. Failed schedules can be replaced after reviewing again.",
          )}
        </p>
      )}
    </div>
  );
}
