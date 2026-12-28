"use client";

import { Button } from "../../actions/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../cards/card";
import { Input } from "../../forms/input";
import { Label } from "../../forms/label";
import { useUiText } from "../../layout/locale";
import type { JobActions, LinkedInAlerts } from "./types";

export function LinkedInInbox({
  inbox,
  busy,
  actions,
}: {
  inbox: LinkedInAlerts;
  busy: boolean;
  actions: JobActions;
}) {
  const uiText = useUiText("linkedInInbox");

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{uiText("forwardLinkedinJobAlerts")}</CardTitle>
        </CardHeader>
        <CardContent className="grid min-w-0 gap-4">
          {inbox.address ? (
            <>
              <Label>
                {uiText("privateForwardingAddress")}
                <Input readOnly value={inbox.address} />
              </Label>
              <p>{uiText("forwardingHelp")}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button disabled={busy} onClick={() => actions.onRefresh()} variant="outline">
                  {uiText("checkAlerts")}
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => actions.onForwardingChange(false)}
                  variant="outline"
                >
                  {uiText("disableForwarding")}
                </Button>
              </div>
            </>
          ) : (
            <Button disabled={busy} onClick={() => actions.onForwardingChange(true)}>
              {uiText("createForwardingAddress")}
            </Button>
          )}
        </CardContent>
      </Card>
      {!inbox.jobs.length && <p>{uiText("noLinkedinJobsAre")}</p>}
      {inbox.jobs.map((job) => (
        <Card key={job.id}>
          <CardHeader>
            <CardTitle>{job.title || uiText("linkedinJob")}</CardTitle>
          </CardHeader>
          <CardContent className="grid min-w-0 gap-4">
            <Button href={job.url} rel="noopener noreferrer" target="_blank" variant="outline">
              {uiText("viewOriginalListing")}
            </Button>
            <form
              className="grid min-w-0 gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                const fields = new FormData(event.currentTarget);
                actions.onReviewAlert(job.id, fields);
              }}
            >
              <Label>
                {uiText("jobTitle")}
                <Input defaultValue={job.title} maxLength={180} name="title" required />
              </Label>
              <Label>
                {uiText("company")}
                <Input maxLength={180} name="company" />
              </Label>
              <Label>
                {uiText("location")}
                <Input maxLength={180} name="location" />
              </Label>
              <Label>
                {uiText("requirementsCvMatchingOptional")}
                <Input maxLength={2000} name="description" rows={3} textarea />
              </Label>
              <div className="flex flex-wrap items-center gap-2">
                <Button disabled={busy} type="submit">
                  {uiText("saveMatch")}
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => actions.onDiscardAlert(job.id)}
                  variant="outline"
                >
                  {uiText("discard")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
