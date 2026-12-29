import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { VideoSection } from "./VideoSection";

const section = {
  id: "video-section",
  items: [
    sectionItem("reel", "Studio process reel", "A short look at proofing and binding.", {
      imageUrl: "/examples/blog-cover.svg",
      url: "https://www.youtube.com/watch?v=example1234",
    }),
  ],
  renderer: "cards",
  title: "From sketch to print",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: VideoSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Video Section",
} satisfies Meta<typeof VideoSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const FeaturedReel: Story = {
  args: {
    layout: "featured-reel",
    section: {
      ...section,
      items: [
        sectionItem("tides", "Tidal patterns", "A short, silent study of shifting water.", {
          imageUrl: "/artwork/motion/tides.png",
          url: "/artwork/motion/tides.webm",
        }),
      ],
      title: "Studies in motion",
    },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Featured Reel", FeaturedReel],
  ]),
  name: "All variants",
};
