// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=995-20969
// source=public-packages/ui/src/chat/chat-typing-indicator/ChatTypingIndicator.tsx
// component=ChatTypingIndicator

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const size = instance.getEnum("size", { lg: "lg", md: "md", sm: "sm" });
const bubble = instance.getEnum("bubble", { false: false, true: true });

export default {
  example: figma.code`<ChatTypingIndicator${renderProp("size", size)}${renderProp("bubble", bubble)} />`,
  id: "mystudio-v2-chat-typing",
  imports: ['import { ChatTypingIndicator } from "@mystudio/ui/chat-typing-indicator";'],
  metadata: { nestable: true },
};
