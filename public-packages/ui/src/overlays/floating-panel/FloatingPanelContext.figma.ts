// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=228-3419
// source=public-packages/ui/src/overlays/floating-panel/FloatingPanel.tsx
// component=FloatingPanel

import figma from "figma";

export default {
  example: figma.code`<FloatingPanel mode="context" trigger={<button type="button">Document canvas</button>}>
    <MenuItem>Rename</MenuItem>
    <FloatingPanelSub>
      <MenuItem kind="submenu">Move to</MenuItem>
      <FloatingPanelSubContent>
        <MenuItem>Personal</MenuItem>
      </FloatingPanelSubContent>
    </FloatingPanelSub>
    <MenuItem disabled>Duplicate</MenuItem>
    <FloatingPanelSeparator />
    <MenuItem kind="checkbox" checked>Show grid</MenuItem>
    <FloatingPanelSeparator />
    <MenuItem state="destructive">Delete</MenuItem>
</FloatingPanel>`,
  id: "mystudio-v2-context-menu",
  imports: [
    'import { FloatingPanel, FloatingPanelSeparator, FloatingPanelSub, FloatingPanelSubContent } from "@mystudio/ui/floating-panel";',
    'import { MenuItem } from "@mystudio/ui/menu-item";',
  ],
  metadata: { nestable: false },
};
