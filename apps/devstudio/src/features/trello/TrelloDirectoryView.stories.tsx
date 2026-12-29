import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { TrelloBoardDirectory } from "@internal/trello/pages";

import { TrelloDirectoryView } from "./TrelloDirectoryView";
import { TrelloLoadError, TrelloLoading } from "./TrelloStates";

const meta = {
  args: { boards: null, locale: "en" },
  component: TrelloDirectoryView,
  title: "App/Trello/Trello Directory View",
} satisfies Meta<typeof TrelloDirectoryView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Disconnected: Story = {
  args: { locale: "tr" },
  globals: { viewport: { isRotated: false, value: "phone" } },
};

export const Empty: Story = {
  args: { boards: <TrelloBoardDirectory boards={[]} createHref="/studio/trello/new" /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "No open boards" })).toBeVisible();
  },
};

export const Pending: Story = {
  args: {
    boards: (
      <TrelloLoading layout="panel" title={getMessages("en").studio.trelloPages.directoryLoading} />
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading Trello boards…");
    await expect(canvas.getByRole("link", { name: "Create board" })).toBeVisible();
  },
};

export const Failed: Story = {
  args: {
    boards: (
      <TrelloLoadError
        description={getMessages("en").studio.trelloPages.directoryLoadHelp}
        layout="panel"
        locale="en"
        retryHref="/studio/trello"
        title={getMessages("en").studio.trelloPages.directoryLoadError}
      />
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Could not load Trello boards");
    await expect(canvas.getByRole("link", { name: "Create board" })).toBeVisible();
  },
};
