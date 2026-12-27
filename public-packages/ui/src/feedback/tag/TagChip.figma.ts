// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=244-5493
// source=public-packages/ui/src/feedback/tag/Tag.tsx
// component=Tag

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const variant = instance.getEnum("Type", {
  brand: "brand",
  danger: "danger",
  info: "info",
  neutral: "neutral",
  success: "success",
  warning: "warning",
});
const selected = instance.getEnum("selected", { false: false, true: true });
const focused = instance.getBoolean("Focused");
const size = instance.getEnum("size", { l: "l", m: "m", s: "s" });
const shiny = instance.getBoolean("Shiny");

export default {
  example: figma.code`<Tag presentation="chip"${renderProp("variant", variant)}${renderProp("selected", selected)}${renderProp("size", size)}${renderProp("shiny", shiny)}${renderProp("focused", focused)}${renderProp("label", instance.getString("Label"))} />`,
  id: "mystudio-v2-chip",
  imports: ['import { Tag } from "@mystudio/ui/tag";'],
  metadata: { nestable: true },
};
