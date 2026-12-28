"use client";

import { MessageSquare } from "lucide-react";

import { useUiText } from "../../layout/locale";
import {
  ActivityPanel,
  type ActivityPanelItem,
  type ActivityPanelProps,
  type ActivityPanelState,
} from "../activity/ActivityPanel";

export type MessageItem = ActivityPanelItem;
export type MessagesState = ActivityPanelState;
export type MessagesProps = Omit<ActivityPanelProps, "copy" | "icon">;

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
        emptyDescription: uiText("emptyDescription"),
        emptyTitle: uiText("emptyTitle"),
        errorDescription: uiText("errorDescription"),
        heading: uiText("heading"),
        loading: uiText("loading"),
        seeAll: uiText("seeAll"),
        settings: uiText("settings"),
        triggerLabel: uiText("triggerLabel"),
      }}
      icon={<MessageSquare />}
    />
  );
}
