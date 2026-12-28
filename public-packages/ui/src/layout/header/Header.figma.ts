// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=713-5616
// source=public-packages/ui/src/layout/header/Header.tsx
// component=Header

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const context = instance.getEnum("Context", {
  Portfolio: "portfolio",
  Public: "public",
  Studio: "studio",
});
const viewport = instance.getEnum("Viewport", {
  Compact: "compact",
  Desktop: "desktop",
  Mobile: "mobile",
  Tablet: "tablet",
});

const showSearch =
  instance.getBoolean("Show search") ||
  instance.getEnum("Search", { Default: false, Expanded: true });
const navigation =
  viewport === "desktop" || viewport === "tablet"
    ? figma.code` navigation={<>{/* NavigationMenu */}</>}`
    : "";

export default {
  example: figma.code`<Header${renderProp("context", context)}${renderProp("viewport", viewport)} leading={<>{/* Brand */}</>}${navigation}${showSearch ? figma.code` onSearch={onSearch}` : ""} actions={<>{/* Sign in, or Studio search, messages, notifications and account */}</>} settings={<>{/* Language and appearance */}</>} />`,
  id: "mystudio-v2-header",
  imports: ['import { Header } from "@mystudio/ui/header";'],
  metadata: { nestable: true },
};
