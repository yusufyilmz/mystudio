"use client";

import { Button } from "../../actions/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../cards/card";
import { Input } from "../../forms/input";
import { Label } from "../../forms/label";
import { Textarea } from "../../forms/textarea";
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
          <CardTitle>{uiText("forwardLinkedinJobAlerts", "Forward LinkedIn job alerts")}</CardTitle>
        </CardHeader>
        <CardContent className="grid min-w-0 gap-4">
          {inbox.address ? (
            <>
              <Label>
                {uiText("privateForwardingAddress", "Private forwarding address")}
                <Input readOnly value={inbox.address} />
              </Label>
              <p>
                {uiText(
                  "forwardingHelp",
                  "Use the same verified email address you use to sign in. Enable email alerts on LinkedIn, then forward an alert. A forwarding rule can be used if your relay verifies the forwarding account.",
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button disabled={busy} onClick={() => actions.onRefresh()} variant="outline">
                  {uiText("checkAlerts", "Check for alerts")}
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => actions.onForwardingChange(false)}
                  variant="outline"
                >
                  {uiText("disableForwarding", "Disable forwarding")}
                </Button>
              </div>
            </>
          ) : (
            <Button disabled={busy} onClick={() => actions.onForwardingChange(true)}>
              {uiText("createForwardingAddress", "Create forwarding address")}
            </Button>
          )}
        </CardContent>
      </Card>
      {!inbox.jobs.length && (
        <p>{uiText("noLinkedinJobsAre", "No LinkedIn jobs are waiting for review.")}</p>
      )}
      {inbox.jobs.map((job) => (
        <Card key={job.id}>
          <CardHeader>
            <CardTitle>{job.title || uiText("linkedinJob", "LinkedIn job")}</CardTitle>
          </CardHeader>
          <CardContent className="grid min-w-0 gap-4">
            <Button href={job.url} rel="noopener noreferrer" target="_blank" variant="outline">
              {uiText("viewOriginalListing", "View original listing")}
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
                {uiText("jobTitle", "Job title")}
                <Input defaultValue={job.title} maxLength={180} name="title" required />
              </Label>
              <Label>
                {uiText("company", "Company")}
                <Input maxLength={180} name="company" />
              </Label>
              <Label>
                {uiText("location", "Location")}
                <Input maxLength={180} name="location" />
              </Label>
              <Label>
                {uiText(
                  "requirementsCvMatchingOptional",
                  "Requirements for CV matching (optional)",
                )}
                <Textarea maxLength={2000} name="description" rows={3} />
              </Label>
              <div className="flex flex-wrap items-center gap-2">
                <Button disabled={busy} type="submit">
                  {uiText("saveMatch", "Save and match")}
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => actions.onDiscardAlert(job.id)}
                  variant="outline"
                >
                  {uiText("discard", "Discard")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
