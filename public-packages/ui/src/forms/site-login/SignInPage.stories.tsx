import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor, within } from "storybook/test";

import { StoryGallery } from "../../__mocks__/StoryGallery";
import { Dialog, DialogPanel, DialogTitle } from "../../overlays/dialog";
import { ThemeSettingsToggle } from "../../theme/controls/theme-settings-toggle";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { SiteLoginScreen } from "./SiteLoginScreen";

const meta = {
  args: {
    brandActions: <ThemeSettingsToggle />,
    googleAction: fn(async () => {}),
    routes: {
      backHref: "/",
      privacyHref: "/auth/privacy",
      sessionEndpoint: "#storybook-session",
      successPath: "/studio",
      termsHref: "/auth/terms",
    },
  },
  component: SiteLoginScreen,
  parameters: { layout: "fullscreen", pageCanvas: true },
  title: "UI/Forms/Site Login/Sign In Page",
} satisfies Meta<typeof SiteLoginScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const password = canvas.getByLabelText("Password");
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }));
    await expect(password).toHaveAttribute("type", "text");
    await userEvent.click(canvas.getByRole("button", { name: "Hide password" }));
    await expect(password).toHaveAttribute("type", "password");
  },
};

export const InDialog: Story = {
  args: { layout: "dialog" },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = within(await body.findByRole("dialog", { name: "Sign in" }));
    await waitFor(() => expect(dialog.getByLabelText("Email")).toBeVisible());
    await expect(dialog.queryByRole("complementary")).toBeNull();
    await expect(dialog.queryByRole("link", { name: /Back/ })).toBeNull();
  },
  render: (args) => (
    <Dialog defaultOpen>
      <DialogPanel aria-describedby={undefined} className="max-h-[calc(100dvh-2rem)]">
        <DialogTitle className="sr-only">Sign in</DialogTitle>
        <SiteLoginScreen {...args} />
      </DialogPanel>
    </Dialog>
  ),
};

export const SignInError: Story = { args: { errorCode: "google_failed" } };
export const PasswordOnly: Story = { args: { googleAction: undefined } };

export const StaticScopedPreview: Story = {
  parameters: { viewport: { defaultViewport: "desktop" } },
  play: async ({ canvasElement }) => {
    const preview = canvasElement.querySelector<HTMLElement>(".login-preview-cv");
    if (!preview) throw new Error("Missing sign-in preview artwork");
    const styles = getComputedStyle(preview);
    await expect(styles.animationDuration).toBe("0s");
    await expect(styles.animationDelay).toBe("0s");
  },
  render: (args) => (
    <ThemeScopeProvider appearance={{ animation: "none" }}>
      <SiteLoginScreen {...args} />
    </ThemeScopeProvider>
  ),
};

export const CustomCopy: Story = {
  args: {
    googleAction: undefined,
    labels: { password: "Account password" },
    legal: { terms: { title: "Membership terms" } },
    routes: {
      backHref: "/auctions",
      privacyHref: "/policies/privacy",
      sessionEndpoint: "/accounts/sign-in",
      successPath: "/account/bids",
      termsHref: "/policies/terms",
    },
    siteText: {
      backLabel: "Back to auctions",
      brand: "Auction House",
      description: "Sign in to follow auctions and review your bids.",
      eyebrow: "BIDDER ACCOUNT",
      submitLabel: "Sign in",
      titleLines: ["Welcome back to", "the auction room."],
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Account password")).toBeVisible();
    await expect(canvas.getByLabelText("Email")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Membership terms" })).toHaveAttribute(
      "href",
      "/policies/terms",
    );
    await expect(canvas.getByRole("link", { name: "Back to auctions" })).toHaveAttribute(
      "href",
      "/auctions",
    );
  },
};

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <StoryGallery
      stories={{ CustomCopy, Default, default: meta, PasswordOnly, SignInError }}
      wide
    />
  ),
};
