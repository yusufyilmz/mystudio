"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { useHasStudioChatDraft } from "@internal/assistant/studio/ui";
import { useMessages } from "@internal/config/i18n/react";
import { Sheet, SheetContent } from "@mystudio/ui/drawer";

export function ChatPanel({ profileId, children }: { profileId: string; children: ReactNode }) {
  const router = useRouter();
  const dirty = useHasStudioChatDraft(profileId);
  const copy = useMessages().chat.chatWindow;
  return (
    <Sheet
      onOpenChange={(open) => {
        if (!open && (!dirty || window.confirm(copy.closeDraft))) router.back();
      }}
      open
    >
      <SheetContent
        className="h-dvh w-full max-w-lg gap-sm overflow-hidden bg-background p-md [&>div:last-child]:min-h-0 [&>div:last-child]:flex-1"
        description={copy.studio.description}
        title={copy.studio.label}
      >
        {children}
      </SheetContent>
    </Sheet>
  );
}
