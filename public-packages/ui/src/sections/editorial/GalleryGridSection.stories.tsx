import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { GalleryGridSection } from "./GalleryGridSection";

const section = {
  id: "gallery-grid-section",
  items: [
    sectionItem("orbit", "Orbit identity", "A two-color brand study.", {
      imageUrl: "/examples/orbit-brand.svg",
    }),
    sectionItem("form", "Form and counterform", "A study in cut-paper shapes.", {
      imageUrl: "/examples/form-study.svg",
    }),
    sectionItem("atlas", "Atlas interface", "A modular layout study.", {
      imageUrl: "/examples/atlas-interface.svg",
    }),
    sectionItem("signal", "Signal cover", "A cover study in overlapping shapes.", {
      imageUrl: "/examples/signal-cover.svg",
    }),
    sectionItem("journal", "Studio journal cover", "Artwork for a collection of workshop notes.", {
      imageUrl: "/examples/blog-cover.svg",
    }),
  ],
  options: { description: "Selected work from the last year." },
  renderer: "gallery",
  title: "Recent print studies",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: GalleryGridSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Gallery Grid Section",
} satisfies Meta<typeof GalleryGridSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /view orbit identity/i }));
    const page = within(canvasElement.ownerDocument.body);
    await waitFor(() => expect(page.getByRole("dialog", { name: "Orbit identity" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

const PhotographyMosaic: Story = {
  args: { editorialLayout: "photography-mosaic" },
};

const CollectionShowcase: Story = {
  args: {
    editorialLayout: "collection-showcase",
    section: {
      ...section,
      items: [
        ...section.items,
        sectionItem("services", "Workshop brochure", "Illustrations for the studio programme.", {
          imageUrl: "/examples/services-project.svg",
        }),
      ],
    },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Photography Mosaic", PhotographyMosaic],
    ["Collection Showcase", CollectionShowcase],
  ]),
  name: "All variants",
};
