import { notFound } from "next/navigation";

import { TrelloCardDialog } from "@internal/trello/pages";

import { boardLists, openCard } from "@/lib/boards/get-board-access";

import { readComments, updateBoard } from "../../actions";
export default async function CardPage({
  params,
}: {
  params: Promise<{ boardId: string; cardId: string }>;
}) {
  const { boardId, cardId } = await params;
  const access = await openCard(boardId, cardId);
  if (!access) notFound();
  const [lists, comments] = await Promise.all([boardLists(boardId), readComments(boardId, cardId)]);
  if (!lists) return null;
  return (
    <TrelloCardDialog
      action={updateBoard.bind(null, boardId)}
      card={access.card}
      closeHref={`/studio/trello/boards/${boardId}`}
      comments={comments}
      key={cardId}
      lists={lists}
      reload={readComments.bind(null, boardId, cardId)}
    />
  );
}
