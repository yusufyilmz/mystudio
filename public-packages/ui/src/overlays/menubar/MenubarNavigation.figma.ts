// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=952-19892
// source=public-packages/ui/src/overlays/menubar/Menubar.tsx
// component=Menubar

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const layout = instance.getEnum("layout", {
  horizontal: "horizontal",
  tabs: "tabs",
  "tabs narrow": "tabs",
  vertical: "vertical",
});

const withBackground = instance.getBoolean("With background");
const background = withBackground
  ? figma.code` withBackground`
  : layout === "tabs"
    ? figma.code` withBackground={false}`
    : "";
const items =
  layout === "tabs"
    ? figma.code`aria-label="Hesabım" items={[{label: "Genel bakış", shortLabel: "Özet", href: "#overview", active: true}, {label: "Tekliflerim", href: "#offers"}]}`
    : figma.code`aria-label="Portfolio sections" items={[{label: "About", href: "#about", active: true}, {label: "Experience", href: "#experience"}]}`;

export default {
  example: figma.code`<Menubar ${items}${renderProp("layout", layout)}${background} />`,
  id: "mystudio-v2-menu-items",
  imports: ['import { Menubar } from "@mystudio/ui/menubar";'],
  metadata: { nestable: true },
};
