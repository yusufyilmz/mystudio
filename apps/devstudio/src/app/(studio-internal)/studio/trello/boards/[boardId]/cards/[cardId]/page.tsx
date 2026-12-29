import { notFound } from "next/navigation";

import { getMessages } from "@internal/config/i18n";
import { TrelloCardDialog } from "@internal/trello/pages";

import { readComments, updateBoard } from "@/actions/trello/board";
import { TrelloLoadError } from "@/features/trello/TrelloStates";
import { boardLists, openCard } from "@/lib/boards/get-board-access";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";

export default async function CardPage({
  params,
}: {
  params: Promise<{ boardId: string; cardId: string }>;
}) {
  const { boardId, cardId } = await params;
  const access = await openCard(boardId, cardId);
  if (!access) notFound();
  const boardHref = `/studio/trello/boards/${boardId}`;
  const [lists, comments] = await Promise.all([boardLists(boardId), readComments(boardId, cardId)]);
  if (!lists) {
    const retryHref = `${boardHref}/cards/${cardId}`;
    const locale = await getInterfaceLocale(retryHref);
    return (
      <TrelloLoadError
        layout="inline"
        locale={locale}
        retryHref={retryHref}
        title={getMessages(locale).studio.trelloPages.cardLoadError}
      />
    );
  }
  return (
    <TrelloCardDialog
      action={updateBoard.bind(null, boardId)}
      card={access.card}
      closeHref={boardHref}
      comments={comments}
      key={cardId}
      lists={lists}
      reload={readComments.bind(null, boardId, cardId)}
    />
  );
}
