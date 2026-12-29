import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { CareersSection } from "./CareersSection";

const section = {
  id: "careers-section",
  items: [
    sectionItem("designer", "Product designer", "Design accessible tools for local publishers.", {
      value: "Remote · Full-time",
    }),
    sectionItem(
      "producer",
      "Print producer",
      "Help coordinate small-run books from proof to delivery.",
      { value: "Bristol · Part-time" },
    ),
  ],
  options: {
    description: "Help independent publishers bring their work to print.",
    layout: "careers-openings",
  },
  renderer: "list",
  title: "Open roles",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: CareersSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Career/Careers Section",
} satisfies Meta<typeof CareersSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("Print producer"));
    await expect(
      canvas.getByText("Help coordinate small-run books from proof to delivery."),
    ).toBeVisible();
  },
};

const NoOpenRoles: Story = {
  args: {
    section: {
      ...section,
      items: [],
      options: { ...section.options, description: "We have no open roles at the moment." },
    },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["No Open Roles", NoOpenRoles],
  ]),
  name: "All variants",
};
