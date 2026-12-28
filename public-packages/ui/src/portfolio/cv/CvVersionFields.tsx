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
    <section aria-label={uiText("cvVersionContent")} className="grid min-w-0 gap-s">
      <EditorField label={uiText("versionName")} onChange={onNameChange} value={name} />
      <EditorField label={uiText("versionTitle")} onChange={onTitleChange} value={title} />
      <EditorField label={uiText("versionSummary")} onChange={onSummaryChange} value={summary} />
      <SelectField
        label={uiText("versionLanguage")}
        onValueChange={onLanguageChange}
        value={language}
      >
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="es">Español</SelectItem>
        <SelectItem value="tr">Türkçe</SelectItem>
      </SelectField>
      <SelectField label={uiText("versionLayout")} onValueChange={onLayoutChange} value={layout}>
        {layouts.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {item.name}
          </SelectItem>
        ))}
      </SelectField>
      {children}
      <h3>{uiText("exportOrder")}</h3>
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
              {uiText("move")} {key} {uiText("up")}
            </Button>
          </li>
        ))}
      </ol>
      <p>{uiText("versionHelp")}</p>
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
