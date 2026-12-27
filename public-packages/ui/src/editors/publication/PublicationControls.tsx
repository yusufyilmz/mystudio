"use client";

import { Button } from "../../actions/button";
import { TextField } from "../../forms/text-field";
import { useUiText } from "../../layout/locale";
import { ProposalComparison } from "../portfolio-controls/ProposalComparison";
import { publicationStyles } from "./styles";
import type { PublicationControlsProps } from "./types";

export function PublicationControls({
  message,
  publishedHref,
  dirty,
  stale,
  error,
  busy,
  refreshDisabled,
  onRefresh,
  blocked,
  onReview,
  revision,
  comparison,
  requiresPassword,
  password,
  onPasswordChange,
  publishDisabled,
  onPublish,
  onCancel,
  schedule,
  onWithdraw,
}: PublicationControlsProps) {
  const uiText = useUiText("publicationControls");

  return (
    <div className={publicationStyles.root}>
      <h3>{uiText("publicWebsiteCv", "Public website and CV")}</h3>
      <p>{message}</p>
      {publishedHref && (
        <Button href={publishedHref} rel="noopener noreferrer" target="_blank" variant="outline">
          {uiText("openPublishedPortfolio", "Open published portfolio ↗")}
        </Button>
      )}
      <p>
        {uiText(
          "visibilityHelp",
          "Website and CV field selections are independent. A detail hidden on the website can still appear in the public CV if its CV setting allows it.",
        )}
      </p>
      {dirty && (
        <p>{uiText("saveDraftBeforeReviewing", "Save your draft before reviewing publication.")}</p>
      )}
      {stale && (
        <p>
          {uiText(
            "savedRevisionChangedReload",
            "The saved revision changed. Reload the editor before publishing.",
          )}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <Button disabled={refreshDisabled} onClick={onRefresh} type="button" variant="outline">
        {uiText("refreshPublicationStatus", "Refresh publication status")}
      </Button>
      {!comparison ? (
        <Button disabled={blocked} onClick={onReview} type="button">
          {uiText("reviewPublication", "Review publication")}
        </Button>
      ) : (
        <div>
          <p>
            {uiText("publishSavedRevision", "Publish saved revision")} {revision}
            {uiText(
              "confirmationHelp",
              "? Only permitted website and CV fields will be copied to public snapshots. Review Field visibility and Preview before confirming. Publishing applies the saved access policy to both snapshots.",
            )}
          </p>
          <details>
            <summary>
              {uiText("reviewWebsiteSnapshotChanges", "Review website snapshot changes")}
            </summary>
            <ProposalComparison
              after={comparison.website.after}
              before={comparison.website.before}
            />
          </details>
          <details>
            <summary>
              {uiText("reviewPublicCvSnapshot", "Review public CV snapshot changes")}
            </summary>
            <ProposalComparison after={comparison.cv.after} before={comparison.cv.before} />
          </details>
          {requiresPassword && (
            <TextField
              autoComplete="new-password"
              helperText="Use 12–128 characters. Leave blank to keep the current password if one is set. Republishing ends previous visitor sessions."
              label={uiText("publicationPassword", "Publication password")}
              maxLength={128}
              onChange={(event) => onPasswordChange(event.target.value)}
              type="password"
              value={password}
            />
          )}
          <Button disabled={publishDisabled} onClick={onPublish} type="button">
            {uiText("confirmPublication", "Confirm publication")}
          </Button>
          <Button disabled={busy} onClick={onCancel} type="button" variant="outline">
            {uiText("cancelPublication", "Cancel publication")}
          </Button>
        </div>
      )}
      {schedule}
      {publishedHref && (
        <Button disabled={blocked} onClick={onWithdraw} type="button" variant="outline">
          {uiText("withdrawPublicWebsiteCv", "Withdraw public website and CV")}
        </Button>
      )}
    </div>
  );
}
