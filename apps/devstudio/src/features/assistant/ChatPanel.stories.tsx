import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";

import { StudioChat, StudioChatDraftProvider } from "@internal/assistant/studio/ui";
import { profile, validateProfile } from "@internal/types";

import { ChatPanel } from "./ChatPanel";

const snapshot = {
  id: "story-owner",
  profile: validateProfile(profile),
  revision: 1,
  updatedAt: "2026-01-01",
};
const meta = {
  args: {
    children: (
      <StudioChat
        assistantActions={{
          interviewPrep: async () => ({ error: "Preview only", ok: false, status: 503 }),
          propose: async () => ({ error: "Preview only", ok: false, status: 503 }),
          status: async () => ({ enabled: true, limit: 10, ok: true, usage: 0 }),
        }}
        initial={snapshot}
        panel
        saveProfile={async () => ({ ok: true, snapshot })}
      />
    ),
    profileId: snapshot.id,
  },
  component: ChatPanel,
  decorators: [
    (Story) => (
      <StudioChatDraftProvider>
        <Story />
      </StudioChatDraftProvider>
    ),
  ],
  parameters: {
    design: {
      type: "figma",
      url: "https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=469-11471",
    },
    layout: "fullscreen",
  },
  title: "App/Assistant/Chat Panel",
} satisfies Meta<typeof ChatPanel>;
export default meta;
export const Desktop: StoryObj<typeof meta> = {
  play: async () => {
    const panel = await screen.findByRole("dialog", { name: "Studio assistant" });
    await waitFor(() => expect(panel).toBeVisible());
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Your message" })).toBeEnabled(),
    );
  },
};
export const Phone: StoryObj<typeof meta> = {
  ...Desktop,
  globals: { mode: "dark", viewport: { isRotated: false, value: "phone" } },
};
