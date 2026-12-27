import type { ChatStarterItemProps } from "./ChatStarterItem";

export type ChatStarterProps = Extract<ChatStarterItemProps, { detail: unknown }>;

export { type ChatStarterIcon, ChatStarterItem as ChatStarter } from "./ChatStarterItem";
