import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { AgentNotice } from "./AgentNotice";

const meta = {
  args: {
    actionLabel: "Open workspace",
    message:
      "Want to work on your portfolio? Open your workspace to edit your profile and CV in one place.",
    onAction: fn(),
    onDismiss: fn(),
    title: "Your private workspace",
    type: "tip",
  },
  component: AgentNotice,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  title: "UI/Chat/Agent Notice",
} satisfies Meta<typeof AgentNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Arrival: Story = { args: { arriving: true } };

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="w-70">
        <Story />
      </div>
    ),
  ],
};

export const Variants: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const notices = canvasElement.querySelectorAll('[data-slot="agent-notice"]');
    await expect(notices).toHaveLength(2);
    for (const notice of notices) {
      await expect(notice).toHaveClass("liquid-glass");
      await expect(getComputedStyle(notice).boxShadow).toContain("0px 2px 4px");
    }
    await userEvent.click(canvas.getByRole("button", { name: "Review draft" }));
    await expect(args.onAction).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss draft notice" }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
  render: (args) => (
    <div className="flex w-70 flex-col gap-4">
      <AgentNotice {...args} />
      <AgentNotice
        {...args}
        actionLabel="Review draft"
        dismissLabel="Dismiss draft notice"
        message="Review your updated portfolio before publishing it."
        title="Your draft is ready"
        type="notification"
      />
    </div>
  ),
};
