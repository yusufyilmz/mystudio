"use client";

import { useState } from "react";

import { Button } from "../../actions/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../cards/card";
import { Input } from "../../forms/input";
import { Label } from "../../forms/label";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../navigation/tabs";
import { JobTracker } from "./JobTracker";
import { LinkedInInbox } from "./LinkedInInbox";
import { RoleOverview } from "./RoleOverview";
import { SearchForm } from "./SearchForm";
import type { Draft, JobActions, JobsDashboardProps, JobTrackerLabels, Match } from "./types";

const date = (value: string) => new Date(value).toLocaleString();
function ResearchDetails({
  importedAt,
  listing,
}: {
  importedAt?: string;
  listing: Match["listing"];
}) {
  const uiText = useUiText("jobsDashboard");

  const unknownSalary = listing.minimum == null && listing.maximum == null;
  const salary = unknownSalary
    ? uiText("salary", "Salary unknown")
    : uiText("minimumMaximumCurrencyUnverified", "{minimum} to {maximum} {currency} (unverified)", {
        currency: listing.currency,
        maximum: listing.maximum?.toLocaleString() ?? "—",
        minimum: listing.minimum?.toLocaleString() ?? "—",
      });
  return (
    <>
      <p>{salary}</p>
      {importedAt ? (
        <p>
          {uiText("imported", "Imported")} {date(importedAt)}
        </p>
      ) : null}
    </>
  );
}

function ListingSource({ source }: { source: string }) {
  const uiText = useUiText("jobsDashboard");

  if (source === "chatgpt_research")
    return <span>{uiText("chatgptResearchUnverified", "ChatGPT research · unverified")}</span>;
  if (source === "linkedin")
    return <span>{uiText("linkedinEmailAlert", "LinkedIn email alert")}</span>;
  if (source === "adzuna") {
    return (
      <Button
        className="min-h-[23px] min-w-[116px] justify-self-start"
        href="https://www.adzuna.co.uk/"
        rel="noopener noreferrer"
        target="_blank"
        variant="link"
      >
        Adzuna
      </Button>
    );
  }
  return (
    <Button href="https://jooble.org/" rel="noopener noreferrer" target="_blank" variant="link">
      Jooble
    </Button>
  );
}

