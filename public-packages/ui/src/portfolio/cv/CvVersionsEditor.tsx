"use client";

import { Button } from "../../actions/button";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import type { CvVersionsEditorProps } from "./types";
export function CvVersionsEditor({
  error,
  createDisabled,
  onCreate,
  busy,
  selected,
  onSelect,
  variants,
  variant,
  sourceRevision,
  onDuplicate,
  onRemove,
  children,
  downloadHref,
  dirty,
  onSave,
}: CvVersionsEditorProps) {
  const uiText = useUiText("cvVersionsEditor");

  return (
    <section
      aria-label={uiText("privateCvVersions", "Private CV versions")}
      className="editor-card min-w-0 rounded-xl border border-border/75 bg-card p-md grid w-full justify-items-start gap-md text-card-foreground [&>h2]:text-lg [&>h2]:font-semibold [&>p]:max-w-prose [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-muted-foreground"
    >
      <h2>{uiText("privateCvVersions", "Private CV versions")}</h2>
      <p>
        {uiText(
          "description",
          "Versions are private snapshots, separate from your portfolio and its public CV. Profile updates never replace version content. Create a fresh snapshot when you want to use newer profile content. Save versions explicitly before downloading.",
        )}
      </p>
      {error && <p role="alert">{error}</p>}
      <Button disabled={createDisabled} onClick={onCreate} type="button" variant="outline">
        {uiText("createFreshVersionFrom", "Create fresh version from profile")}
      </Button>
      <fieldset className="grid w-full min-w-0 gap-s" disabled={busy}>
        <legend>{uiText("versionSelection", "Version selection")}</legend>
        <SelectField
          emptyLabel={uiText("chooseVersion", "Choose a version")}
          label={uiText("selectedCvVersion", "Selected CV version")}
          onValueChange={onSelect}
          value={selected}
        >
          {variants.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.name}
            </SelectItem>
          ))}
        </SelectField>
      </fieldset>
      {variant && (
        <>
          <p>
            {uiText("sourceProfileRevision", "Source profile revision")} {variant.sourceRevision}
            {uiText("currentEditorRevision", ". Current editor revision")} {sourceRevision}
            {uiText("changesHereNeverUpdate", ". Changes here never update the source.")}
          </p>
          <Button disabled={createDisabled} onClick={onDuplicate} type="button" variant="outline">
            {uiText("duplicateVersion", "Duplicate version")}
          </Button>
          <Button disabled={busy} onClick={onRemove} type="button" variant="outline">
            {uiText("removeVersion", "Remove version")}
          </Button>
          <fieldset className="grid w-full min-w-0 gap-md" disabled={busy}>
            <legend>{uiText("versionDraft", "Version draft")}</legend>
            {children}
          </fieldset>
          {downloadHref !== undefined && (
            <Button href={downloadHref} variant="outline">
              {uiText("downloadSavedVersion", "Download saved version")}
            </Button>
          )}
        </>
      )}
      <Button disabled={busy || !dirty} onClick={onSave} type="button">
        {busy
          ? uiText("loadingOrSaving", "Loading or saving…")
          : uiText("saveCvVersions", "Save CV versions")}
      </Button>
      <p role="status">
        {dirty
          ? uiText(
              "unsavedCvVersionChanges",
              "Unsaved CV version changes. Keep this screen open if saving fails.",
            )
          : uiText("noUnsavedCvVersion", "No unsaved CV version changes.")}
      </p>
    </section>
  );
}
