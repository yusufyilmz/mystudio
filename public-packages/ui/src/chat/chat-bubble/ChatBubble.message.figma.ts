// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=995-20942
// source=public-packages/ui/src/chat/chat-bubble/ChatBubble.tsx
// component=ChatBubble

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const variant = instance.getEnum("role", { received: "received", sent: "sent" });
const showSenderStatus = instance.getBoolean("Show sender status");

export default {
  example: figma.code`<ChatBubble${renderProp("variant", variant)}${renderProp("sender", instance.getString("Sender"))}${renderProp("status", showSenderStatus ? "online" : undefined)}${renderProp("showSenderStatus", showSenderStatus)}${renderProp("time", instance.getString("Time"))}${renderProp("delivery", instance.getString("Delivery"))}>Message</ChatBubble>`,
  id: "mystudio-v2-chat-message-bubble",
  imports: ['import { ChatBubble } from "@mystudio/ui/chat-bubble";'],
  metadata: { nestable: true },
};
