import { StudioChatLoader } from "@/features/assistant/StudioChatLoader";
export const metadata = {
  robots: { follow: false, index: false },
  title: "Studio assistant",
};

export default function ChatPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  return <StudioChatLoader searchParams={searchParams} />;
}
