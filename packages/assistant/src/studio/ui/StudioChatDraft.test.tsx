// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { profile, validateProfile } from "@internal/types";

import { StudioChatDraftProvider, useStudioChatDraft } from "./StudioChatDraft";

const initial = {
  id: "alex",
  profile: validateProfile(profile),
  revision: 1,
  updatedAt: "2026-01-01",
};
describe("Studio chat memory", () => {
  afterEach(cleanup);
  it("keeps the original revision for unsaved changes and isolates another profile", () => {
    const { result, rerender, unmount } = renderHook(useStudioChatDraft, {
      initialProps: initial,
      wrapper: StudioChatDraftProvider,
    });
    const draft = { ...initial.profile, title: "Private change" };
    act(() => result.current.update({ draft, message: "Private message" }));
    rerender({ ...initial, revision: 2 });
    expect(result.current.saved.revision).toBe(1);
    expect(result.current.draft).toEqual(draft);
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(false);
    rerender({ ...initial, id: "sam" });
    expect(result.current.message).toBe("");
    expect(result.current.draft).toEqual(initial.profile);
    expect(result.current.dirty).toBe(false);
    unmount();
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(true);
  });
  it("accepts a newer snapshot when only the composer has changed", () => {
    const { result, rerender } = renderHook(useStudioChatDraft, {
      initialProps: initial,
      wrapper: StudioChatDraftProvider,
    });
    act(() => result.current.update({ message: "Still typing" }));
    rerender({ ...initial, revision: 3 });
    expect(result.current.saved.revision).toBe(3);
    expect(result.current.message).toBe("Still typing");
  });
});
