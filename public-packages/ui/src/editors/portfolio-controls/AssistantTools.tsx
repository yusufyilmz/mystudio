"use client";

import { useUiText } from "../../layout/locale";

type WritingOptions = {
  field: "summary" | "projects" | "experiences";
  itemId?: string;
  tone: "professional" | "friendly" | "direct";
  length: "concise" | "standard" | "detailed";
};

import { SelectField, SelectItem } from "../../forms/select";
export type AssistantToolsProps = {
  disabled?: boolean;
  kind: "edit" | "writing" | "feedback";
  writing: WritingOptions;
  items: readonly { id: string; title: string }[];
  onKindChange: (kind: AssistantToolsProps["kind"]) => void;
  onFieldChange: (field: WritingOptions["field"]) => void;
  onItemChange: (itemId: string) => void;
  onToneChange: (tone: WritingOptions["tone"]) => void;
  onLengthChange: (length: WritingOptions["length"]) => void;
};

export function AssistantTools({
  disabled,
  kind,
  writing,
  items,
  onKindChange,
  onFieldChange,
  onItemChange,
  onToneChange,
  onLengthChange,
}: AssistantToolsProps) {
  const uiText = useUiText("assistantTools");

  return (
    <fieldset
      className="grid min-w-0 gap-s rounded-xl border bg-card p-md text-card-foreground sm:grid-cols-2"
      disabled={disabled}
    >
      <legend className="px-xs text-base font-semibold">{uiText("assistantTask")}</legend>
      <SelectField
        label={uiText("whatDoWantHelp")}
        onValueChange={(value) => onKindChange(value as AssistantToolsProps["kind"])}
        value={kind}
      >
        <SelectItem value="edit">{uiText("generalEditing")}</SelectItem>
        <SelectItem value="writing">{uiText("improveSelectedWriting")}</SelectItem>
        <SelectItem value="feedback">{uiText("reviewPortfolioQuality")}</SelectItem>
      </SelectField>
      {kind === "writing" && (
        <>
          <SelectField
            label={uiText("sourceField")}
            onValueChange={(field) => onFieldChange(field as WritingOptions["field"])}
            value={writing.field}
          >
            <SelectItem value="summary">{uiText("summary")}</SelectItem>
            <SelectItem value="projects">{uiText("projectDescription")}</SelectItem>
            <SelectItem value="experiences">{uiText("experienceBullets")}</SelectItem>
          </SelectField>
          {writing.field !== "summary" && (
            <SelectField
              emptyLabel={uiText("selectItem")}
              label={uiText("sourceItem")}
              onValueChange={(itemId) => onItemChange(itemId)}
              value={writing.itemId ?? ""}
            >
              {items.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.title}
                </SelectItem>
              ))}
            </SelectField>
          )}
          <SelectField
            label={uiText("writingTone")}
            onValueChange={(tone) => onToneChange(tone as WritingOptions["tone"])}
            value={writing.tone}
          >
            <SelectItem value="professional">{uiText("professional")}</SelectItem>
            <SelectItem value="friendly">{uiText("friendly")}</SelectItem>
            <SelectItem value="direct">{uiText("direct")}</SelectItem>
          </SelectField>
          <SelectField
            label={uiText("writingLength")}
            onValueChange={(length) => onLengthChange(length as WritingOptions["length"])}
            value={writing.length}
          >
            <SelectItem value="concise">{uiText("concise")}</SelectItem>
            <SelectItem value="standard">{uiText("standard")}</SelectItem>
            <SelectItem value="detailed">{uiText("detailed")}</SelectItem>
          </SelectField>
          <p>{uiText("writingHelp")}</p>
        </>
      )}
      {kind === "feedback" && <p>{uiText("reviewHelp")}</p>}
    </fieldset>
  );
}
