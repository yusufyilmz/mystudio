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
      <legend className="px-xs text-base font-semibold">
        {uiText("assistantTask", "Assistant task")}
      </legend>
      <SelectField
        label={uiText("whatDoWantHelp", "What do you want help with?")}
        onValueChange={(value) => onKindChange(value as AssistantToolsProps["kind"])}
        value={kind}
      >
        <SelectItem value="edit">{uiText("generalEditing", "General editing")}</SelectItem>
        <SelectItem value="writing">
          {uiText("improveSelectedWriting", "Improve selected writing")}
        </SelectItem>
        <SelectItem value="feedback">
          {uiText("reviewPortfolioQuality", "Review portfolio quality")}
        </SelectItem>
      </SelectField>
      {kind === "writing" && (
        <>
          <SelectField
            label={uiText("sourceField", "Source field")}
            onValueChange={(field) => onFieldChange(field as WritingOptions["field"])}
            value={writing.field}
          >
            <SelectItem value="summary">{uiText("summary", "Summary")}</SelectItem>
            <SelectItem value="projects">
              {uiText("projectDescription", "Project description")}
            </SelectItem>
            <SelectItem value="experiences">
              {uiText("experienceBullets", "Experience bullets")}
            </SelectItem>
          </SelectField>
          {writing.field !== "summary" && (
            <SelectField
              emptyLabel={uiText("selectItem", "Select an item")}
              label={uiText("sourceItem", "Source item")}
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
            label={uiText("writingTone", "Writing tone")}
            onValueChange={(tone) => onToneChange(tone as WritingOptions["tone"])}
            value={writing.tone}
          >
            <SelectItem value="professional">{uiText("professional", "Professional")}</SelectItem>
            <SelectItem value="friendly">{uiText("friendly", "Friendly")}</SelectItem>
            <SelectItem value="direct">{uiText("direct", "Direct")}</SelectItem>
          </SelectField>
          <SelectField
            label={uiText("writingLength", "Writing length")}
            onValueChange={(length) => onLengthChange(length as WritingOptions["length"])}
            value={writing.length}
          >
            <SelectItem value="concise">{uiText("concise", "Concise")}</SelectItem>
            <SelectItem value="standard">{uiText("standard", "Standard")}</SelectItem>
            <SelectItem value="detailed">{uiText("detailed", "Detailed")}</SelectItem>
          </SelectField>
          <p>
            {uiText(
              "writingHelp",
              "Only the selected source text is sent for rewriting. Verify that the alternative preserves every fact before accepting.",
            )}
          </p>
        </>
      )}
      {kind === "feedback" && (
        <p>
          {uiText(
            "reviewHelp",
            "Assess supplied content by section. Missing facts become recommendations requiring your input, never invented achievements. Analysis does not change your draft.",
          )}
        </p>
      )}
    </fieldset>
  );
}
