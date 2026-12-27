import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, within } from "storybook/test";

import { TrelloBoardWorkspace } from "./TrelloBoardWorkspace";

const meta = {
  args: {
    action: async () => ({ error: "Unable to save this board.", ok: false }),
    board: {
      closed: false,
      dateLastActivity: "2026-01-02",
      desc: "Plan the next release",
      id: "release",
      name: "Release notes",
      prefs: { backgroundColor: "", permissionLevel: "private" },
      url: "",
    },
    cards: [],
    cardsHref: "/studio/trello/boards/release/cards",
    lists: [],
  },
  component: TrelloBoardWorkspace,
  title: "Trello/Pages/Trello Board Workspace",
} satisfies Meta<typeof TrelloBoardWorkspace>;
export default meta;
type Story = StoryObj<typeof meta>;

export const EditFailed: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit board" }));
    const dialog = within(await screen.findByRole("dialog"));
    await userEvent.click(dialog.getByRole("button", { name: "Save changes" }));
    await expect(await dialog.findByRole("alert")).toHaveTextContent("Unable to save this board.");
  },
};
