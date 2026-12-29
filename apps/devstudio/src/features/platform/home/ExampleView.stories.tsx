import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { ExampleView } from "./ExampleView";

const meta = {
  args: {
    children: (
      <section className="p-xl">
        <h1>Mae Rivera</h1>
        <p>Product designer</p>
      </section>
    ),
    locale: "en",
    profile: {
      appearance: { accent: "emerald", defaultTheme: "light", theme: "paper" },
      cvUrl: "/portfolios/examples/mae-rivera/cv.pdf",
    },
  },
  component: ExampleView,
  parameters: { layout: "fullscreen" },
  title: "App/Platform/Home/Example View",
} satisfies Meta<typeof ExampleView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Turkish: Story = {
  args: { locale: "tr" },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    const notice = canvas.getByRole("complementary", { name: "Örnek portföy" });
    await expect(within(notice).getByRole("link", { name: /Tüm örnekler/ })).toHaveAttribute(
      "href",
      "/tr#examples",
    );
    await expect(within(notice).getByRole("link", { name: "Örnek CV'yi indir" })).toHaveAttribute(
      "href",
      "/portfolios/examples/mae-rivera/cv.pdf",
    );
    const preview = canvas.getByRole("heading", { level: 1 }).closest("[data-keep-skip-link]");
    await expect(preview).toHaveAttribute("data-portfolio-theme", "paper");
  },
};
