import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { CompositionLayout } from "./CompositionLayout";

const meta = {
  args: {
    aside: <p className="rounded-lg bg-muted p-md">Materials are included with every workshop.</p>,
    hero: <h2 className="text-3xl font-semibold">Spring workshops</h2>,
    layout: "split-scroll",
    main: [
      <article className="rounded-lg border border-border p-md" key="binding">
        <h3 className="font-semibold">Bookbinding</h3>
        <p>Fold and sew your own notebook.</p>
      </article>,
      <article className="rounded-lg border border-border p-md" key="linocut">
        <h3 className="font-semibold">Linocut</h3>
        <p>Carve and print a one-color design.</p>
      </article>,
    ],
  },
  component: CompositionLayout,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Composition/Composition Layout",
} satisfies Meta<typeof CompositionLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  decorators: [
    (Story) => (
      <div className="@container">
        <Story />
      </div>
    ),
  ],
};

const Flow: Story = { ...DefaultExample, args: { layout: "flow" } };

const Cover: Story = { ...DefaultExample, args: { layout: "cover" } };

const Gallery: Story = { ...DefaultExample, args: { layout: "gallery" } };

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Flow", Flow],
    ["Cover", Cover],
    ["Gallery", Gallery],
  ]),
  name: "All variants",
};
