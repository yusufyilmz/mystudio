import { StudioChatLoader } from "@/app/(studio-bare)/studio/chat/StudioChatLoader";
export default function ChatOverlay({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  return <StudioChatLoader panel searchParams={searchParams} />;
}
