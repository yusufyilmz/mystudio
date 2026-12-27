import type { ChatBubbleProps } from "./ChatBubble";

/** @deprecated Use ChatBubbleProps from @mystudio/ui/chat-bubble. */
export type ChatMessageBubbleProps = ChatBubbleProps & {
  sender: string;
  time: ChatBubbleProps["time"];
  variant?: "received" | "sent";
};

export { ChatBubble as ChatMessageBubble } from "./ChatBubble";
