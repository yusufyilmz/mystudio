// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=4-6163
// source=public-packages/ui/src/overlays/menu-item/MenuItem.tsx
// component=MenuItem

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const state = instance.getEnum("State", {
  Default: "default",
  default: "default",
  destructive: "destructive",
  disabled: "disabled",
  focus: "focus",
  hover: "hover",
});
const presentation = instance.getEnum("type", {
  default: "standard",
  rounded: "rounded",
  "section title": "label",
});
const density = instance.getEnum("density", { comfortable: "comfortable", compact: "compact" });

const section = presentation === "label";
const heading = section ? instance.findText("Section Title") : undefined;
const label =
  heading?.type === "TEXT"
    ? heading.textContent
    : instance.getString(presentation === "rounded" ? "Rounded label" : "label");
const shortcut = instance.getBoolean("right text") ? instance.getString("right label") : undefined;

export default {
  example: section
    ? figma.code`<FloatingPanelLabel>{${JSON.stringify(label)}}</FloatingPanelLabel>`
    : figma.code`<MenuItem${renderProp("state", state)}${renderProp("presentation", presentation)}${renderProp("density", density)}${renderProp("shortcut", shortcut)}>{${JSON.stringify(label)}}</MenuItem>`,
  id: "mystudio-v2-profile-menu-item",
  imports: section
    ? ['import { FloatingPanelLabel } from "@mystudio/ui/floating-panel";']
    : ['import { MenuItem } from "@mystudio/ui/menu-item";'],
  metadata: { nestable: true },
};
