import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { SocialLinksSection } from "./SocialLinksSection";

const section = {
  id: "social-links-section",
  items: [
    sectionItem("blog", "Studio journal", "New editions and behind-the-scenes notes.", {
      url: "https://example.com/journal",
    }),
    sectionItem("photos", "Photo journal", "Paper, ink and works in progress.", {
      url: "https://example.com/photos",
    }),
  ],
  renderer: "list",
  title: "Follow the studio",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: SocialLinksSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Contact/Social Links Section",
} satisfies Meta<typeof SocialLinksSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
