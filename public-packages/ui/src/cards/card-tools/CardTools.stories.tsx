import type { Meta, StoryObj } from "@storybook/react-vite";
import { Braces, Database, Layers, Terminal, Workflow } from "lucide-react";
import { expect } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { CardTools } from "./CardTools";

const tools = [
  { icon: <Terminal className="size-4.5" />, label: "Terminal" },
  { icon: <Braces className="size-4.5" />, label: "Code" },
  { icon: <Layers className="size-4.5" />, label: "Layers" },
  { href: "#workflow", icon: <Workflow className="size-4.5" />, label: "Workflow" },
  { icon: <Database className="size-4.5" />, label: "Database" },
];

const meta = {
  args: {
    description: "Icons lift on hover.",
    title: "Toolkit",
    tools,
  },
  component: CardTools,
  decorators: [
    (Story, { id }) => (
      <div className={id.endsWith("--all-variants") ? "w-full" : "max-w-sm"}>
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Cards/Card Tools",
} satisfies Meta<typeof CardTools>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rest: Story = {
  args: { state: "rest" },
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "Workflow" });
    const icon = link.querySelector("[aria-hidden]");
    if (!icon) throw new Error("Missing tool icon");
    const tiles = canvas.getAllByRole("listitem");
    if (!tiles[0] || !tiles[1]) throw new Error("Missing tool tiles");
    await expect(getComputedStyle(tiles[0]).animationName).toBe("none");
    // Only the browser runner can move a real pointer to trigger CSS :hover.
    if (process.env.NODE_ENV === "test") {
      const card = canvas.getByRole("article");
      const { userEvent: pointer } = await import("vitest/browser");
      await pointer.hover(card);
      await expect(card.matches(":hover")).toBe(true);
      if (
        window.matchMedia(
          "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        ).matches
      ) {
        await expect(getComputedStyle(tiles[0]).animationName).toBe("motion-tool-wave");
        await expect(getComputedStyle(tiles[1]).animationDelay).toBe("0.1s");
      }
      await pointer.unhover(card);
      await expect(getComputedStyle(tiles[0]).animationName).toBe("none");
    }
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(tiles[0]).animationName).toBe("none");
    await Promise.all(icon.getAnimations().map((animation) => animation.finished));
    await expect(getComputedStyle(link).translate).toBe("none");
    if (getComputedStyle(icon).getPropertyValue("--motion-scale").trim() !== "0") {
      await expect(getComputedStyle(icon).translate).toContain("-4px");
    }
  },
};
export const Hover: Story = { args: { state: "hover" } };

export const AllVariants: Story = {
  render: (args) => (
    <VariantGallery
      variants={[
        ["Rest", <CardTools key="Rest" {...args} state="rest" />],
        ["Hover", <CardTools key="Hover" {...args} state="hover" />],
      ]}
    />
  ),
};
