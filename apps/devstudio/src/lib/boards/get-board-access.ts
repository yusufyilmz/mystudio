import { cache } from "react";

import { requirePortfolioAdmin } from "@internal/lib/services/managed-portfolios";
import { TrelloService } from "@internal/trello/service";

import { trelloConfig } from "@/lib/boards/get-config";

export const boardIdPattern = /^[a-f0-9]{24}$/i;

export const openBoard = cache(async (boardId: string) => {
  if (!boardIdPattern.test(boardId)) return null;
  const admin = await requirePortfolioAdmin().catch(() => null);
  const config = admin && trelloConfig();
  if (!config) return null;

  const service = new TrelloService(config);
  const { success, data } = await service.boardService.getBoards();
  if (!success)
    return { error: "Could not verify access to this Trello board.", ok: false as const };
  const board = data?.find(({ id, closed }) => id === boardId && !closed);
  return board ? { board, ok: true as const, service } : null;
});

export const openCard = cache(async (boardId: string, cardId: string) => {
  if (!boardIdPattern.test(cardId)) return null;
  const access = await openBoard(boardId);
  if (!access?.ok) return null;
  const card = await access.service.getCard(cardId);
  if (!card.success || !card.data || card.data.idBoard !== boardId || card.data.closed) return null;
  return { card: card.data, service: access.service };
});

export const boardLists = cache(async (boardId: string) => {
  const access = await openBoard(boardId);
  if (!access?.ok) return null;
  const result = await access.service.getListsOnBoard(boardId);
  return result.success && Array.isArray(result.data)
    ? result.data.filter((list) => !list.closed && list.idBoard === boardId)
    : null;
});
