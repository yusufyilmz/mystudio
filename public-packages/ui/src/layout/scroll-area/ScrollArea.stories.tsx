import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { ScrollArea } from "./ScrollArea";

const rows = [
  "Draft overview",
  "Project settings",
  "Publishing options",
  "Advanced settings",
  "Revision history",
  "Contact preferences",
  "Export archive",
];

const motionRows = rows.map((row, index) => (
  <div className="flex items-center gap-s border-b border-border px-md py-sm text-sm" key={row}>
    <span aria-hidden className="text-xs tabular-nums text-muted-foreground">
      0{index + 1}
    </span>
    {row}
  </div>
));

const variants = [
  ["Reveal", "reveal"],
  ["Sweep", "sweep"],
  ["Staggered", "staggered"],
  ["Parallax", "parallax"],
  ["Staggered sweep", ["staggered", "sweep"]],
] as const;

const meta = {
  args: {
    children: (
      <ul className="m-0 flex list-none flex-col gap-sm p-md text-sm text-foreground">
        {rows.map((row) => (
          <li key={row}>{row}</li>
        ))}
      </ul>
    ),
    className: "h-28 w-60",
    viewportLabel: "Page settings",
  },
  component: ScrollArea,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  title: "UI/Layout/Scroll Area",
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Unlabeled: Story = {
  args: { viewportLabel: undefined },
};

export const Reveal: Story = {
  args: { children: motionRows, scrollVariant: "reveal" },
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("region", { name: "Page settings" });
    const last = viewport.lastElementChild;
    await waitFor(() => expect(last).toHaveAttribute("data-seen", "false"));
    viewport.scrollTop = viewport.scrollHeight;
    await waitFor(() => expect(last).not.toHaveAttribute("data-seen"));
    viewport.scrollTop = 0;
  },
};

export const Sweep: Story = { args: { children: motionRows, scrollVariant: "sweep" } };
export const Staggered: Story = { args: { children: motionRows, scrollVariant: "staggered" } };
export const Parallax: Story = {
  args: { children: motionRows, scrollVariant: "parallax" },
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("region", { name: "Page settings" });
    const first = viewport.firstElementChild as HTMLElement;
    viewport.scrollTop = 60;
    await waitFor(() =>
      expect(Number(first.style.getPropertyValue("--scroll-top"))).toBeGreaterThan(0),
    );
    viewport.scrollTop = 0;
  },
};
export const StaggeredSweep: Story = {
  args: { children: motionRows, scrollVariant: ["staggered", "sweep"] },
};

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <VariantGallery
      variants={[
        ["Named region", <ScrollArea key="Named region" {...args} className="h-28 w-full" />],
        [
          "Without a region name",
          <ScrollArea
            key="Without a region name"
            {...args}
            className="h-28 w-full"
            viewportLabel={undefined}
          />,
        ],
        ...variants.map(
          ([name, variant]) =>
            [
              name,
              <ScrollArea
                {...args}
                className="h-28 w-full"
                key={name}
                scrollVariant={variant}
                viewportLabel={name}
              >
                {motionRows}
              </ScrollArea>,
            ] as const,
        ),
      ]}
    />
  ),
};
