import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import type { SectionProps } from "../types";
import { MapSection } from "./MapSection";

const section = {
  id: "map-section",
  items: [],
  options: { latitude: 51.4545, longitude: -2.5879 },
  renderer: "list",
  title: "Find the studio",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: MapSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Contact/Map Section",
} satisfies Meta<typeof MapSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Load location map" })).toBeVisible();
  },
};

const WithoutCoordinates: Story = {
  args: { section: { ...section, options: {} } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Without Coordinates", WithoutCoordinates],
  ]),
  name: "All variants",
};
