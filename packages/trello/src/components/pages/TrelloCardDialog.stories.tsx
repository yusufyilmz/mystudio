import type { Meta, StoryObj } from "@storybook/react-vite";

import type { TrelloBoard, TrelloCard, TrelloList } from "../../types";
import { TrelloCardDialog } from "./TrelloCardDialog";

const board: TrelloBoard = {
  closed: false,
  dateLastActivity: "",
  desc: "",
  id: "board",
  name: "Release",
  prefs: { backgroundColor: "", permissionLevel: "private" },
  url: "",
};
const lists: TrelloList[] = [
  { closed: false, id: "todo", idBoard: board.id, name: "To do", pos: 1 },
  { closed: false, id: "done", idBoard: board.id, name: "Done", pos: 2 },
];
const card: TrelloCard = {
  attachments: [],
  checklists: [],
  closed: false,
  dateLastActivity: "",
  desc: "",
  dueComplete: false,
  id: "card",
  idBoard: board.id,
  idList: "todo",
  labels: [],
  members: [],
  name: "Write release notes",
  pos: 1,
  shortUrl: "",
  url: "",
};

const meta = {
  args: {
    action: async () => ({ ok: true }),
    card,
    closeHref: "/studio/trello/boards/board",
    comments: { comments: [] },
    lists,
    reload: async () => ({ comments: [] }),
  },
  component: TrelloCardDialog,
  title: "Trello/Pages/Trello Card Dialog",
} satisfies Meta<typeof TrelloCardDialog>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
export const Retry: StoryObj<typeof meta> = {
  args: { comments: { error: "Could not load comments." } },
};
