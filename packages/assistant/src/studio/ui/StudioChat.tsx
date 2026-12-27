"use client";

import { type ReactNode, useState } from "react";

import { Save } from "lucide-react";

import type { ProfileSnapshot } from "@internal/types";
import { editCvPath } from "@internal/types";
import { Button } from "@mystudio/ui/button";

import { AiAssistantEditor } from "./AiAssistantEditor";
import type { AssistantActions } from "./AssistantActions";
import { AssistantActionsProvider } from "./AssistantActions";
import { useStudioChatDraft } from "./StudioChatDraft";
import type { ProfileActionResult, ProfileSaveInput } from "./types";

type StudioChatProps = {
  initial: ProfileSnapshot;
  panel?: boolean;
  accountMenu?: ReactNode;
  returnTo?: string;
  assistantActions: AssistantActions;
  saveProfile: (
    managedId: string | undefined,
    input: ProfileSaveInput,
  ) => Promise<ProfileActionResult>;
};

export function StudioChat(props: StudioChatProps) {
  return <OwnerSession key={props.initial.id} {...props} />;
}

function OwnerSession({
  initial,
  panel,
  accountMenu,
  returnTo,
  assistantActions,
  saveProfile,
}: StudioChatProps) {
  const { saved, draft, message, dirty, update } = useStudioChatDraft(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  async function save() {
    if (saving || !dirty) return;
    setSaving(true);
    setError("");
    setStatus("");
    try {
      const response = await saveProfile(undefined, {
        profile: draft,
        revision: saved.revision,
        ...(saved.username ? { username: saved.username } : {}),
      });
      if (!response.ok) throw new Error(response.error || "Could not save your draft.");
      update({ draft: response.snapshot.profile, saved: response.snapshot });
      setStatus("Saved privately. Publish from the editor to update your public website and CV.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <AssistantActionsProvider actions={assistantActions}>
      <AiAssistantEditor
        chat={{
          accountMenu,
          actions: (
            <Button disabled={!dirty || saving} onClick={save} variant="outline">
              <Save aria-hidden="true" />
              <span className="max-sm:sr-only">{saving ? "Saving…" : "Save draft"}</span>
            </Button>
          ),
          composer: panel ? { message, setMessage: (message) => update({ message }) } : undefined,
          editorHref: returnTo ?? (saved.username ? editCvPath(saved.username) : "/studio"),
          error,
          panel,
          status,
        }}
        managed={false}
        onChange={(draft) => update({ draft })}
        profile={draft}
        profileId={saved.id}
        revision={saved.revision}
      />
    </AssistantActionsProvider>
  );
}
