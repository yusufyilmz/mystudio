import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import type { SectionProps } from "../types";
import { NewsletterSection } from "./NewsletterSection";

const section = {
  id: "newsletter-section",
  items: [],
  options: {
    actionUrl: "https://example.com/newsletter",
    description: "A monthly email with new editions and upcoming workshops.",
  },
  renderer: "cards",
  title: "Notes from the print room",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: NewsletterSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Contact/Newsletter Section",
} satisfies Meta<typeof NewsletterSection>;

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
