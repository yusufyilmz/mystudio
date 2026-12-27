// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=795-13575
// source=public-packages/ui/src/actions/toggle-group/ToggleGroup.tsx
// component=ToggleGroup

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp, renderPropValue } = figma.helpers.react;
const presentation = instance.getEnum("presentation", {
  segmented: "segmented",
  "toggle-group": "buttons",
});
const selected = instance.getEnum("Selection", {
  all: "all",
  center: "center",
  drafts: "drafts",
  left: "left",
  published: "published",
  right: "right",
});
const disabled = instance.getEnum("Disabled", { false: false, true: true });
const toggleGroup = presentation === "buttons";
const option = (layer: string, value: string, fallback: string) => {
  const item = instance.findInstance(layer);
  const label = item.type === "INSTANCE" ? item.getString("Label") : fallback;
  return figma.code`{ value: ${renderPropValue(value)}, label: ${renderPropValue(label)} }`;
};
const options = toggleGroup
  ? figma.code`[${option("Option / Left", "left", "Left")}, ${option("Option / Center", "center", "Center")}, ${option("Option / Right", "right", "Right")}]`
  : figma.code`[{ value: "all", label: "All" }, { value: "drafts", label: "Drafts" }, { value: "published", label: "Published" }]`;

export default {
  example: figma.code`<ToggleGroup type="required"${renderProp("presentation", presentation)}${renderProp("aria-label", toggleGroup ? "Alignment" : "Show")}${renderProp("defaultValue", selected)}${renderProp("disabled", disabled)} options={${options}} />`,
  id: "mystudio-v2-toggle-group",
  imports: ['import { ToggleGroup } from "@mystudio/ui/toggle-group";'],
  metadata: { nestable: false },
};
