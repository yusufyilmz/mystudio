// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=1336-24356
// source=public-packages/ui/src/actions/toolbar/Toolbar.tsx
// component=Toolbar

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const device = instance.getEnum("Device", { Desktop: "desktop", Phone: "phone" });
const appearance = instance.getEnum("Appearance", { Dark: "dark", Light: "light" });

export default {
  example: figma.code`<Toolbar variant="preview"${renderProp("device", device)}${renderProp("appearance", appearance)} onDeviceChange={setDevice} onAppearanceChange={setAppearance} />`,
  id: "mystudio-v2-preview-toolbar",
  imports: ['import { Toolbar } from "@mystudio/ui/toolbar";'],
  metadata: { nestable: true },
};
