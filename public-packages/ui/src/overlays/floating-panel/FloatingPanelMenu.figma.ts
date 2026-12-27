// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=2671-4843
// source=public-packages/ui/src/overlays/floating-panel/FloatingPanel.tsx
// component=FloatingPanel

import figma from "figma";

export default {
  example: figma.code`<FloatingPanel mode="menu" trigger={<button type="button">Actions</button>} label="Document"><MenuItem shortcut="⌘D">Duplicate</MenuItem><FloatingPanelSeparator /><MenuItem state="destructive" disabled>Delete</MenuItem></FloatingPanel>`,
  id: "mystudio-v2-dropdown-menu",
  imports: [
    'import { MenuItem } from "@mystudio/ui/menu-item";',
    'import { FloatingPanel, FloatingPanelSeparator } from "@mystudio/ui/floating-panel";',
  ],
  metadata: { nestable: true },
};
