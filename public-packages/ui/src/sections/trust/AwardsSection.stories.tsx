import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { AwardsSection } from "./AwardsSection";

const section = {
  id: "awards-section",
  items: [
    sectionItem(
      "design",
      "Independent Book Design Award",
      "Shortlisted for the Orbit poetry series.",
      { period: "2025", value: "Northbank Design Week" },
    ),
    sectionItem(
      "print",
      "Print Craft Certificate",
      "Recognizes training in two-color risograph printing.",
      { period: "2024", value: "City Print Guild" },
    ),
  ],
  renderer: "cards",
  title: "Awards and recognition",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: AwardsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Trust/Awards Section",
} satisfies Meta<typeof AwardsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Certifications: Story = {
  args: {
    section: { ...section, options: { layout: "awards-certifications" } },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Certifications", Certifications],
  ]),
  name: "All variants",
};