function MatchCard({
  job,
  text,
  busy,
  actions,
  status,
}: {
  job: Match;
  text: JobTrackerLabels;
  busy: boolean;
  actions: JobActions;
  status?: string;
}) {
  const uiText = useUiText("jobsDashboard");

  const { id, importedAt, listing, explanation, score, state } = job;
  return (
    <Card>
      <CardHeader>
        <RoleOverview
          busy={busy}
          listing={listing}
          metadata={[
            score === null
              ? uiText("unscored", "Unscored")
              : uiText("scoreMatch", "{score}% match", { score }),
          ]}
          onOpen={() => actions.onOpen(id)}
          status={state === "dismissed" ? state : (status ?? state)}
          text={text}
        />
      </CardHeader>
      <CardContent className="grid min-w-0 gap-4">
        <ListingSource source={listing.source} />
        {listing.source === "chatgpt_research" ? (
          <ResearchDetails importedAt={importedAt} listing={listing} />
        ) : null}
        {listing.source !== "chatgpt_research" &&
        (listing.minimum !== null || listing.maximum !== null) ? (
          <p>
            {listing.minimum?.toLocaleString() ?? "—"} to {listing.maximum?.toLocaleString() ?? "—"}{" "}
            {listing.currency}
          </p>
        ) : null}
        {listing.date && (
          <p>
            {listing.source === "chatgpt_research"
              ? uiText("reportedDateDateUnverified", "Reported date {date} (unverified)", {
                  date: date(listing.date),
                })
              : `${listing.dateKind === "posted" ? uiText("posted", "Posted") : uiText("updated", "Updated")} ${date(listing.date)}`}
          </p>
        )}
        <p>{explanation.reason}</p>
        <details>
          <summary>{uiText("jobDetailsCvMatch", "Job details and CV match")}</summary>
          <p>{listing.description}</p>
          {!!explanation.matchedSkills.length && (
            <p>
              {uiText("matchedSkills", "Matched skills ·")} {explanation.matchedSkills.join(", ")}
            </p>
          )}
          {!!explanation.missingRequirements.length && (
            <p>
              {uiText("missingEvidence", "Missing evidence ·")}{" "}
              {explanation.missingRequirements.join(", ")}
            </p>
          )}
        </details>
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={busy} onClick={() => actions.onDraft(id)} variant="outline">
            {uiText("prepareCv", "Prepare with CV")}
          </Button>
          <Button
            disabled={busy}
            onClick={() => actions.onStateChange(id, state === "saved" ? "new" : "saved")}
            variant="outline"
          >
            {state === "saved" ? uiText("unsave", "Unsave") : uiText("saveJob", "Save job")}
          </Button>
          <Button
            disabled={busy}
            onClick={() => actions.onStateChange(id, state === "dismissed" ? "new" : "dismissed")}
            variant="outline"
          >
            {state === "dismissed" ? uiText("restore", "Restore") : uiText("dismiss", "Dismiss")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function DraftEditor({
  id,
  draft,
  cvUrl,
  busy,
  actions,
}: {
  id: string;
  draft: Draft;
  cvUrl: string;
  busy: boolean;
  actions: JobActions;
}) {
  const uiText = useUiText("jobsDashboard");

  return (
    <form
      className="grid min-w-0 gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        actions.onEditDraft(id, fields, draft);
      }}
    >
      <Label>
        {uiText("tailoredCvSummary", "Tailored CV summary")}
        <Input
          defaultValue={draft.summary}
          maxLength={650}
          name="summary"
          required
          rows={4}
          textarea
        />
      </Label>
      <Label>
        {uiText("coverLetter", "Cover letter")}
        <Input
          defaultValue={draft.coverLetter}
          maxLength={2800}
          name="letter"
          required
          rows={8}
          textarea
        />
      </Label>
      {draft.answers.map(({ question, answer }, index) => (
        <Label key={question}>
          {question}
          <Input defaultValue={answer} maxLength={500} name={`answer-${index}`} rows={3} textarea />
        </Label>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={busy} type="submit">
          {uiText("saveDraftEdits", "Save draft edits")}
        </Button>
        <Button href={cvUrl} variant="outline">
          {uiText("downloadSavedTailoredCv", "Download saved tailored CV PDF")}
        </Button>
      </div>
    </form>
  );
}

function ApplicationList({
  text,
  data,
  statuses,
  cvUrl,
  busy,
  actions,
}: Pick<JobsDashboardProps, "data" | "statuses" | "cvUrl" | "busy" | "actions" | "text">) {
  const uiText = useUiText("jobsDashboard");

  if (!data.applications.length)
    return (
      <p>
        {uiText(
          "noApplicationsYetOpen",
          "No applications yet. Open an application site or prepare a draft from Discover.",
        )}
      </p>
    );
  return data.applications.map(({ id, listing, status, draft }) => (
    <Card key={id}>
      <CardHeader>
        <RoleOverview
          busy={busy}
          listing={listing}
          onOpen={() => actions.onOpen(id)}
          status={status}
          text={text}
        />
      </CardHeader>
      <CardContent className="grid min-w-0 gap-4">
        <ListingSource source={listing.source} />
        <SelectField
          disabled={busy}
          label={uiText("applicationStatus", "Application status")}
          onValueChange={(value) => actions.onStatusChange(id, value)}
          value={status}
        >
          {statuses.map((value) => (
            <SelectItem key={value} value={value}>
              {value}
            </SelectItem>
          ))}
        </SelectField>
        <div className="flex flex-wrap items-center gap-2">
          {!draft && (
            <Button disabled={busy} onClick={() => actions.onDraft(id)} variant="outline">
              {uiText("prepareCv", "Prepare with CV")}
            </Button>
          )}
        </div>
        {draft && (
          <details>
            <summary>{uiText("reviewApplicationDraft", "Review application draft")}</summary>
            <DraftEditor
              actions={actions}
              busy={busy}
              cvUrl={cvUrl(id)}
              draft={draft}
              id={id}
              key={JSON.stringify(draft)}
            />
            <Button disabled={busy} onClick={() => actions.onDraft(id)} variant="outline">
              {uiText("regenerateDraft", "Regenerate draft")}
            </Button>
          </details>
        )}
      </CardContent>
    </Card>
  ));
}

export function JobsDashboard({
  data,
  busy,
  feedback,
  actions,
  notificationPreferences,
  push,
  statuses,
  baseCvUrl,
  cvUrl,
  initialTab = "discover",
  text,
  groups,
}: JobsDashboardProps) {
  const uiText = useUiText("jobsDashboard");

  const [query, setQuery] = useState("");
  const [view, setView] = useState("active");

  const progress = new Map(data.applications.map(({ id, status }) => [id, status]));
  const active = data.jobs.filter((job) => job.state !== "dismissed");
  const saved = active.filter((job) => job.state === "saved");
  const alerts = active.filter((job) => job.notified_at);
  const discover = (
    view === "alerts"
      ? alerts
      : view === "dismissed"
        ? data.jobs.filter((job) => job.state === "dismissed")
        : active
  )
    .filter(({ listing }) =>
      `${listing.title} ${listing.company} ${listing.location}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

  return (
    <section
      aria-labelledby="job-hunter-title"
      className="mx-auto grid w-[min(100%,64rem)] min-w-0 gap-4 p-[clamp(1rem,3vw,2rem)] [&_h1]:text-[clamp(1.75rem,4vw,2.5rem)] [&_h1]:font-bold [&_label]:block [&_summary]:mb-2 [&_summary]:cursor-pointer [&_[data-slot=tabs-list]]:h-auto [&_[data-slot=tabs-list]]:max-w-full [&_[data-slot=tabs-list]]:flex-wrap [&_label>:is(input:not([type=checkbox]),textarea,select)]:mt-1 [&_label>:is(input:not([type=checkbox]),textarea,select)]:block [&_label>:is(input:not([type=checkbox]),textarea,select)]:w-full"
      id="admin-content"
    >
      <header>
        <h1 id="job-hunter-title">{uiText("jobHunter", "Job Hunter")}</h1>
        <p>
          {active.length} {uiText("visibleJobs", "visible jobs ·")} {alerts.length}{" "}
          {uiText("alerts", "alerts ·")} {data.applications.length}{" "}
          {uiText("trackedApplications", "tracked applications")}
        </p>
      </header>
      <p aria-live="polite" role="status">
        {feedback}
      </p>
      <Tabs defaultValue={initialTab}>
        <TabsList aria-label={uiText("jobHunter", "Job Hunter")}>
          <TabsTrigger value="discover">{uiText("discover", "Discover")}</TabsTrigger>
          <TabsTrigger value="saved">{uiText("saved", "Saved")}</TabsTrigger>
          <TabsTrigger value="tracker">{text.tab}</TabsTrigger>
          <TabsTrigger value="applications">{uiText("applications", "Applications")}</TabsTrigger>
          {data.linkedInAlerts && (
            <TabsTrigger value="linkedin">
              {uiText("linkedinAlerts", "LinkedIn alerts")}
            </TabsTrigger>
          )}
          <TabsTrigger value="settings">{uiText("settings", "Settings")}</TabsTrigger>
        </TabsList>
        <TabsContent className="grid min-w-0 gap-4" value="discover">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              aria-label={uiText("filterByTitleCompany", "Filter by title, company or location")}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={uiText("filterByTitleCompany", "Filter by title, company or location")}
              value={query}
            />
            <SelectField
              aria-label={uiText("listingView", "Listing view")}
              className="w-full"
              onValueChange={setView}
              value={view}
            >
              <SelectItem value="active">
                {uiText("allActiveMatches", "All active matches")}
              </SelectItem>
              <SelectItem value="alerts">{uiText("appAlerts", "In-app alerts")}</SelectItem>
              <SelectItem value="dismissed">{uiText("dismissed", "Dismissed")}</SelectItem>
            </SelectField>
          </div>
          {!discover.length && (
            <p>
              {uiText(
                "noJobsShowCreate",
                "No jobs to show. Create and enable a saved search in Settings to start discovery.",
              )}
            </p>
          )}
          {discover.map((job) => (
            <MatchCard
              actions={actions}
              busy={busy}
              job={job}
              key={job.id}
              status={progress.get(job.id)}
              text={text}
            />
          ))}
        </TabsContent>
        <TabsContent className="grid min-w-0 gap-4" value="saved">
          {!saved.length && <p>{uiText("noSavedJobsYet", "No saved jobs yet.")}</p>}
          {saved.map((job) => (
            <MatchCard
              actions={actions}
              busy={busy}
              job={job}
              key={job.id}
              status={progress.get(job.id)}
              text={text}
            />
          ))}
        </TabsContent>
        <TabsContent className="min-w-0" value="tracker">
          <JobTracker
            busy={busy}
            groups={groups}
            onStatusChange={actions.onStatusChange}
            statuses={statuses}
            text={text}
          />
        </TabsContent>
        <TabsContent className="grid min-w-0 gap-4" value="applications">
          <Button href={baseCvUrl} variant="outline">
            {uiText("downloadMyPrivateCv", "Download my private CV PDF")}
          </Button>
          <ApplicationList
            actions={actions}
            busy={busy}
            cvUrl={cvUrl}
            data={data}
            statuses={statuses}
            text={text}
          />
        </TabsContent>
        {data.linkedInAlerts && (
          <TabsContent className="grid min-w-0 gap-4" value="linkedin">
            <LinkedInInbox actions={actions} busy={busy} inbox={data.linkedInAlerts} />
          </TabsContent>
        )}
        <TabsContent className="grid min-w-0 gap-4" value="settings">
          <Card>
            <CardHeader>
              <CardTitle>{uiText("savedSearches", "Saved searches")}</CardTitle>
            </CardHeader>
            <CardContent className="grid min-w-0 gap-4">
              <SearchForm actions={actions} busy={busy} />
              {data.searches.map((search) => (
                <SearchForm
                  actions={actions}
                  busy={busy}
                  key={`${search.id}-${search.due_at}`}
                  search={search}
                />
              ))}
            </CardContent>
          </Card>
          {notificationPreferences ?? (
            <Card>
              <CardHeader>
                <CardTitle>{uiText("browserAlerts", "Browser alerts")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2">
                {push ? (
                  <>
                    <Button disabled={busy} onClick={() => push(true)}>
                      {uiText("enableDevice", "Enable on this device")}
                    </Button>
                    <Button disabled={busy} onClick={() => push(false)} variant="outline">
                      {uiText("disableDevice", "Disable on this device")}
                    </Button>
                  </>
                ) : (
                  <p>
                    {uiText(
                      "appAlertsAreAvailable",
                      "In-app alerts are available in Discover. Browser push is unavailable.",
                    )}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle>{uiText("scanHistory", "Scan history")}</CardTitle>
            </CardHeader>
            <CardContent className="grid min-w-0 gap-4">
              {!data.runs.length && <p>{uiText("noScansHaveRun", "No scans have run yet.")}</p>}
              {data.runs.map((scan) => (
                <div key={scan.id}>
                  <strong>
                    {data.searches.find((search) => search.id === scan.search_id)?.name} ·{" "}
                    {date(scan.created_at)}
                  </strong>
                  <p>
                    {scan.examined} {uiText("examined", "examined ·")} {scan.matched}{" "}
                    {uiText("newMatches", "new matches")}
                  </p>
                  {scan.issues.map((issue) => (
                    <p key={issue}>{issue}</p>
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  );
}
