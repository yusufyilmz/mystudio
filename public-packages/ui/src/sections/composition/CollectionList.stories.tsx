import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { CollectionList } from "./CollectionContent";

const meta = {
  args: {
    browseHref: "#all-workshops",
    entries: [
      {
        body: "Make a notebook with a three-hole binding.",
        id: "binding",
        period: "18 April",
        title: "Hand-sewn notebooks",
        url: "#binding",
        value: "€45",
      },
      {
        body: "Carve and print a one-color design.",
        id: "linocut",
        period: "25 April",
        title: "Introduction to linocut",
        url: "#linocut",
        value: "€60",
      },
      {
        body: "Set a line of type and pull your first print.",
        id: "type",
        period: "2 May",
        title: "Letterpress basics",
        url: "#type",
        value: "€55",
      },
    ],
    layout: "cards",
    title: "Workshops",
  },
  component: CollectionList,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Composition/Collection List",
} satisfies Meta<typeof CollectionList>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Hand-sewn notebooks" })).toHaveAttribute(
      "href",
      "#binding",
    );
    await expect(canvas.getByRole("link", { name: "Browse Workshops" })).toHaveAttribute(
      "href",
      "#all-workshops",
    );
  },
};

const Gallery: Story = { args: { layout: "gallery" } };

const List: Story = { args: { layout: "list" } };

const Empty: Story = { args: { browseHref: undefined, entries: [] } };

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Gallery", Gallery],
    ["List", List],
    ["Empty", Empty],
  ]),
  name: "All variants",
};
