"use client";

import { Button } from "../../actions/button";
import { Input } from "../../forms/input";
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
      <h3>{uiText("publicWebsiteCv")}</h3>
      <p>{message}</p>
      {publishedHref && (
        <Button href={publishedHref} rel="noopener noreferrer" target="_blank" variant="outline">
          {uiText("openPublishedPortfolio")}
        </Button>
      )}
      <p>{uiText("visibilityHelp")}</p>
      {dirty && <p>{uiText("saveDraftBeforeReviewing")}</p>}
      {stale && <p>{uiText("savedRevisionChangedReload")}</p>}
      {error && <p role="alert">{error}</p>}
      <Button disabled={refreshDisabled} onClick={onRefresh} type="button" variant="outline">
        {uiText("refreshPublicationStatus")}
      </Button>
      {!comparison ? (
        <Button disabled={blocked} onClick={onReview} type="button">
          {uiText("reviewPublication")}
        </Button>
      ) : (
        <div>
          <p>
            {uiText("publishSavedRevision")} {revision}
            {uiText("confirmationHelp")}
          </p>
          <details>
            <summary>{uiText("reviewWebsiteSnapshotChanges")}</summary>
            <ProposalComparison
              after={comparison.website.after}
              before={comparison.website.before}
            />
          </details>
          <details>
            <summary>{uiText("reviewPublicCvSnapshot")}</summary>
            <ProposalComparison after={comparison.cv.after} before={comparison.cv.before} />
          </details>
          {requiresPassword && (
            <Input
              autoComplete="new-password"
              helperText="Use 12–128 characters. Leave blank to keep the current password if one is set. Republishing ends previous visitor sessions."
              label={uiText("publicationPassword")}
              maxLength={128}
              onChange={(event) => onPasswordChange(event.target.value)}
              type="password"
              value={password}
            />
          )}
          <Button disabled={publishDisabled} onClick={onPublish} type="button">
            {uiText("confirmPublication")}
          </Button>
          <Button disabled={busy} onClick={onCancel} type="button" variant="outline">
            {uiText("cancelPublication")}
          </Button>
        </div>
      )}
      {schedule}
      {publishedHref && (
        <Button disabled={blocked} onClick={onWithdraw} type="button" variant="outline">
          {uiText("withdrawPublicWebsiteCv")}
        </Button>
      )}
    </div>
  );
}
