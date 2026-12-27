// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=2542-1390
// source=public-packages/ui/src/section/split-layout/SplitLayout.tsx
// component=SectionSplitLayout

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const layout = instance.getEnum("Layout", {
  "Aside-left": "aside-left",
  "Aside-right": "aside-right",
  Stacked: "stacked",
});

export default {
  example: figma.code`<SectionSplitLayout${renderProp("layout", layout)} items={items} label="Selected work" />`,
  id: "mystudio-v2-split-layout",
  imports: ['import { SectionSplitLayout } from "@mystudio/ui/split-layout";'],
  metadata: { nestable: true },
};
