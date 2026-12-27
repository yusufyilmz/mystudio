// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=868-18643
// source=public-packages/ui/src/chat/chat-starters/ChatStarterItem.tsx
// component=ChatStarterItem

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;

export default {
  example: figma.code`<ChatStarterItem${renderProp("title", instance.getString("Title"))}${renderProp("detail", instance.getString("Description"))} onClick={pick} />`,
  id: "mystudio-v2-ai-suggestion-card",
  imports: ['import { ChatStarterItem } from "@mystudio/ui/chat-starters";'],
  metadata: { nestable: true },
};
