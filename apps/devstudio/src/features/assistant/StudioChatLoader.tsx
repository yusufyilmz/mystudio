import { redirect } from "next/navigation";

import { StudioChat } from "@internal/assistant/studio/ui";
import { Background } from "@mystudio/ui/background";

import {
  chatAssistantProposeAction,
  chatAssistantStatusAction,
  chatEditAction,
  chatInterviewPrepAction,
  chatQuestionAction,
  saveChatProfileAction,
} from "@/actions/chat/studio";
import { ProfileMenu } from "@/components/account-menu";
import { ChatPanel } from "@/features/assistant/ChatPanel";
import { requireWorkspace } from "@/lib/auth/get-auth";

export async function StudioChatLoader({
  panel = false,
  searchParams,
}: {
  panel?: boolean;
  searchParams?: Promise<{ from?: string }>;
} = {}) {
  const from = (await searchParams)?.from;
  const returnTo =
    typeof from === "string" && /^\/(?:tr|studio(?:\/[a-zA-Z0-9_-]+)*)?$/.test(from)
      ? from
      : undefined;
  let workspace: Awaited<ReturnType<typeof requireWorkspace>>;
  try {
    workspace = await requireWorkspace();
  } catch {
    redirect("/login");
  }
  const snapshot = await workspace.readProfile();
  if (!snapshot?.id) redirect("/studio");
  const chat = (
    <StudioChat
      accountMenu={panel ? undefined : <ProfileMenu protectDraft />}
      assistantActions={{
        edit: chatEditAction,
        interviewPrep: chatInterviewPrepAction,
        propose: chatAssistantProposeAction,
        question: chatQuestionAction,
        status: chatAssistantStatusAction,
      }}
      initial={snapshot}
      panel={panel}
      returnTo={returnTo}
      saveProfile={saveChatProfileAction}
    />
  );
  return panel ? (
    <ChatPanel profileId={snapshot.id}>{chat}</ChatPanel>
  ) : (
    <Background className="min-h-dvh" effect="aurora">
      {chat}
    </Background>
  );
}
