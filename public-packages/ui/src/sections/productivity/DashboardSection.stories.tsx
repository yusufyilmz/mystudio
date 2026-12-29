import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { DashboardSection } from "./DashboardSection";

const section = {
  id: "research",
  items: [
    {
      body: "Interviews completed",
      id: "calls",
      period: "May",
      title: "Calls",
      url: "",
      value: "16",
    },
    { body: "Analysis under way", id: "status", title: "Status", url: "" },
  ],
  renderer: "cards",
  title: "Research",
  visible: true,
} as const satisfies Parameters<typeof DashboardSection>[0]["section"];

const meta = {
  args: { section },
  component: DashboardSection,
  title: "UI/Sections/Productivity/Dashboard Section",
} satisfies Meta<typeof DashboardSection>;
export default meta;
type Story = StoryObj<typeof meta>;

const WithMetrics: Story = {};
const ListOnly: Story = { args: { section: { ...section, items: [section.items[1]] } } };
const Empty: Story = { args: { section: { ...section, items: [] } } };

export const AllVariants: Story = {
  ...SectionStoryGallery(meta, [
    ["With Metrics", WithMetrics],
    ["List Only", ListOnly],
    ["Empty", Empty],
  ]),
};
