import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { PageFrame } from "@mystudio/ui/page-shell";

import { pageProfile } from "@/lib/pageforge/portfolios/public/__mocks__/page-profile";
import type { PortfolioActions } from "@/providers/portfolios/portfolio-actions-context";

import { ManagedWorkspace } from "./ManagedWorkspace";

const unavailable = async () => ({
  error: "This action is unavailable in the story.",
  ok: false as const,
  status: 503,
});
const portfolioActions: PortfolioActions = {
  cvImport: { extract: unavailable, status: unavailable },
  google: { importProfile: unavailable, setup: unavailable },
  history: { list: unavailable, read: unavailable },
  profile: { knowledge: unavailable, save: unavailable },
  publication: { change: unavailable, load: unavailable },
  schedule: { change: unavailable, load: unavailable },
};

const meta = {
  args: {
    id: "00000000-0000-4000-8000-000000000001",
    initial: {
      profile: pageProfile,
      revision: 3,
      updatedAt: "2026-12-29T00:00:00Z",
      username: "alex-morgan",
    },
    portfolioActions,
    transferAction: fn(async () => ({ ok: true as const })),
  },
  component: ManagedWorkspace,
  decorators: [
    (Story) => (
      <PageFrame header={<header>Studio</header>}>
        <Story />
      </PageFrame>
    ),
  ],
  parameters: { pageCanvas: true },
  title: "PageForge/Portfolios/Managed Portfolios/Managed Workspace",
} satisfies Meta<typeof ManagedWorkspace>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Managed portfolios/ })).toHaveAttribute(
      "href",
      "/studio/portfolios",
    );
    await expect(canvas.getByRole("heading", { name: "Edit your portfolio" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Transfer to the owner" })).toBeVisible();
  },
};

export const Narrow: Story = {
  globals: { viewport: { isRotated: false, value: "phone" } },
};
