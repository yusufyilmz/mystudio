// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=990-20532
// source=public-packages/ui/src/chat/chat-starters/ChatStarterItem.tsx
// component=ChatStarterItem

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const state = instance.getEnum("state", {
  default: "default",
  hover: "hover",
  selected: "selected",
});
const viewport = instance.getEnum("viewport", { desktop: "desktop", mobile: "mobile" });

export default {
  example: figma.code`<ChatStarterItem${renderProp("title", instance.getString("Title"))}${renderProp("detail", instance.getString("Detail"))}${renderProp("layout", viewport === "mobile" ? "row" : "stacked")}${renderProp("selected", state === "selected")} />`,
  id: "mystudio-v2-chat-starter",
  imports: ['import { ChatStarterItem } from "@mystudio/ui/chat-starters";'],
  metadata: { nestable: true },
};
