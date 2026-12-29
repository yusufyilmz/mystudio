import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { CompositionFrame } from "./CompositionFrame";

function workshopContent(anchor: string) {
  return {
    children: <p id={anchor}>Make a hand-sewn notebook in our next Saturday workshop.</p>,
    navigation: [
      { href: "#studio", id: "studio", label: "Studio" },
      { href: `#${anchor}`, id: "workshops", label: "Workshops" },
    ],
  };
}

const meta = {
  args: {
    ...workshopContent("workshops"),
    footer: "Independent print and binding in Bristol.",
    home: "#studio",
    pageId: "workshops",
    siteTitle: "Paper House",
    title: "Studio workshops",
  },
  component: CompositionFrame,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  title: "UI/Sections/Composition/Composition Frame",
} satisfies Meta<typeof CompositionFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: /skip.*content/i });
    await expect(skip).toHaveFocus();
    const heading = canvas.getByRole("heading", { name: "Studio workshops" });
    await expect(skip).toHaveAttribute("href", `#${heading.parentElement?.id}`);
  },
};

const Embedded: Story = { args: { ...workshopContent("embedded-workshops"), embedded: true } };

const CompactHeader: Story = {
  args: {
    ...workshopContent("compact-workshops"),
    grouped: { body: <p>Spring programme</p>, header: "compact", heroHeading: false },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Embedded", Embedded],
    ["Compact Header", CompactHeader],
  ]),
  name: "All variants",
  parameters: { layout: "padded" },
};
