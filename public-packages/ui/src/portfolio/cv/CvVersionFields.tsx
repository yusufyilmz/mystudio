"use client";

import { Button } from "../../actions/button";
import { EditorField } from "../../editors/portfolio-controls/PortfolioFields";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import type { CvVersionFieldsViewProps } from "./types";
export function CvVersionFields({
  name,
  onNameChange,
  title,
  onTitleChange,
  summary,
  onSummaryChange,
  language,
  onLanguageChange,
  layout,
  layouts,
  onLayoutChange,
  children,
  order,
  onMoveUp,
  items,
}: CvVersionFieldsViewProps) {
  const uiText = useUiText("cvVersionFields");

  return (
    <section
      aria-label={uiText("cvVersionContent", "CV version content")}
      className="grid min-w-0 gap-s"
    >
      <EditorField
        label={uiText("versionName", "Version name")}
        onChange={onNameChange}
        value={name}
      />
      <EditorField
        label={uiText("versionTitle", "Version title")}
        onChange={onTitleChange}
        value={title}
      />
      <EditorField
        label={uiText("versionSummary", "Version summary")}
        onChange={onSummaryChange}
        value={summary}
      />
      <SelectField
        label={uiText("versionLanguage", "Version language")}
        onValueChange={onLanguageChange}
        value={language}
      >
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="es">Español</SelectItem>
        <SelectItem value="tr">Türkçe</SelectItem>
      </SelectField>
      <SelectField
        label={uiText("versionLayout", "Version layout")}
        onValueChange={onLayoutChange}
        value={layout}
      >
        {layouts.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {item.name}
          </SelectItem>
        ))}
      </SelectField>
      {children}
      <h3>{uiText("exportOrder", "Export order")}</h3>
      <ol>
        {order.map((key, index) => (
          <li key={key}>
            {key}{" "}
            <Button
              disabled={index === 0}
              onClick={() => onMoveUp(index)}
              type="button"
              variant="outline"
            >
              {uiText("move", "Move")} {key} {uiText("up", "up")}
            </Button>
          </li>
        ))}
      </ol>
      <p>
        {uiText(
          "versionHelp",
          "This is an independent snapshot. Deleting an item below affects only this version; duplicate a version before making a selection you may want to reuse.",
        )}
      </p>
      {items.map((item) => (
        <div key={item.key}>
          {item.label}{" "}
          <Button onClick={item.onExclude} type="button" variant="outline">
            {item.action}
          </Button>
        </div>
      ))}
    </section>
  );
}
