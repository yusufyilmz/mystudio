import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import type { SectionProps } from "../types";
import { TableOfContentsSection } from "./TableOfContentsSection";

const section = {
  id: "table-of-contents-section",
  items: [],
  renderer: "list",
  title: "On this page",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: {
    anchors: [
      { id: "table-of-contents-section", title: "On this page" },
      { id: "materials", title: "Materials" },
      { id: "methods", title: "Methods" },
    ],
    section,
  },
  component: TableOfContentsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Help/Table Of Contents Section",
} satisfies Meta<typeof TableOfContentsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /materials/i })).toHaveAttribute(
      "href",
      "#materials",
    );
    await expect(canvas.queryByRole("link", { name: /on this page/i })).not.toBeInTheDocument();
  },
};

export const Variants: Story = {
  ...sectionWidthVariants(meta),
  args: { anchors: meta.args.anchors.filter(({ id }) => id !== section.id) },
};
