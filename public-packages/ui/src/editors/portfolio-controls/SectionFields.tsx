"use client";

import { useUiText } from "../../layout/locale";
import { EditorField } from "./PortfolioFields";
import { editorPanelStyles } from "./styles";
import type { EditorFieldProps } from "./types";

type Field = Pick<EditorFieldProps, "value" | "onChange">;
type Coordinates = { latitude: Field; longitude: Field };

export type SectionFieldsProps =
  | { variant: "pull-quote" }
  | { variant: "caption"; caption: Field }
  | { variant: "certifications"; entries: readonly (Field & { id: string; title: string })[] }
  | ({ variant: "coordinates" } & Coordinates)
  | ({
      variant: "location-hours";
      directions: Field;
      location?: { label: Field; note: Field; timeZone: Field; hoursNote: Field };
    } & Coordinates);

export function SectionFields(props: SectionFieldsProps) {
  const uiText = useUiText("sectionFields");

  switch (props.variant) {
    case "pull-quote":
      return <p className="text-sm text-muted-foreground">{uiText("addPassageFirstUse")}</p>;
    case "caption":
      return (
        <EditorField
          {...props.caption}
          hint="Appears below the first item’s cover image."
          label={uiText("featuredWorkCaption")}
        />
      );
    case "certifications":
      return (
        <fieldset className={editorPanelStyles.panel}>
          <legend className={editorPanelStyles.legend}>
            {uiText("certificationLicenseDetails")}
          </legend>
          <p className={editorPanelStyles.description}>{uiText("credentialHelp")}</p>
          {props.entries.map(({ id, title, ...field }) => (
            <EditorField {...field} key={id} label={uiText("expiryOrRenewalTitle", { title })} />
          ))}
        </fieldset>
      );
    case "coordinates":
      return (
        <>
          <EditorField {...props.latitude} label={uiText("latitude")} type="number" />
          <EditorField {...props.longitude} label={uiText("longitude")} type="number" />
        </>
      );
    case "location-hours":
      return (
        <fieldset className={editorPanelStyles.panel}>
          <legend className={editorPanelStyles.legend}>{uiText("locationOpeningHours")}</legend>
          <p className={editorPanelStyles.description}>{uiText("openingHoursHelp")}</p>
          <SectionFields
            latitude={props.latitude}
            longitude={props.longitude}
            variant="coordinates"
          />
          <EditorField {...props.directions} label={uiText("directionsLink")} type="url" />
          {props.location && (
            <>
              <EditorField {...props.location.label} label={uiText("mapLabel")} />
              <EditorField {...props.location.note} label={uiText("locationNote")} />
              <EditorField {...props.location.timeZone} label={uiText("timeZone")} />
              <EditorField {...props.location.hoursNote} label={uiText("openingHoursNote")} />
            </>
          )}
        </fieldset>
      );
  }
}
