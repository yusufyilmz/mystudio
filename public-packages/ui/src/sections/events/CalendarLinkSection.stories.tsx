import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { CalendarLinkSection } from "./CalendarLinkSection";

const section = {
  id: "calendar-link-section",
  items: [
    sectionItem(
      "binding",
      "Intro to bookbinding",
      "A three-hour introduction to sewing and binding a notebook.",
      { url: "https://example.com/bookbinding", value: "18 April · 10:00" },
    ),
  ],
  options: { description: "See dates and reserve a place in the studio." },
  renderer: "cards",
  title: "Upcoming workshops",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: CalendarLinkSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Events/Calendar Link Section",
} satisfies Meta<typeof CalendarLinkSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
