// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=241-4592
// source=public-packages/ui/src/overlays/menubar/Menubar.tsx
// component=Menubar

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const state = instance.getEnum("state", { closed: "closed", open: "open", submenu: "submenu" });

function triggerLabel(fallback: string) {
  const trigger = instance.findInstance(`shadcn / ${fallback}`);
  const [label] =
    trigger.type === "INSTANCE" ? trigger.findLayers((layer) => layer.type === "TEXT") : [];
  return label?.type === "TEXT" ? label.textContent : fallback;
}

function command(fallback: string) {
  const item = instance.findLayers(
    (layer) =>
      layer.type === "INSTANCE" &&
      layer.name.startsWith("Linked menu item / ") &&
      layer.name.endsWith(` / ${fallback}`),
  )[0];
  if (item?.type !== "INSTANCE") return { instance: undefined, label: fallback };
  return { instance: item, label: item.getString("label") };
}

const newTab = command("New tab");
const shortcut =
  newTab.instance?.getBoolean("right text") === false
    ? undefined
    : (newTab.instance?.getString("right label") ?? "⌘T");
const showToolbar = command("Show toolbar");

export default {
  example: figma.code`<Menubar${renderProp("defaultValue", state === "open" || state === "submenu" ? "file" : undefined)}>
  <MenubarMenu value="file">
    <MenubarTrigger>{${JSON.stringify(triggerLabel("File"))}}</MenubarTrigger>
    <MenubarContent>
      <MenuItem${renderProp("shortcut", shortcut)}>{${JSON.stringify(newTab.label)}}</MenuItem>
      <MenubarSub${state === "submenu" ? " defaultOpen" : ""}>
        <MenuItem kind="submenu">{${JSON.stringify(command("Share").label)}}</MenuItem>
        <MenubarSubContent>
          <MenuItem>{${JSON.stringify(command("Copy link").label)}}</MenuItem>
          <MenuItem>{${JSON.stringify(command("Send a copy").label)}}</MenuItem>
        </MenubarSubContent>
      </MenubarSub>
      <MenubarSeparator />
      <MenuItem kind="checkbox"${showToolbar.instance?.getBoolean("left icon") !== false ? " checked" : ""}>{${JSON.stringify(showToolbar.label)}}</MenuItem>
      <MenuItem disabled>{${JSON.stringify(command("Export…").label)}}</MenuItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>{${JSON.stringify(triggerLabel("Edit"))}}</MenubarTrigger>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>{${JSON.stringify(triggerLabel("View"))}}</MenubarTrigger>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>{${JSON.stringify(triggerLabel("Help"))}}</MenubarTrigger>
  </MenubarMenu>
</Menubar>`,
  id: "mystudio-v2-menubar",
  imports: [
    'import { MenuItem } from "@mystudio/ui/menu-item";',
    'import { Menubar, MenubarContent, MenubarMenu, MenubarSeparator, MenubarSub, MenubarSubContent, MenubarTrigger } from "@mystudio/ui/menubar";',
  ],
  metadata: { nestable: false },
};
