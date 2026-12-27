// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=220-2836
// source=public-packages/ui/src/overlays/floating-panel/FloatingPanel.tsx
// component=FloatingPanel

import figma from "figma";

export default {
  example: figma.code`<FloatingPanel mode="popover" trigger={<button type="button">View options</button>} title="Reading view" description="Choose how content appears in your workspace." />`,
  id: "mystudio-v2-popover",
  imports: ['import { FloatingPanel } from "@mystudio/ui/floating-panel";'],
  metadata: { nestable: true },
};
