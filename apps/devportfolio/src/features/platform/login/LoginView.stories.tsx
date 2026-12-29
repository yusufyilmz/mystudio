import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { LoginView } from "./LoginView";

const routes = {
  backHref: "/",
  privacyHref: "https://studio.example.test/auth/privacy",
  sessionEndpoint: "/auth/session",
  successPath: "/start?layout=designer",
  termsHref: "https://studio.example.test/auth/terms",
};
const meta = {
  args: {
    configured: true,
    googleAction: "/auth/google?layout=designer",
    locale: "en",
    routes,
  },
  component: LoginView,
  parameters: { layout: "fullscreen" },
  title: "Devportfolio/Platform/Login/Login View",
} satisfies Meta<typeof LoginView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const TurkishUnavailable: Story = {
  args: {
    configured: false,
    googleAction: undefined,
    locale: "tr",
    routes: { ...routes, backHref: "/tr" },
  },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Giriş henüz yapılandırılmadı.")).toBeVisible();
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  },
};
