// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=241-4592
// source=public-packages/ui/src/overlays/menubar/Menubar.tsx
// component=Menubar

import figma from "figma";

export default {
  example: figma.code`<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenuItem shortcut="⌘T">New tab</MenuItem>
      <MenubarSub>
        <MenuItem kind="submenu">Share</MenuItem>
        <MenubarSubContent>
          <MenuItem>Copy link</MenuItem>
        </MenubarSubContent>
      </MenubarSub>
      <MenubarSeparator />
      <MenuItem kind="checkbox" checked>Show toolbar</MenuItem>
      <MenuItem disabled>Export…</MenuItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>Edit</MenubarTrigger>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>View</MenubarTrigger>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>Help</MenubarTrigger>
  </MenubarMenu>
</Menubar>`,
  id: "mystudio-v2-menubar",
  imports: [
    'import { MenuItem } from "@mystudio/ui/menu-item";',
    'import { Menubar, MenubarContent, MenubarMenu, MenubarSeparator, MenubarSub, MenubarSubContent, MenubarTrigger } from "@mystudio/ui/menubar";',
  ],
  metadata: { nestable: false },
};
