import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { ContactInfoSection } from "./ContactInfoSection";

const section = {
  id: "contact-info-section",
  items: [
    sectionItem("address", "Address", "24 Harbour Lane, Bristol"),
    sectionItem("hours", "Opening hours", "Tuesday–Saturday, 10:00–17:00"),
    sectionItem("email", "Email", "studio@example.com"),
  ],
  options: { description: "Find us in the courtyard behind the bookshop." },
  renderer: "cards",
  title: "Visit our print studio",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ContactInfoSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Contact/Contact Info Section",
} satisfies Meta<typeof ContactInfoSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const LocationAndHours: Story = {
  args: {
    section: { ...section, options: { ...section.options, layout: "contact-location-hours" } },
  },
};

const VisitDetails: Story = {
  args: {
    section: { ...section, options: { ...section.options, layout: "contact-visit-details" } },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Location And Hours", LocationAndHours],
    ["Visit Details", VisitDetails],
  ]),
  name: "All variants",
};
