import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { PageRow } from "./PageRow";

const intro = (
  <h2 className="text-xl font-semibold" key="title">
    Open studio
  </h2>
);
const details = <p key="details">Visit the workshop on Saturday to see the new collection.</p>;
const meta = {
  args: { slots: [intro, details] },
  component: PageRow,
  decorators: [
    (Story) => (
      <div className="@container">
        <Story />
      </div>
    ),
  ],
  title: "UI/Sections/Preview/Page Row",
} satisfies Meta<typeof PageRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const Contained: Story = {};
const Reading: Story = {
  args: { slots: [details], surface: "muted", width: "reading" },
};
const PinnedSplit: Story = {
  args: {
    gap: "roomy",
    leftPercent: 35,
    pinnedIndex: 0,
    slots: [
      intro,
      <div className="min-h-[130svh]" key="events">
        {details}
      </div>,
    ],
    surface: "gradient",
    width: "bleed",
  },
};

const OversizedRightColumn: Story = {
  args: {
    leftPercent: 65,
    pinnedIndex: 1,
    slots: [
      <div className="min-h-[170svh]" key="events">
        {details}
      </div>,
      <div className="flex min-h-[110svh] flex-col justify-between" key="programme">
        {intro}
        <a href="#programme">View the full programme</a>
      </div>,
    ],
  },
};

const VideoWithReadingColumn: Story = {
  args: {
    backgroundMotion: {
      crop: "cover",
      labels: {
        pauseBackgroundMotion: "Pause background",
        playBackgroundMotion: "Play background",
      },
      overlay: "soft",
      position: "top",
      src: "/artwork/motion/tides.webm",
    },
    backgroundUrl: "/artwork/motion/tides.png",
    minHeight: "half",
    slots: [
      <div className="grid gap-md py-xl" key="copy">
        {intro}
        {details}
        <a className="w-fit underline" href="#visit">
          Plan a visit
        </a>
      </div>,
    ],
    width: "reading",
  },
};

const VideoWithSplitColumns: Story = {
  args: {
    ...VideoWithReadingColumn.args,
    leftPercent: 35,
    slots: [intro, details],
    tools: (
      <span
        aria-hidden
        className="absolute inset-y-0 right-0 col-start-1 col-end-2 hidden w-1 bg-primary @3xl:block"
      />
    ),
    width: "contained",
  },
};

export const AllVariants: Story = {
  ...SectionStoryGallery(meta, [
    ["Contained", Contained],
    ["Reading", Reading],
    ["Pinned Split", PinnedSplit],
    ["Oversized Right Column", OversizedRightColumn],
    ["Video With Reading Column", VideoWithReadingColumn],
    ["Video With Split Columns", VideoWithSplitColumns],
  ]),
};
