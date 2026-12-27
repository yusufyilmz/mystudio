import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { TrelloBoard, TrelloCard, TrelloList } from "../../types";
import { TrelloCardDialog } from "./TrelloCardDialog";

const prefetch = vi.hoisted(() => vi.fn());
vi.mock(import("next/link"), async (importOriginal) => {
  const original = await importOriginal<typeof import("next/link")>();
  return {
    ...original,
    default: (props: React.ComponentProps<typeof original.default>) => {
      prefetch(props.href, props.prefetch);
      return <original.default {...props} />;
    },
  } as any;
});
const replace = vi.hoisted(() => vi.fn());
vi.mock(import("next/navigation"), () => ({ useRouter: () => ({ replace }) }) as any);

import { TrelloBoardWorkspace } from "./TrelloBoardWorkspace";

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

describe("Trello workspace", () => {
  afterEach(cleanup);

  it("renders a linked card with comments and sends edited details", async () => {
    const action = vi.fn().mockResolvedValue({ ok: true });
    const readComments = vi.fn().mockResolvedValue({
      comments: [
        { date: "", id: "comment", memberCreator: { fullName: "Alex" }, text: "Ready for review" },
      ],
    });
    render(
      <TrelloCardDialog
        action={action}
        card={card}
        closeHref="/board"
        comments={await readComments()}
        lists={lists}
        reload={readComments}
      />,
    );
    expect(await screen.findByText("Ready for review")).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Move to list" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Publish release notes" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/board"));
    expect(action).toHaveBeenCalledWith({
      cardId: card.id,
      desc: "",
      name: "Publish release notes",
      type: "editCard",
    });
  });

  it("disables prefetch for every visible card", () => {
    const cards = [card, { ...card, id: "second", name: "Second" }];
    render(
      <TrelloBoardWorkspace
        action={vi.fn()}
        board={board}
        cards={cards}
        cardsHref="/board/cards"
        lists={lists}
      />,
    );
    for (const { id } of cards) expect(prefetch).toHaveBeenCalledWith(`/board/cards/${id}`, false);
  });

  it("moves the dragged card to the destination column", async () => {
    const action = vi.fn().mockResolvedValue({ ok: true });
    render(
      <TrelloBoardWorkspace
        action={action}
        board={board}
        cards={[card]}
        cardsHref="/board/cards"
        lists={lists}
      />,
    );
    expect(screen.getByRole("link", { name: card.name }).getAttribute("href")).toBe(
      "/board/cards/card",
    );
    fireEvent.drop(screen.getByRole("heading", { name: "Done" }), {
      dataTransfer: { getData: () => card.id },
    });
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith({ cardId: card.id, listId: "done", type: "moveCard" }),
    );
  });
});
