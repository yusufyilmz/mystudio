"use client";

import { Bell } from "lucide-react";

import { useUiText } from "../../layout/locale";
import {
  ActivityPanel,
  type ActivityPanelCopy,
  type ActivityPanelItem,
  type ActivityPanelProps,
  type ActivityPanelState,
} from "../activity/ActivityPanel";

export type NotificationItem = ActivityPanelItem;
export type NotificationsState = ActivityPanelState;
export type NotificationsProps = Omit<ActivityPanelProps, "copy" | "icon"> & {
  /** Translated text. English is the default for anything left out. */
  copy?: Partial<ActivityPanelCopy>;
};

/**
 * A bell trigger and its panel of recent notifications. The unread dot and the
 * trigger's label both state the unread count.
 */
export function Notifications({ copy, ...props }: NotificationsProps) {
  const uiText = useUiText("notifications");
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
        ...copy,
      }}
      icon={<Bell />}
    />
  );
}
