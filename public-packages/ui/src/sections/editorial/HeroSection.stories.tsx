import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import type { SectionProps } from "../types";
import { HeroSection } from "./HeroSection";

const section = {
  id: "hero-section",
  items: [],
  options: {
    actionUrl: "https://example.com/work",
    description: "Small editions, bound by hand in our Bristol workshop.",
    mediaUrl: "/examples/services-project.svg",
  },
  renderer: "text",
  title: "Independent print and binding",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: HeroSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Hero Section",
} satisfies Meta<typeof HeroSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const WithoutMedia: Story = {
  args: {
    section: {
      ...section,
      options: { alignment: "center", description: section.options.description },
    },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Without Media", WithoutMedia],
  ]),
  name: "All variants",
};
