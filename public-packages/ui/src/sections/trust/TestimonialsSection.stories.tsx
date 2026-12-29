import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { TestimonialsSection } from "./TestimonialsSection";

const section = {
  id: "testimonials-section",
  items: [
    sectionItem(
      "sam",
      "Sam Reed",
      "The team helped us choose a binding that worked for both the book and our budget.",
      { value: "Editor, Orbit Press" },
    ),
    sectionItem(
      "jules",
      "Jules Park",
      "We could see the color change from the first proof to the finished edition.",
      { value: "Illustrator" },
    ),
  ],
  renderer: "cards",
  title: "From our collaborators",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: TestimonialsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Trust/Testimonials Section",
} satisfies Meta<typeof TestimonialsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const QuotePair: Story = {
  args: {
    section: { ...section, options: { layout: "testimonials-quote-pair" } },
  },
};

const ProjectSpotlight: Story = {
  args: {
    section: {
      ...section,
      options: { layout: "testimonials-project-spotlight" },
    },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Quote Pair", QuotePair],
    ["Project Spotlight", ProjectSpotlight],
  ]),
  name: "All variants",
};
