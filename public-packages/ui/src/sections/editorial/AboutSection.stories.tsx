import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { AboutSection } from "./AboutSection";

const section = {
  id: "about-section",
  items: [
    sectionItem(
      "workshop",
      "A place to make",
      "Our workshop is shared by bookbinders and printmakers.",
      { imageUrl: "/examples/form-study.svg" },
    ),
    sectionItem(
      "process",
      "Made in small runs",
      "We proof each edition in person before printing.",
    ),
  ],
  renderer: "text",
  title: "Inside the studio",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: AboutSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/About Section",
} satisfies Meta<typeof AboutSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Cards: Story = {
  args: { section: { ...section, renderer: "cards" } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Cards", Cards],
  ]),
  name: "All variants",
};
