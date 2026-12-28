"use client";

import { Button } from "../../actions/button";
import { Spinner } from "../../feedback/spinner";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import { ProposalComparison } from "../portfolio-controls/ProposalComparison";
import type { RevisionHistoryViewProps } from "./types";
export function RevisionHistory({
  list,
  busy,
  error,
  notice,
  selected,
  onSelect,
  onInspect,
  review,
  stale,
  onRestore,
  onCancel,
}: RevisionHistoryViewProps) {
  const uiText = useUiText("revisionHistory");

  return (
    <section
      aria-label={uiText("savedRevisionHistory")}
      className="editor-card mb-4.5 rounded-[14px] border border-border bg-card p-7 max-[767px]:p-4.5 editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-4.5"
    >
      <h2>{uiText("savedRevisionHistory")}</h2>
      <p>{uiText("description")}</p>
      {list && (
        <p>
          {uiText("up")} {list.retention.count} {uiText("savedRevisionsFromLast")}{" "}
          {list.retention.days} {uiText("daysAreAvailableCurrent")} {list.currentRevision}.
        </p>
      )}
      {busy && (
        <p className="flex items-center gap-xs text-sm text-muted-foreground" role="status">
          <Spinner aria-hidden="true" />
          {list ? uiText("inspectingSavedRevision") : uiText("loadingSavedRevisions")}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <fieldset disabled={busy}>
        <legend>{uiText("chooseSavedWork")}</legend>
        <SelectField
          emptyLabel={uiText("chooseRevision")}
          label={uiText("savedRevision")}
          onValueChange={onSelect}
          value={selected}
        >
          {list?.revisions.map((item) => (
            <SelectItem key={item.revision} value={String(item.revision)}>
              {uiText("revision")} {item.revision} · {item.created_at}
            </SelectItem>
          ))}
        </SelectField>
        <Button
          disabled={busy || !selected}
          onClick={onInspect}
          size="sm"
          type="button"
          variant="outline"
        >
          {uiText("inspectRevision")}
        </Button>
      </fieldset>
      {review && (
        <>
          <h3>
            {uiText("reviewRevision")} {review.revision}
          </h3>
          <ProposalComparison after={review.after} before={review.before} />
          {stale && <p role="alert">{uiText("conflictHelp")}</p>}
          <Button disabled={busy || stale} onClick={onRestore} type="button">
            {uiText("restoreReviewedRevisionDraft")}
          </Button>
          <Button onClick={onCancel} type="button" variant="outline">
            {uiText("cancelRestore")}
          </Button>
        </>
      )}
    </section>
  );
}
