import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor, within } from "storybook/test";

import { LoginDialog } from "./LoginDialog";
import { LoginScreen } from "./LoginScreen";

const meta = {
  args: {
    authFailed: false,
    errorCode: undefined,
    googleAction: fn(async () => {}),
    routes: {
      backHref: "/",
      localTestEndpoint: undefined,
      privacyHref: "/auth/privacy",
      sessionEndpoint: "#storybook-session",
      successPath: "/studio",
      termsHref: "/auth/terms",
    },
  },
  component: LoginDialog,
  parameters: { layout: "fullscreen", pageCanvas: true },
  title: "App/Platform/Login/Login Dialog",
} satisfies Meta<typeof LoginDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = within(await body.findByRole("dialog"));
    await waitFor(() => expect(dialog.getByRole("link", { name: "Privacy Policy" })).toBeVisible());
    await userEvent.click(dialog.getByRole("button", { name: "Show password" }));
    await expect(dialog.getByLabelText("Password")).toHaveAttribute("type", "text");
  },
};

export const CallbackError: Story = { args: { authFailed: true } };
export const Standalone: Story = {
  render: (args) => <LoginScreen {...args} locale="en" />,
};
