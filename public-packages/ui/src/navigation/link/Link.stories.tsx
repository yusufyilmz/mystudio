import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mail } from "lucide-react";
import { expect } from "storybook/test";

import { HoverPrefetchLink, Link, PreloadLink, RouterLink } from "./index";

const meta = {
  args: { children: "Open Studio", href: "/studio", prefetch: false },
  component: Link,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Navigation/Link",
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "Open Studio" });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute("href", "/studio");
  },
  render: (args) => (
    <p className="text-sm">
      <Link {...args} /> to edit your published profile.
    </p>
  ),
};

export const WithIcon: Story = {
  args: { children: "Email support", href: "mailto:hello@example.com", icon: Mail },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Email support" });
    await expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
};

export const External: Story = {
  args: {
    children: "Next.js documentation",
    href: "https://nextjs.org/docs",
    showExternalIcon: true,
    target: "_blank",
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Next.js documentation" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
};

export const Variants: Story = {
  play: async ({ canvas, userEvent }) => {
    const plain = canvas.getByRole("link", { name: "Jump to details" });
    for (const link of canvas.getAllByRole("link")) {
      const style = getComputedStyle(link);
      await expect(style.textDecorationLine).toBe("none");
      await expect(style.backgroundImage).toContain("linear-gradient(to right");
      await expect(style.backgroundSize).toBe(link === plain ? "0% 2px" : "100% 2px");
    }
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(plain).toHaveFocus();
    await expect(getComputedStyle(plain).outlineStyle).toBe("solid");
    plain.blur();
  },
  render: () => (
    <div className="grid justify-items-start gap-md text-sm">
      <Link href="/studio" prefetch={false}>
        Open Studio
      </Link>
      <Link href="mailto:hello@example.com" variant="muted">
        Email support
      </Link>
      <Link href="#link-preview-details" variant="plain">
        Jump to details
      </Link>
      <p className="text-muted-foreground" id="link-preview-details">
        Pages are saved as drafts until you publish them.
      </p>
    </div>
  ),
};

export const Navigation: Story = {
  render: () => (
    <nav className="grid gap-md">
      <RouterLink href="/studio">Studio</RouterLink>
      <PreloadLink href="/studio/account">Account</PreloadLink>
      <HoverPrefetchLink href="/studio/sites">Sites</HoverPrefetchLink>
    </nav>
  ),
};
