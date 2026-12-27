"use client";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

import type { ProfileSnapshot } from "@internal/types";

type Session = {
  saved: ProfileSnapshot;
  draft: ProfileSnapshot["profile"];
  message: string;
};
function changed(session: Session) {
  return (
    session.draft !== session.saved.profile &&
    JSON.stringify(session.draft) !== JSON.stringify(session.saved.profile)
  );
}
function useMemory() {
  const [session, setSession] = useState<Session>();
  const dirty = !!session && (changed(session) || !!session.message.trim());
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return { dirty, session, setSession };
}
const Memory = createContext<ReturnType<typeof useMemory> | null>(null);

/** Lives only for this Studio layout. Never persist private messages or profile edits. */
export function StudioChatDraftProvider({ children }: { children: ReactNode }) {
  const value = useMemory();
  return <Memory.Provider value={value}>{children}</Memory.Provider>;
}
export function useHasStudioChatDraft(profileId: string) {
  const memory = useContext(Memory);
  return memory?.session?.saved.id === profileId && memory.dirty;
}
export function useStudioChatDraft(initial: ProfileSnapshot) {
  const local = useMemory();
  const { session, setSession } = useContext(Memory) ?? local;
  const current = session && session.saved.id === initial.id ? session : undefined;
  // A dirty draft keeps its original revision so the server can reject stale saves.
  const saved =
    current && (changed(current) || current.saved.revision >= initial.revision)
      ? current.saved
      : initial;
  const draft = current?.saved === saved ? current.draft : saved.profile;
  const message = current?.message ?? "";
  function update(patch: Partial<Session>) {
    setSession((previous) => ({
      draft,
      message,
      saved,
      ...(previous?.saved === saved ? previous : {}),
      ...patch,
    }));
  }
  return { dirty: changed({ draft, message, saved }), draft, message, saved, update };
}
