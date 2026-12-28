"use client";

import { useLocale, useLocaleMessages } from "../../layout/locale";
import { defaultAppearanceLabels } from "../../layout/locale/default-messages";
import { type AppearanceKey, appearanceLabel } from "../variables";

export { defaultAppearanceLabels };

export type AppearanceLabels = Partial<typeof defaultAppearanceLabels> & {
  /**
   * Names of categories, settings, options and effect groups by id, such as `brand`,
   * `radius`, `serif` or `Motion`. `<setting>.<option>` wins over the plain option id.
   */
  names?: Readonly<Record<string, string>>;
};

export type HiddenSetting = AppearanceKey | "mode";

export type AppearanceText = typeof defaultAppearanceLabels & {
  locale: string;
  /** The shown name of `id`, optionally as an option of `setting`. */
  name: (id: string, setting?: string, fallback?: string) => string;
};

export function appearanceText(labels: AppearanceLabels = {}, locale = "en"): AppearanceText {
  const { names = {}, ...copy } = labels;
  return {
    ...defaultAppearanceLabels,
    ...copy,
    locale,
    name: (id, setting, fallback) =>
      (setting ? names[`${setting}.${id}`] : undefined) ??
      names[id] ??
      fallback ??
      appearanceLabel(id),
  };
}

export function useAppearanceText() {
  return appearanceText(useLocaleMessages().appearance, useLocale());
}
