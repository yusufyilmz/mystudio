import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { HomePage } from "@/features/platform/home/HomePage";

const meta = {
  args: {
    action: { href: "/login", label: "Create your portfolio", signedIn: false },
    createHref: "/studio/sites/new",
  },
  component: HomePage,
  decorators: [(Story) => <Story />],
  parameters: { layout: "fullscreen", pageCanvas: true },
  title: "App/Platform/Home/Home Page",
} satisfies Meta<typeof HomePage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Visitor: Story = {
  play: async ({ canvas }) => {
    const examples = canvas.getByRole("region", { name: /Different ideas/ });
    examples.scrollIntoView();
    const carousel = examples.querySelector('[data-slot="carousel"]');
    await expect(carousel?.getBoundingClientRect().width).toBeGreaterThan(examples.clientWidth);
  },
};
export const PageForgeUnavailable: Story = { args: { createHref: undefined } };
export const Turkish: Story = { args: { locale: "tr" } };
export const SignedIn: Story = {
  args: { action: { href: "/studio", label: "Open your studio", signedIn: true } },
};

export const SearchedLibrary: Story = {
  args: { libraryQuery: "timeline" },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const field = await canvas.findByRole("searchbox", {}, { timeout: 10000 });
    await expect(field).toHaveValue("timeline");
    await userEvent.click(canvas.getByRole("radio", { name: "magenta" }));
    const preview = canvasElement.querySelector("#section-library .themed-frame-flat");
    await expect(preview).toHaveAttribute("data-preview-accent", "magenta");
    await userEvent.click(canvas.getByRole("radio", { name: "cyan" }));
  },
};
