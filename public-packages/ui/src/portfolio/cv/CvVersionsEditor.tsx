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
      aria-label={uiText("privateCvVersions")}
      className="editor-card min-w-0 rounded-xl border border-border/75 bg-card p-md grid w-full justify-items-start gap-md text-card-foreground [&>h2]:text-lg [&>h2]:font-semibold [&>p]:max-w-prose [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-muted-foreground"
    >
      <h2>{uiText("privateCvVersions")}</h2>
      <p>{uiText("description")}</p>
      {error && <p role="alert">{error}</p>}
      <Button disabled={createDisabled} onClick={onCreate} type="button" variant="outline">
        {uiText("createFreshVersionFrom")}
      </Button>
      <fieldset className="grid w-full min-w-0 gap-s" disabled={busy}>
        <legend>{uiText("versionSelection")}</legend>
        <SelectField
          emptyLabel={uiText("chooseVersion")}
          label={uiText("selectedCvVersion")}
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
            {uiText("sourceProfileRevision")} {variant.sourceRevision}
            {uiText("currentEditorRevision")} {sourceRevision}
            {uiText("changesHereNeverUpdate")}
          </p>
          <Button disabled={createDisabled} onClick={onDuplicate} type="button" variant="outline">
            {uiText("duplicateVersion")}
          </Button>
          <Button disabled={busy} onClick={onRemove} type="button" variant="outline">
            {uiText("removeVersion")}
          </Button>
          <fieldset className="grid w-full min-w-0 gap-md" disabled={busy}>
            <legend>{uiText("versionDraft")}</legend>
            {children}
          </fieldset>
          {downloadHref !== undefined && (
            <Button href={downloadHref} variant="outline">
              {uiText("downloadSavedVersion")}
            </Button>
          )}
        </>
      )}
      <Button disabled={busy || !dirty} onClick={onSave} type="button">
        {busy ? uiText("loadingOrSaving") : uiText("saveCvVersions")}
      </Button>
      <p role="status">
        {dirty ? uiText("unsavedCvVersionChanges") : uiText("noUnsavedCvVersion")}
      </p>
    </section>
  );
}
