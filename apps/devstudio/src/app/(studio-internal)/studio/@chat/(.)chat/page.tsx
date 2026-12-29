import { StudioChatLoader } from "@/features/assistant/StudioChatLoader";
export default function ChatOverlay({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  return <StudioChatLoader panel searchParams={searchParams} />;
}
