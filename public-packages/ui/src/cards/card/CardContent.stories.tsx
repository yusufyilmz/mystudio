import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { cardStoryImages } from "../story-images";
import { Card } from "./Card";
import { CardContent } from "./CardContent";

const media = (
  // biome-ignore lint/performance/noImgElement: stories use inline artwork.
  <img alt="" className="size-full object-cover" src={cardStoryImages.evening} />
);

const hoverMedia = (
  // biome-ignore lint/performance/noImgElement: stories use inline artwork.
  <img alt="" className="size-full object-cover" src={cardStoryImages.morning} />
);

const fieldTitle = "Field notes";
const meta = {
  args: {
    author: { name: "Mina Chen", subtitle: "Designer" },
    description: "Findings from a week of research.",
    media,
    metadata: "5 min read",
    title: fieldTitle,
  },
  component: CardContent,
  decorators: [
    (Story, { id }) => (
      <div className={id.endsWith("--all-variants") ? "w-full" : "max-w-md"}>
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Cards/Card/Card Content",
} satisfies Meta<typeof CardContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Stacked: Story = { args: { layout: "stacked", media: undefined } };
export const StackedWithMedia: Story = { args: { layout: "stacked" } };
export const Embedded: Story = {
  args: { embedded: true },
  render: (args) => (
    <Card className="gap-md p-md" layout="custom">
      <CardContent {...args} />
    </Card>
  ),
};
export const Split: Story = { args: { layout: "split" } };
export const OverlayLightScrim: Story = {
  args: { layout: "overlay", overlay: "light", tone: "media" },
};
export const OverlayHeavyScrim: Story = {
  args: { layout: "overlay", overlay: "heavy", tone: "media" },
};
export const OverlayGradientScrim: Story = {
  args: { layout: "overlay", overlay: "gradient", tone: "media" },
};
export const HoverMedia: Story = {
  args: { hoverMedia, href: "#field-notes", layout: "overlay", overlay: "gradient", tone: "media" },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const link = canvas.getByRole("link", { name: fieldTitle });
    const alternate = canvasElement.querySelector('[data-slot="card-content-hover-media"]');
    if (!alternate) throw new Error("Missing alternate media");
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(alternate).opacity).toBe("1"));
    await userEvent.tab();
    await waitFor(() => expect(getComputedStyle(alternate).opacity).toBe("0"));
  },
};

export const SolidTreatment: Story = { args: { layout: "stacked", treatment: "solid" } };
export const Minimal: Story = { args: { layout: "stacked", size: "sm", treatment: "minimal" } };
export const ExtraLarge: Story = { args: { size: "xl" } };

export const LayoutsAndSizes: Story = {
  render: (args) => (
    <div className="grid gap-md">
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <div className="grid gap-md" key={size}>
          <CardContent {...args} layout="stacked" media={undefined} size={size} />
          <CardContent {...args} layout="split" size={size} />
          <CardContent {...args} layout="overlay" overlay="gradient" size={size} tone="media" />
        </div>
      ))}
    </div>
  ),
};

export const AllVariants: Story = {
  render: (args) => (
    <VariantGallery
      variants={[
        [
          "Stacked, without media",
          <CardContent key="Stacked, without media" {...args} layout="stacked" media={undefined} />,
        ],
        [
          "Stacked, with media",
          <CardContent key="Stacked, with media" {...args} layout="stacked" />,
        ],
        ["Hover media", <CardContent key="Hover media" {...args} {...HoverMedia.args} />],
        [
          "Embedded",
          <Card className="gap-md p-md" key="Embedded" layout="custom">
            <CardContent {...args} embedded />
          </Card>,
        ],
        ["Split", <CardContent key="Split" {...args} layout="split" />],
        ...(["none", "light", "medium", "heavy", "gradient"] as const).map(
          (overlay) =>
            [
              `Overlay · ${overlay}`,
              <CardContent
                key={`Overlay · ${overlay}`}
                {...args}
                layout="overlay"
                overlay={overlay}
                tone="media"
              />,
            ] as const,
        ),
        ...(["sm", "md", "lg", "xl"] as const).map(
          (size) =>
            [
              `Size · ${size}`,
              <CardContent key={`Size · ${size}`} {...args} layout="stacked" size={size} />,
            ] as const,
        ),
        ...(["default-empty", "default-media", "solid", "gradient", "minimal"] as const).map(
          (treatment) =>
            [
              `Treatment · ${treatment}`,
              <CardContent
                key={`Treatment · ${treatment}`}
                {...args}
                layout="stacked"
                media={treatment === "default-empty" ? undefined : args.media}
                treatment={treatment}
              />,
            ] as const,
        ),
      ]}
    />
  ),
};
