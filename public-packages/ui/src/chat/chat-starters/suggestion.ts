import type { ChatStarterItemProps } from "./ChatStarterItem";

/** @deprecated Use ChatStarterItemProps from @mystudio/ui/chat-starters. */
export type AISuggestionCardProps = Extract<ChatStarterItemProps, { description: unknown }>;

export { ChatStarterItem as AISuggestionCard } from "./ChatStarterItem";
