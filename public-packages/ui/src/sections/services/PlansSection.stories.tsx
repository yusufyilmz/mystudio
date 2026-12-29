import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { studioPlans } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { PlansSection } from "./PlansSection";

const section = {
  id: "plans-section",
  items: studioPlans,
  options: { description: "Plans for single editions and ongoing production." },
  renderer: "cards",
  title: "Choose a studio plan",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: PlansSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Services/Plans Section",
} satisfies Meta<typeof PlansSection>;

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
