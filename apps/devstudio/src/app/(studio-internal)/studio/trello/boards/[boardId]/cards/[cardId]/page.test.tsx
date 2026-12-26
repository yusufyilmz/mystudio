import { describe, expect, it, vi } from "vitest";

import CardPage from "./page";

const mocks = vi.hoisted(() => ({ comments: vi.fn(), getCard: vi.fn() }));
vi.mock("@internal/lib/services/managed-portfolios", () => ({
  requirePortfolioAdmin: async () => ({}),
}));
vi.mock("@/lib/boards/get-config", () => ({ trelloConfig: () => ({}) }));
vi.mock("@internal/trello/service", () => ({
  TrelloService: class {
    boardService = { getBoards: async () => ({ data: [{ id: boardId }], success: true }) };
    getCard = mocks.getCard;
    cardService = { getComments: mocks.comments };
  },
}));
const boardId = "a".repeat(24);
const id = "b".repeat(24);
describe("card access", () => {
  it.each([
    ["invalid", boardId, false],
    [id, boardId, true],
    [id, "c".repeat(24), false],
  ] as const)("rejects an unavailable card %s on %s closed=%s", async (cardId, idBoard, closed) => {
    mocks.getCard.mockResolvedValue({ data: { closed, id: cardId, idBoard }, success: true });
    await expect(CardPage({ params: Promise.resolve({ boardId, cardId }) })).rejects.toThrow("404");
    expect(mocks.comments).not.toHaveBeenCalled();
  });
});
