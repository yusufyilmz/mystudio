import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { studioPlans } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { PricingSection } from "./PricingSection";

const section = {
  id: "pricing-section",
  items: studioPlans,
  options: { description: "Compare monthly costs and included tools." },
  renderer: "cards",
  title: "Studio pricing",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: PricingSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Services/Pricing Section",
} satisfies Meta<typeof PricingSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Comparison: Story = {
  args: { section: { ...section, options: { ...section.options, layout: "pricing-comparison" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Comparison", Comparison],
  ]),
  name: "All variants",
};
