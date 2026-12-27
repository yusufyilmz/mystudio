import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { createEmptyProfile } from "@internal/types";

import { ProfilePublication } from "./ProfilePublication";

const alex = createEmptyProfile({
  email: "alex@example.test",
  user_metadata: { full_name: "Alex Garcia" },
});
const meta = {
  args: {
    actions: {
      change: fn().mockResolvedValue({ isPublic: true, ok: true as const, revision: 3 }),
      changeSchedule: fn().mockResolvedValue({ ok: true as const, result: [] }),
      load: async () => ({
        currentRevision: 3,
        ok: true as const,
        published: null,
        publishedCv: null,
      }),
      loadSchedule: async () => ({ ok: true as const, result: [] }),
    },
    canSchedule: true,
    dirty: false,
    disabled: false,
    id: "portfolio-1",
    lang: "en",
    onChanged: fn(),
    profile: alex,
    publicOrigin: "https://studio.example.test",
    revision: 3,
    username: "alex-demo",
  },
  component: ProfilePublication,
  title: "Devportfolio/Portfolio/Publication/Profile Publication",
} satisfies Meta<typeof ProfilePublication>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Review: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await canvas.findByText(/your saved draft is private/i);
    await userEvent.click(canvas.getByRole("button", { name: "Review publication" }));
    await expect(canvas.getByText("Review website snapshot changes")).toBeVisible();
    await expect(canvas.getByText("Review public CV snapshot changes")).toBeVisible();
    await expect(args.actions.change).not.toHaveBeenCalled();
  },
};

export const Unsaved: Story = {
  args: { dirty: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Review publication" })).toBeDisabled();
  },
};

export const Renamed: Story = {
  args: {
    actions: {
      ...meta.args.actions,
      load: async () => ({
        currentRevision: 3,
        ok: true as const,
        published: { revision: 2, updated_at: "2026-12-19", username: "alex-before" },
        publishedCv: null,
      }),
    },
  },
};

export const Unavailable: Story = {
  args: {
    actions: {
      ...meta.args.actions,
      load: async () => ({ error: "Unable to read publication.", ok: false as const }),
    },
  },
};

export const WorkerUnavailable: Story = {
  args: { canSchedule: false },
  play: async ({ canvas, userEvent }) => {
    await canvas.findByText(/your saved draft is private/i);
    await userEvent.click(canvas.getByRole("button", { name: "Review publication" }));
    await expect(canvas.getByText(/new schedules are unavailable/i)).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Confirm scheduled publication" }),
    ).not.toBeInTheDocument();
  },
};
