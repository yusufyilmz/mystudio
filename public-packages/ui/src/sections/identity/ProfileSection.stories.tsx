import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { ProfileSection } from "./ProfileSection";

const section = {
  id: "profile-section",
  items: [
    sectionItem(
      "mara",
      "Mara Ellis",
      "Mara runs Paper House, working with artists on short-run books and prints.",
      { url: "https://example.com/mara", value: "Printmaker and founder" },
    ),
  ],
  options: { description: "Independent design and print in Bristol." },
  renderer: "cards",
  title: "Meet the maker",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ProfileSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Identity/Profile Section",
} satisfies Meta<typeof ProfileSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const TextProfile: Story = {
  args: { section: { ...section, renderer: "text" } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Text Profile", TextProfile],
  ]),
  name: "All variants",
};
