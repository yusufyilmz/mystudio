"use client";

import { Input } from "../../forms/input";
import { useUiText } from "../../layout/locale";
import type { EditorFieldProps } from "./types";

export function EditorField({ hint, label, multiline, onChange, ...input }: EditorFieldProps) {
  if (!multiline) {
    return (
      <Input
        {...input}
        containerClassName="editor-field"
        helperText={hint}
        label={label}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    );
  }
  return (
    <Input
      className="min-h-24 resize-y"
      containerClassName="editor-field col-span-full"
      helperText={hint}
      label={label}
      onChange={(event) => onChange(event.currentTarget.value)}
      placeholder={input.placeholder}
      required={input.required}
      rows={4}
      textarea
      value={input.value}
    />
  );
}

export function LinesField({
  label,
  hint: hintProp,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string[];
  onChange: (lines: string[]) => void;
}) {
  const uiText = useUiText("portfolioFields");
  const hint = hintProp === undefined ? uiText("hint", "One item per line.") : hintProp;

  return (
    <EditorField
      hint={hint}
      label={label}
      multiline
      onChange={(text) => onChange(text.split("\n"))}
      value={value.join("\n")}
    />
  );
}
