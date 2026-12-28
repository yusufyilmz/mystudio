"use client";

import { Button } from "../../actions/button";
import { Input } from "../../forms/input";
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
      <h3>{uiText("scheduledPublication")}</h3>
      <p>{uiText("description")}</p>
      {error && <p role="alert">{error}</p>}
      <Button disabled={busy} onClick={onRefresh} type="button" variant="outline">
        {uiText("refreshScheduleStatus")}
      </Button>
      {records.map((job) => (
        <div key={job.id}>
          <p>
            {uiText("revision")} {job.revision} · /{job.username} · {job.state}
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
              {uiText("cancelScheduledPublication")}
            </Button>
          )}
        </div>
      ))}
      {reviewing ? (
        <div>
          <Input
            label={uiText("publishDateTimeTimezone", {
              timezone,
            })}
            onChange={(event) => onLocalChange(event.target.value)}
            type="datetime-local"
            value={local}
          />
          <p>
            {instant
              ? uiText("publishSavedRevisionRevision", {
                  instant,
                  revision,
                  timezone,
                })
              : uiText("chooseDateAtLeast")}
          </p>
          <p>{uiText("timezoneHelp")}</p>
          <Button disabled={confirmDisabled} onClick={onConfirm} type="button">
            {uiText("confirmScheduledPublication")}
          </Button>
        </div>
      ) : (
        <p>{uiText("reviewHelp")}</p>
      )}
    </div>
  );
}
