"use client";

import { MessageSquare } from "lucide-react";

import { useUiText } from "../../layout/locale";
import {
  ActivityPanel,
  type ActivityPanelCopy,
  type ActivityPanelItem,
  type ActivityPanelProps,
  type ActivityPanelState,
} from "../activity/ActivityPanel";

export type MessageItem = ActivityPanelItem;
export type MessagesState = ActivityPanelState;
export type MessagesProps = Omit<ActivityPanelProps, "copy" | "icon">;

const copy: ActivityPanelCopy = {
  emptyDescription: "New conversations will appear here.",
  emptyTitle: "No messages yet",
  errorDescription: "We could not load your messages. Please try again.",
  heading: "Messages",
  loading: "Loading messages",
  seeAll: "See all messages",
  settings: "Message settings",
  triggerLabel: "Messages",
};

/**
 * A message trigger and its panel of recent conversations. The unread dot and the
 * trigger's label both state the unread count.
 */
export function Messages(props: MessagesProps) {
  const uiText = useUiText("messages");
  return (
    <ActivityPanel
      {...props}
      copy={{
        emptyDescription: uiText("emptyDescription", copy.emptyDescription),
        emptyTitle: uiText("emptyTitle", copy.emptyTitle),
        errorDescription: uiText("errorDescription", copy.errorDescription),
        heading: uiText("heading", copy.heading),
        loading: uiText("loading", copy.loading),
        seeAll: uiText("seeAll", copy.seeAll),
        settings: uiText("settings", copy.settings),
        triggerLabel: uiText("triggerLabel", copy.triggerLabel),
      }}
      icon={<MessageSquare />}
    />
  );
}
