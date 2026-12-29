import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { LegalTextSection } from "./LegalTextSection";

const section = {
  id: "legal-text-section",
  items: [
    sectionItem("booking", "Bookings", "A booking is confirmed when payment is received."),
    sectionItem(
      "cancellations",
      "Cancellations",
      "Cancel up to seven days before your session for a full refund.",
    ),
  ],
  options: { description: "These sample terms cover bookings and cancellations." },
  renderer: "text",
  title: "Workshop terms",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: LegalTextSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Help/Legal Text Section",
} satisfies Meta<typeof LegalTextSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /cancellations/i })).toHaveAttribute(
      "href",
      "#legal-text-section-clause-cancellations",
    );
  },
};

export const Variants: Story = sectionWidthVariants(meta);
