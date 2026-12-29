import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { CTASection } from "./CTASection";

const section = {
  id: "ctasection",
  items: [
    sectionItem("quote", "Request a quote", "", { url: "https://example.com/quote" }),
    sectionItem("examples", "See past editions", "", { url: "https://example.com/work" }),
    sectionItem(
      "timing",
      "Typical turnaround",
      "Most projects ship within three weeks of proof approval.",
    ),
  ],
  options: {
    description: "Tell us about your edition and we’ll help you choose paper, binding and format.",
  },
  renderer: "cards",
  title: "Bring your next book to print",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: CTASection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Contact/CTA Section",
} satisfies Meta<typeof CTASection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
