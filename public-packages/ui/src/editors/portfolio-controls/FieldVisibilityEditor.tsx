"use client";

import { Checkbox } from "../../forms/checkbox";
import { Label } from "../../forms/label";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import { fieldVisibilityStyles } from "./styles";
import type { FieldVisibilityProps } from "./types";
export function FieldVisibilityEditor<Key extends string>({
  contactFields,
  surfaces,
  visibility,
  visible,
  onVisibilityChange,
  onFieldChange,
}: FieldVisibilityProps<Key>) {
  const uiText = useUiText("fieldVisibilityEditor");

  return (
    <section
      aria-label={uiText("outputFieldVisibility")}
      className="editor-card min-w-0 rounded-xl border border-border/75 bg-card p-md editor-fields grid gap-md sm:grid-cols-2 [&>h2]:col-span-full [&>h2]:text-lg [&>h2]:font-semibold [&>p]:col-span-full [&>p]:max-w-prose [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-muted-foreground"
    >
      <h2>{uiText("chooseWhatEachOutput")}</h2>
      <p>{uiText("description")}</p>
      {surfaces.includes("website") && (
        <>
          <SelectField
            label={uiText("portfolioDiscovery")}
            onValueChange={(value) => {
              if (value === "public" || value === "unlisted" || value === "password")
                onVisibilityChange(value);
            }}
            value={visibility}
          >
            <SelectItem value="public">{uiText("publicDiscoverable")}</SelectItem>
            <SelectItem value="unlisted">{uiText("unlistedAccessibleByLink")}</SelectItem>
            <SelectItem value="password">{uiText("passwordVerifiedVisitorsOnly")}</SelectItem>
          </SelectField>
          <p>{uiText("unlistedHelp")}</p>
        </>
      )}
      {surfaces.includes("website") && visibility === "password" && <p>{uiText("passwordHelp")}</p>}
      {surfaces.map((surface) => (
        <fieldset
          className="grid min-w-0 gap-xs rounded-lg border border-border/60 p-sm"
          key={surface}
        >
          <legend className="px-1 text-sm font-semibold">
            {surface === "website" ? uiText("websiteContactDetails") : uiText("cvContactDetails")}
          </legend>
          {contactFields.map((key) => (
            <Label className={fieldVisibilityStyles.checkbox} key={key}>
              <Checkbox
                checked={visible(surface, key)}
                onCheckedChange={(checked) => onFieldChange(surface, key, checked === true)}
              />
              {uiText("include")} {key} {uiText("on")} {surface}
            </Label>
          ))}
        </fieldset>
      ))}
    </section>
  );
}
