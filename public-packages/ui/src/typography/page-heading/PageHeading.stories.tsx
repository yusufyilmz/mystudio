import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Button } from "../../actions/button";
import { PageHeading } from "./PageHeading";

const meta = {
  component: PageHeading,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Typography/Page Heading",
} satisfies Meta<typeof PageHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

const breadcrumb = "Workspace / Portfolio projects";
const heading = {
  description: "Manage and organize your projects in one place.",
  eyebrow: "WORKSPACE",
  title: "My projects",
};

const marketingEyebrow = "YOUR IDEAS, YOUR CORNER OF THE WEB";
export const Default: Story = {
  args: {
    actions: (
      <>
        <Button href="#create" size="landing">
          Create your website <span aria-hidden>↗</span>
        </Button>
        <Button href="#examples" size="landing" variant="link">
          Explore examples <span aria-hidden>→</span>
        </Button>
      </>
    ),
    heading: {
      description:
        "Keep your CV up to date, create a page for your work or your shop, and ask your assistant for help along the way. Publish when you’re ready.",
      eyebrow: marketingEyebrow,
      level: 1,
      title: "One studio.",
    },
    phrases: ["Your CV.", "Your Page.", "Your Assistant."],
  },
  decorators: [
    (Story) => (
      <div className="max-w-[610px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1 });
    await expect(title.closest("header")).toHaveAttribute("data-page-heading", "landing");
    await expect(getComputedStyle(title).fontWeight).toBe("550");
    const style = getComputedStyle(title);
    await expect(
      Number.parseFloat(style.lineHeight) / Number.parseFloat(style.fontSize),
    ).toBeCloseTo(1.02);
    const accent = title.querySelector("span");
    if (!accent) throw new Error("Missing typed accent");
    await expect(getComputedStyle(accent).backgroundImage).toContain("linear-gradient");
  },
};

export const StaticAccent: Story = {
  args: {
    heading: {
      accent: "that feels like you.",
      eyebrow: marketingEyebrow,
      title: "Make a space",
    },
  },
};

export const WithBreadcrumb: Story = {
  args: { breadcrumb, heading: { ...heading, level: 1 }, titleId: "projects-title" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveAttribute("id", "projects-title");
    await expect(canvas.getByText(breadcrumb)).toBeVisible();
  },
};

export const CustomContent: Story = {
  args: {
    actions: <Button variant="outline">Settings</Button>,
    breadcrumb,
    children: <p>Custom page content</p>,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("heading")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Settings" })).toBeVisible();
    await expect(canvas.getByText("Custom page content")).toBeVisible();
  },
};

/** Figma `textEffect`: the accent line, or the whole title without one. */
export const GradientText: Story = {
  args: { heading, textEffect: "gradient" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading")).toHaveAttribute("data-text-effect", "gradient");
  },
};

/** Figma `textEffect`: a highlight crosses the heading colour, then rests. */
export const GlintText: Story = {
  args: { heading, textEffect: "glint" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading")).toHaveAttribute("data-text-effect", "glint");
  },
};

export const AllVariants: Story = {
  render: () => (
    <VariantGallery
      variants={[
        ["Typed accent", <PageHeading {...Default.args} key="Default" />],
        ["Static accent", <PageHeading {...StaticAccent.args} key="StaticAccent" />],
        ["Breadcrumb", <PageHeading {...WithBreadcrumb.args} key="WithBreadcrumb" />],
        ["Gradient", <PageHeading {...GradientText.args} key="GradientText" />],
        ["Glint", <PageHeading {...GlintText.args} key="GlintText" />],
        ["Custom content", <PageHeading {...CustomContent.args} key="CustomContent" />],
      ]}
      wide
    />
  ),
};
