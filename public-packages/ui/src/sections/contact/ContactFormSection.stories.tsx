import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import type { SectionProps } from "../types";
import { ContactFormSection } from "./ContactFormSection";

const section = {
  id: "contact-form-section",
  items: [],
  options: {
    description: "Share your format, edition size and target date.",
    email: "studio@example.com",
  },
  renderer: "list",
  title: "Tell us about your project",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ContactFormSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Contact/Contact Form Section",
} satisfies Meta<typeof ContactFormSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const Default: Story = {};

const SplitLayout: Story = {
  args: { section: { ...section, options: { ...section.options, layout: "contact-split" } } },
};

const Preview: Story = {
  args: { preview: true },
};

export const AllVariants: Story = {
  ...SectionStoryGallery(meta, [
    ["AllVariants", Default],
    ["Split Layout", SplitLayout],
    ["Preview", Preview],
  ]),
  name: "All variants",
};
