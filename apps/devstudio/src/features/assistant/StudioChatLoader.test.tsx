import { beforeEach, describe, expect, it, vi } from "vitest";

import { StudioChatLoader } from "./StudioChatLoader";

const workspace = vi.hoisted(() => vi.fn());
vi.mock(import("@/lib/auth/get-auth"), () => ({ requireWorkspace: workspace }));
vi.mock(import("@/components/account-menu"), () => ({ ProfileMenu: () => null }) as any);
vi.mock(import("@/actions/chat/studio"), () => ({
  chatAssistantProposeAction: vi.fn(),
  chatAssistantStatusAction: vi.fn(),
  chatEditAction: vi.fn(),
  chatInterviewPrepAction: vi.fn(),
  chatQuestionAction: vi.fn(),
  saveChatProfileAction: vi.fn(),
}));
describe.each([true, false])("Studio assistant with panel=%s", (panel) => {
  beforeEach(() => {
    vi.resetAllMocks();
  });
  it("requires a workspace and an owned profile", async () => {
    workspace.mockRejectedValueOnce(new Error("signed out"));
    await expect(StudioChatLoader({ panel })).rejects.toMatchObject({
      digest: expect.stringContaining("/login"),
    });
    workspace.mockResolvedValueOnce({ readProfile: async () => null });
    await expect(StudioChatLoader({ panel })).rejects.toMatchObject({
      digest: expect.stringContaining("/studio"),
    });
  });
  it("uses the same snapshot and restricts return paths", async () => {
    const initial = { id: "owner", revision: 2 };
    workspace.mockResolvedValue({ readProfile: async () => initial });
    for (const from of ["/studio/jobs", "//other.test", "https://other.test", "/studio/../login"]) {
      const view = await StudioChatLoader({ panel, searchParams: Promise.resolve({ from }) });
      expect(view.props.children.props).toMatchObject({
        initial,
        panel,
        returnTo: from === "/studio/jobs" ? from : undefined,
      });
    }
  });
});
