"use client";

import { useUiText } from "./useUiText";

/** Renders localized text inside a server-rendered component. */
export function UiText({
  group,
  message,
  english,
}: {
  group: string;
  message: string;
  english: string;
}) {
  return useUiText(group)(message, english);
}
