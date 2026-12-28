import { defaultAppearanceNames } from "../../layout/locale/default-messages";

/** The English name of a setting or option id. */
export const appearanceLabel = (value: string) =>
  defaultAppearanceNames[value] ??
  (value.charAt(0).toUpperCase() + value.slice(1)).replaceAll("-", " ");
