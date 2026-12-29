import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import type { SectionProps } from "../types";
import { HeadingSection } from "./HeadingSection";

const section = {
  id: "heading-section",
  items: [],
  options: { description: "Independent publishing, editorial design and print." },
  renderer: "text",
  title: "Selected work",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: HeadingSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Structure/Heading Section",
} satisfies Meta<typeof HeadingSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Centered: Story = {
  args: { section: { ...section, options: { ...section.options, alignment: "center" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Centered", Centered],
  ]),
  name: "All variants",
};
