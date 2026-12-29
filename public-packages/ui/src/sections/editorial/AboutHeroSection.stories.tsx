import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { AboutHeroSection } from "./AboutHeroSection";

const section = {
  id: "about-hero-section",
  items: [
    sectionItem(
      "story",
      "Independent since 2018",
      "We print small editions with illustrators, writers and bookshops.",
      { imageUrl: "/examples/form-study.svg" },
    ),
  ],
  options: { description: "An independent print studio in Bristol." },
  renderer: "text",
  title: "About Paper House",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: AboutHeroSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/About Hero Section",
} satisfies Meta<typeof AboutHeroSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
