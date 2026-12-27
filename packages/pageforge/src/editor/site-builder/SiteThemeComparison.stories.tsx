import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";

import { type SaveSiteTheme, SiteThemeComparison } from "./SiteThemeComparison";

const initial = { brand: "burgundy", mode: "light", theme: "winter" } as const;
const meta = {
  args: {
    initial,
    save: fn<SaveSiteTheme>(async () => "saved" as const),
    theme: initial,
    write: fn(),
  },
  component: SiteThemeComparison,
  title: "PageForge/Site Builder/Site Theme Comparison",
} satisfies Meta<typeof SiteThemeComparison>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Preview: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Compare site themes" }));
    await userEvent.click(await screen.findByRole("button", { name: "Canopy" }));
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    const phone = screen.getByRole("button", { name: "Phone" });
    await userEvent.click(phone);
    await expect(phone).toHaveAttribute("aria-pressed", "true");
    await expect(screen.queryByRole("group", { name: "Canvas zoom" })).toBeNull();
    const preview = screen.getByRole("group", { name: "Forma preview" });
    await expect(preview).toHaveAttribute("data-device", "phone");
    await expect(preview).toHaveAttribute("data-theme", "canopy");
    await expect(args.save).not.toHaveBeenCalled();
  },
};

export const ApplyToDraft: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Compare site themes" }));
    await userEvent.click(await screen.findByRole("button", { name: "Riviera" }));
    await userEvent.click(screen.getByRole("button", { name: "Apply to draft" }));
    await expect(await canvas.findByText("Site theme saved to draft.")).toBeVisible();
    await expect(args.write).toHaveBeenCalledWith({ ...initial, theme: "riviera" });
  },
};

export const CompetingSave: Story = {
  args: { save: fn<SaveSiteTheme>(async () => "stale" as const) },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Compare site themes" }));
    await userEvent.click(await screen.findByRole("button", { name: "Kiln" }));
    await userEvent.click(screen.getByRole("button", { name: "Apply to draft" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeVisible());
    await expect(args.write).not.toHaveBeenCalled();
  },
};
