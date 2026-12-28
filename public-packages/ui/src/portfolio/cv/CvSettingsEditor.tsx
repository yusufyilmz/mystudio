"use client";

import { Card } from "../../cards/card";
import { Checkbox } from "../../forms/checkbox";
import { Label } from "../../forms/label";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import { Typography } from "../../typography/typography";
import type { CvSettingsEditorProps } from "./types";

const visibilityOptions = [
  "showEmail",
  "showPhone",
  "includeProjects",
  "includeLanguages",
] as const;

const pdfSelectClass = "h-11 rounded-2xl shadow-sm hover:border-primary/60";

export function CvSettingsEditor({
  settings,
  layout,
  layouts,
  onLayoutChange,
  onChange: update,
}: CvSettingsEditorProps) {
  const uiText = useUiText("cvSettingsEditor");

  return (
    <Card asChild layout="plain">
      <section className="grid min-w-0 gap-md p-md sm:grid-cols-2 sm:p-lg">
        <Typography as="h2" className="sm:col-span-2" variant="h6">
          {uiText("pdfPreferences")}
        </Typography>
        <SelectField
          className={pdfSelectClass}
          label={uiText("cvLayout")}
          onValueChange={onLayoutChange}
          value={layout}
        >
          {layouts.map(({ id, name }) => (
            <SelectItem key={id} value={id}>
              {name}
            </SelectItem>
          ))}
        </SelectField>
        <SelectField
          className={pdfSelectClass}
          label={uiText("pageSize")}
          onValueChange={(value) => {
            if (value === "A4" || value === "LETTER") update({ pageSize: value });
          }}
          value={settings.pageSize}
        >
          <SelectItem value="A4">A4</SelectItem>
          <SelectItem value="LETTER">{uiText("usLetter")}</SelectItem>
        </SelectField>
        <SelectField
          className={pdfSelectClass}
          label={uiText("bodyTextSize")}
          onValueChange={(value) => {
            const fontSize = Number(value);
            if (fontSize === 9 || fontSize === 10 || fontSize === 11) update({ fontSize });
          }}
          value={String(settings.fontSize)}
        >
          <SelectItem value="9">{uiText("compactPt")}</SelectItem>
          <SelectItem value="10">{uiText("standardPt")}</SelectItem>
          <SelectItem value="11">{uiText("largePt")}</SelectItem>
        </SelectField>
        <div className="grid min-w-0 gap-xs sm:col-span-2 sm:grid-cols-2">
          {visibilityOptions.map((key) => (
            <Label
              className="flex min-w-0 items-center gap-s rounded-lg border border-border p-sm"
              key={key}
            >
              <Checkbox
                checked={settings[key]}
                onCheckedChange={(checked) => update({ [key]: checked === true })}
              />
              {uiText(key)}
            </Label>
          ))}
        </div>
        <Typography as="p" className="text-muted-foreground sm:col-span-2" variant="inherit">
          {uiText("atsDescription")}
        </Typography>
      </section>
    </Card>
  );
}
