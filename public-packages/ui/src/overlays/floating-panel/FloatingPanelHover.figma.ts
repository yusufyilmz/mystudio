// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=228-3241
// source=public-packages/ui/src/overlays/floating-panel/FloatingPanel.tsx
// component=FloatingPanel

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const side =
  instance.getEnum("side", { bottom: "bottom", left: "left", right: "right", top: "top" }) ?? "top";
const width = instance.getEnum("width", { default: "default", wide: "wide" }) ?? "default";

export default {
  example: figma.code`<FloatingPanel mode="hover" trigger={<button type="button">Preview</button>}${renderProp("side", side)}${renderProp("width", width)}>${instance.getString("Preview content")}</FloatingPanel>`,
  id: "mystudio-v2-hover-card",
  imports: ['import { FloatingPanel } from "@mystudio/ui/floating-panel";'],
  metadata: { nestable: true },
};
