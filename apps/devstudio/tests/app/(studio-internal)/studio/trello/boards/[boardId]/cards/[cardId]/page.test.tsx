// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import LoadingCard from "@/app/(studio-internal)/studio/trello/boards/[boardId]/cards/[cardId]/loading";
import CardPage from "@/app/(studio-internal)/studio/trello/boards/[boardId]/cards/[cardId]/page";

const mocks = vi.hoisted(() => ({ comments: vi.fn(), getCard: vi.fn(), lists: vi.fn() }));
vi.mock(
  import("@internal/lib/services/managed-portfolios"),
  () =>
    ({
      requirePortfolioAdmin: async () => ({}),
    }) as any,
);
vi.mock(import("@/lib/boards/get-config"), () => ({ trelloConfig: () => ({}) }) as any);
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(
  import("@internal/trello/service"),
  () =>
    ({
      TrelloService: class {
        boardService = { getBoards: async () => ({ data: [{ id: boardId }], success: true }) };
        getListsOnBoard = mocks.lists;
        getCard = mocks.getCard;
        cardService = { getComments: mocks.comments };
      },
    }) as any,
);
const boardId = "a".repeat(24);
const id = "b".repeat(24);
describe("card access", () => {
  afterEach(cleanup);

  it.each([
    ["invalid", boardId, false],
    [id, boardId, true],
    [id, "c".repeat(24), false],
  ] as const)("rejects an unavailable card %s on %s closed=%s", async (cardId, idBoard, closed) => {
    mocks.getCard.mockResolvedValue({ data: { closed, id: cardId, idBoard }, success: true });
    await expect(CardPage({ params: Promise.resolve({ boardId, cardId }) })).rejects.toThrow("404");
    expect(mocks.comments).not.toHaveBeenCalled();
  });

  it("offers a retry for the same card when lists fail to load", async () => {
    mocks.getCard.mockResolvedValue({ data: { id, idBoard: boardId }, success: true });
    mocks.comments.mockResolvedValue({ data: [], success: true });
    mocks.lists.mockResolvedValue({ success: false });
    render(await CardPage({ params: Promise.resolve({ boardId, cardId: id }) }));
    const heading = screen.getByRole("heading", { level: 2, name: "Could not load this card" });
    expect(screen.getByRole("alert").contains(heading)).toBe(true);
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe(
      `/studio/trello/boards/${boardId}/cards/${id}`,
    );
  });

  it("announces loading inline under the board heading", () => {
    render(<LoadingCard />);
    const heading = screen.getByRole("heading", { level: 2, name: "Loading card…" });
    expect(screen.getByRole("status").contains(heading)).toBe(true);
    expect(heading.closest('[data-page-state="inline"]')).not.toBeNull();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });
});
