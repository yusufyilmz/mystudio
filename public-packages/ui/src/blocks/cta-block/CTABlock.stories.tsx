import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRight } from "lucide-react";
import { expect } from "storybook/test";

import { Button } from "../../actions/button";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { CTABlock, type CTABlockProps } from "./CTABlock";

const actions = (
  <>
    <Button>Send a project brief</Button>
    <Button endIcon={<ArrowUpRight aria-hidden="true" />} variant="link">
      See recent work
    </Button>
  </>
);

const meta = {
  args: {
    actions,
    description: "Tell me what you're working on and we'll find the next step.",
    eyebrow: "Next step",
    headingId: "cta-heading",
    note: "Replies within two working days",
    title: "Have a project in mind?",
  },
  component: CTABlock,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Blocks/CTA Block",
} satisfies Meta<typeof CTABlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "Have a project in mind?" })).toBeVisible();
    const primary = canvas
      .getByRole("button", { name: "Send a project brief" })
      .getBoundingClientRect();
    const link = canvas.getByRole("button", { name: "See recent work" }).getBoundingClientRect();
    await expect(link.height).toBe(primary.height);
    if (link.left >= primary.right) {
      await expect(link.top).toBe(primary.top);
    }
  },
};

export const Landing: Story = {
  args: {
    actions: (
      <>
        <Button effect="aurora" hoverEffect="sweep" href="#project-brief" variant="secondary">
          Send a project brief
        </Button>
        <button className="text-sm font-semibold underline underline-offset-8" type="button">
          See recent work
        </button>
      </>
    ),
    className: "font-serif",
    variant: "landing",
  },
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Have a project in mind?" });
    const link = canvas.getByRole("link", { name: "Send a project brief" });
    const button = canvas.getByRole("button", { name: "See recent work" });
    const linkStyle = getComputedStyle(link);
    await expect(link).toHaveStyle({
      backgroundColor: linkStyle.getPropertyValue("--secondary"),
      color: linkStyle.getPropertyValue("--secondary-foreground"),
    });
    await expect(button).toHaveStyle({ color: getComputedStyle(region).color });
    await expect(getComputedStyle(button).fontFamily).toBe(linkStyle.fontFamily);
    await expect(getComputedStyle(button).fontFamily).not.toBe(getComputedStyle(region).fontFamily);
  },
  render: (args) => (
    <ThemeScopeProvider mode="dark" theme="royal-indigo">
      <CTABlock {...args} />
    </ThemeScopeProvider>
  ),
};

export const Compact: Story = {
  args: { layout: "compact" },
  render: (args) => (
    <div className="max-w-sm">
      <CTABlock {...args} />
    </div>
  ),
};

export const WithEntrance: Story = { args: { entrance: true } };

export const LandingCompact: Story = {
  args: { layout: "compact", variant: "landing" },
  render: (args) => (
    <div className="max-w-md">
      <CTABlock {...args} />
    </div>
  ),
};

function Board({ mode, ...args }: CTABlockProps & { mode: string }) {
  const id = `cta-${mode}`;
  return (
    <div className="grid gap-lg">
      <CTABlock
        {...args}
        headingId={`${id}-standard`}
        title={`Have a project in mind? (${mode})`}
      />
      <CTABlock
        {...args}
        headingId={`${id}-landing`}
        title={`Let's build what's next (${mode})`}
        variant="landing"
      />
      <div className="grid gap-lg sm:grid-cols-2">
        <CTABlock
          {...args}
          headingId={`${id}-compact`}
          layout="compact"
          title={`Start a project (${mode})`}
        />
        <CTABlock
          {...args}
          headingId={`${id}-landing-compact`}
          layout="compact"
          title={`Say hello (${mode})`}
          variant="landing"
        />
      </div>
    </div>
  );
}

/** Standard, landing and both compact layouts in Light and Dark, as on the Figma board. */
export const AllVariants: Story = {
  render: (args) => (
    <div className="grid gap-xl">
      <ThemeScopeProvider className="rounded-xl bg-background p-md" mode="light">
        <Board {...args} mode="Light" />
      </ThemeScopeProvider>
      <ThemeScopeProvider className="rounded-xl bg-background p-md" mode="dark">
        <Board {...args} mode="Dark" />
      </ThemeScopeProvider>
    </div>
  ),
};
