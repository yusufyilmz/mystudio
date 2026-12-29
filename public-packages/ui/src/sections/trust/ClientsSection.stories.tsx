import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { ClientsSection } from "./ClientsSection";

const section = {
  id: "clients-section",
  items: [
    sectionItem("orbit", "Orbit Press", "Independent poetry publisher.", {
      imageUrl: "/examples/orbit-brand.svg",
    }),
    sectionItem("atlas", "Atlas Archive", "Local design collection.", {
      imageUrl: "/examples/atlas-interface.svg",
    }),
  ],
  renderer: "gallery",
  title: "People we work with",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ClientsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Trust/Clients Section",
} satisfies Meta<typeof ClientsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const SingleColumn: Story = {
  args: { section: { ...section, options: { columns: 1 } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Single Column", SingleColumn],
  ]),
  name: "All variants",
};
