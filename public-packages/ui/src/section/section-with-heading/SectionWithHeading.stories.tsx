import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { StoryGallery } from "../../__mocks__/StoryGallery";
import { research } from "../SectionViews.fixtures";
import { SectionWithHeading } from "./SectionWithHeading";

const meta = {
  args: {
    children: <p>Readers can reserve a book from the library catalogue.</p>,
    headingProps: { eyebrow: "Case studies", title: "Library research" },
    id: "research",
  },
  component: SectionWithHeading,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Section/Section With Heading",
} satisfies Meta<typeof SectionWithHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sticky: Story = {
  args: {
    children: (
      <div className="grid gap-md">
        {research.items.map(({ content, id, title }) => (
          <article className="min-h-36 rounded-lg bg-muted p-md" key={id}>
            <h3 className="mb-s font-semibold">{title}</h3>
            <p>{content}</p>
          </article>
        ))}
      </div>
    ),
    headingProps: { eyebrow: "Case studies", sticky: true, title: research.label },
    surface: "card",
    width: "reading",
  },
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("region").parentElement;
    if (!viewport) throw new Error("Missing scroll container");
    const title = canvas.getByRole("heading", { level: 2 });
    const first = canvas.getByRole("heading", { name: "Interviews" });
    const start = first.getBoundingClientRect().top;
    viewport.scrollTop = 80;
    const top = title.getBoundingClientRect().top;
    viewport.scrollTop = 160;
    await expect(first.getBoundingClientRect().top).toBeLessThan(start - 80);
    await expect(top - title.getBoundingClientRect().top).toBeCloseTo(
      matchMedia("(min-width: 48rem)").matches ? 0 : 80,
    );
    viewport.scrollTop = 0;
  },
  render: (args) => (
    <div className="h-96 overflow-y-auto">
      <SectionWithHeading {...args} />
    </div>
  ),
};

export const WithSeparator: Story = { args: { separator: true } };

export const WithoutSeparator: Story = { args: { separator: false } };

export const ReadingCard: Story = {
  args: {
    backgroundEffect: "glow",
    headingProps: {
      description: "How a neighbourhood library makes books easier to find.",
      layout: "responsive",
      size: "lg",
      title: "Finding a book",
    },
    surface: "card",
    width: "reading",
  },
};

export const AllVariants: Story = {
  render: () => (
    <StoryGallery
      stories={{ default: meta, ReadingCard, Sticky, WithoutSeparator, WithSeparator }}
      wide
    />
  ),
};
