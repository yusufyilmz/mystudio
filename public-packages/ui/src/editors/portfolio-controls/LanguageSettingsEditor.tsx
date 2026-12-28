"use client";

import { Card } from "../../cards/card";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import { languageSettingsEditorStyles } from "./styles";
import type { LanguageSettingsProps } from "./types";

export function LanguageSettingsEditor<Id extends string>({
  languages,
  portfolio,
  cv,
  onPortfolioChange,
  onCvChange,
}: LanguageSettingsProps<Id>) {
  const uiText = useUiText("languageSettingsEditor");

  const options = languages.map(({ id, name }) => (
    <SelectItem key={id} value={id}>
      {name}
    </SelectItem>
  ));
  return (
    <Card asChild layout="plain">
      <section className={languageSettingsEditorStyles.panel}>
        <h2>{uiText("portfolioCvLanguages")}</h2>
        <SelectField
          label={uiText("portfolioLanguage")}
          onValueChange={(value) => onPortfolioChange(value as Id)}
          value={portfolio}
        >
          {options}
        </SelectField>
        <SelectField
          label={uiText("cvLanguage")}
          onValueChange={(value) => onCvChange(value as Id)}
          value={cv}
        >
          {options}
        </SelectField>
        <p className={languageSettingsEditorStyles.description}>{uiText("languageHelp")}</p>
        <p className={languageSettingsEditorStyles.description}>{uiText("spokenLanguagesHelp")}</p>
      </section>
    </Card>
  );
}
