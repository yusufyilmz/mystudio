// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=951-19623
// source=public-packages/ui/src/navigation/sidebar/Sidebar.tsx
// component=Sidebar

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const state = instance.getEnum("state", { expanded: "expanded", icon: "icon" });

const variant = instance.getEnum("variant", { container: "container", page: "page" });
const container = variant === "container";
const showToggle = instance.getBoolean("Show toggle");
const header = instance.getBoolean(container ? "Show container header" : "Show header");
const footer = instance.getBoolean(container ? "Show container footer" : "Show footer");

const additional =
  !container && state === "expanded" && instance.getBoolean("Show additional links");
const navigation = container
  ? figma.code`<SidebarNavigationList items={accountLinks} />`
  : figma.code`<NavMain items={mainLinks} />`;
const toggle = showToggle
  ? figma.code` toggleLabels={{ collapse: "Collapse sidebar", expand: "Expand sidebar" }}`
  : "";

export default {
  example: figma.code`<Sidebar aria-label="Main navigation"${renderProp("variant", variant)}${renderProp(showToggle ? "defaultState" : "state", state)}${toggle}${header ? figma.code` header={header}` : ""}${footer ? figma.code` footer={footer}` : ""}>${navigation}${additional ? figma.code`<SidebarNavigationList items={additionalLinks} />` : ""}</Sidebar>`,
  id: "mystudio-v2-app-sidebar",
  imports: ['import { NavMain, Sidebar, SidebarNavigationList } from "@mystudio/ui/sidebar";'],
  metadata: { nestable: true },
};
