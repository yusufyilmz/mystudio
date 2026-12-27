import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { FAQBlock } from "./FAQBlock";

const meta = {
  args: {
    eyebrow: "A FEW GOOD QUESTIONS",
    headingId: "questions",
    items: [
      { content: "Only you, until you publish.", id: "private", title: "Who can see my work?" },
      { content: "Yes, as a PDF.", id: "cv", title: "Can I download a CV?" },
    ],
    title: "Before you start,",
  },
  component: FAQBlock,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Help/FAQ Block",
} satisfies Meta<typeof FAQBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Stacked: Story = { args: { layout: "faq-stacked" } };

export const Reversed: Story = { args: { layout: "faq-reversed" } };

export const Landing: Story = {
  args: {
    accent: "a few answers.",
    items: [
      ...meta.args.items,
      { content: "Yes, from your dashboard.", id: "edit", title: "Can I edit a published page?" },
      { content: "Yes, at any time.", id: "hide", title: "Can I unpublish my page?" },
    ],
    variant: "landing",
  },
  parameters: { layout: "fullscreen" },
  play: async ({ canvas, userEvent }) => {
    const heading = canvas.getByRole("heading", { level: 2 });
    const eyebrow = canvas.getByText("A FEW GOOD QUESTIONS");
    const toggle = canvas.getByRole("button", { name: /Who can see my work/ });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(
      heading.getBoundingClientRect().top - eyebrow.getBoundingClientRect().top,
    ).toBeLessThan(32);
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="grid gap-xl">
      <FAQBlock {...args} headingId="standard" />
      <FAQBlock {...args} headingId="stacked" layout="faq-stacked" />
      <FAQBlock {...args} headingId="reversed" layout="faq-reversed" />
      <FAQBlock {...args} accent="a few answers." headingId="landing" variant="landing" />
    </div>
  ),
};
